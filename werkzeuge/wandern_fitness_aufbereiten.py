"""Erzeugt daten/wandern.js: Wandertouren, Wanderwegenetz und öffentliche Fitness-Orte.

Aufruf:
    python3 werkzeuge/wandern_fitness_aufbereiten.py <rohdaten-ordner> <cache-ordner> daten

Erwartete Rohdaten (OSM-Overpass-Exporte, siehe README):
    wege.json      – highway=path (+ Fußwege/Tracks mit sac_scale bzw. Sendero-Namen), "out tags geom"
    fitness.json   – leisure=fitness_centre|fitness_station, amenity=gym, ... "out center tags"
    anlagen.json   – Hotels/Resorts und Wohnanlagen (Condominios) als Flächen, "out tags geom"
    smartfit.json  – Standorte von smartfit.cr (slug, titel, pos, adresse, zeiten)
Die Touren selbst stehen in werkzeuge/touren.json (von Hand gepflegt).

Der Cache-Ordner speichert Antworten des Fußgänger-Routers (routing.openstreetmap.de)
und Höhenkacheln (AWS Terrain Tiles), damit Wiederholungen keine Server belasten.
"""
import io
import json
import math
import re
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

BENUTZER_AGENT = "costa-rica-karte/1.0"
ROUTER_URL = "https://routing.openstreetmap.de/routed-foot/route/v1/foot/"
HOEHEN_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
HOEHEN_ZOOM = 12
PROFIL_PUNKTE = 80


# -----------------------------------------------------------------------------
# Hilfsfunktionen
# -----------------------------------------------------------------------------

def abstand_m(a, b):
    """Abstand in Metern zwischen zwei Punkten [lon, lat]."""
    rad = math.pi / 180
    d_lat = (b[1] - a[1]) * rad
    d_lon = (b[0] - a[0]) * rad
    h = math.sin(d_lat / 2) ** 2 + math.cos(a[1] * rad) * math.cos(b[1] * rad) * math.sin(d_lon / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(h))


def linienlaenge_m(punkte):
    return sum(abstand_m(punkte[i], punkte[i + 1]) for i in range(len(punkte) - 1))


def kodiere_linie(punkte, faktor=1e5):
    """Linie als Ganzzahl-Deltas speichern (spart viel Platz gegenüber Kommazahlen)."""
    ergebnis = []
    vorher_lon = vorher_lat = 0
    for lon, lat in punkte:
        x, y = round(lon * faktor), round(lat * faktor)
        ergebnis += [x - vorher_lon, y - vorher_lat]
        vorher_lon, vorher_lat = x, y
    return ergebnis


def vereinfache(punkte, toleranz):
    if len(punkte) < 3:
        return punkte
    return [list(p) for p in LineString(punkte).simplify(toleranz, preserve_topology=False).coords]


def lade_url(url, cache_datei, binaer=False):
    """Lädt eine URL einmal und legt die Antwort im Cache ab."""
    if cache_datei.exists():
        return cache_datei.read_bytes() if binaer else cache_datei.read_text(encoding="utf-8")
    anfrage = urllib.request.Request(url, headers={"User-Agent": BENUTZER_AGENT})
    with urllib.request.urlopen(anfrage, timeout=60) as antwort:
        daten = antwort.read()
    cache_datei.write_bytes(daten)
    time.sleep(0.5)  # Server schonen
    return daten if binaer else daten.decode("utf-8")


# -----------------------------------------------------------------------------
# Fußgänger-Routing und Höhenprofil
# -----------------------------------------------------------------------------

def berechne_weg(punkte, cache):
    """Fußweg über OSM-Pfade zwischen den Wegpunkten (Liste [lon, lat])."""
    koordinaten = ";".join(f"{lon:.5f},{lat:.5f}" for lon, lat in punkte)
    name = re.sub(r"[^0-9.,;-]", "", koordinaten).replace(";", "_").replace(",", "x")
    url = f"{ROUTER_URL}{koordinaten}?overview=full&geometries=geojson"
    antwort = json.loads(lade_url(url, cache / f"route_{name}.json"))
    if antwort.get("code") != "Ok":
        return None
    return antwort["routes"][0]["geometry"]["coordinates"]


class Hoehenmodell:
    """Liest Höhen aus Terrarium-Kacheln (Höhe = R*256 + G + B/256 - 32768)."""

    def __init__(self, cache):
        self.cache = cache
        self.kacheln = {}

    def _kachel(self, x, y):
        if (x, y) not in self.kacheln:
            url = HOEHEN_URL.format(z=HOEHEN_ZOOM, x=x, y=y)
            roh = lade_url(url, self.cache / f"hoehe_{HOEHEN_ZOOM}_{x}_{y}.png", binaer=True)
            rgb = np.asarray(Image.open(io.BytesIO(roh)).convert("RGB")).astype(np.float64)
            self.kacheln[(x, y)] = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768
        return self.kacheln[(x, y)]

    def hoehe(self, lon, lat):
        n = 2 ** HOEHEN_ZOOM
        x = (lon + 180) / 360 * n
        y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
        kachel = self._kachel(int(x), int(y))
        px = min(int((x - int(x)) * 256), 255)
        py = min(int((y - int(y)) * 256), 255)
        return float(kachel[py, px])


def hoehenprofil(punkte, modell):
    """Gleichmäßig verteilte Höhenwerte entlang der Linie + Summe Auf-/Abstieg."""
    linie = LineString(punkte)
    gesamt_m = linienlaenge_m(punkte)
    werte = []
    for i in range(PROFIL_PUNKTE):
        p = linie.interpolate(i / (PROFIL_PUNKTE - 1), normalized=True)
        werte.append(modell.hoehe(p.x, p.y))
    # Glätten gegen Pixelrauschen, dann Auf-/Abstieg aufsummieren
    geglaettet = np.convolve(np.pad(werte, 1, mode="edge"), np.ones(3) / 3, mode="valid")
    differenzen = np.diff(geglaettet)
    return {
        "laengeKm": round(gesamt_m / 1000, 1),
        "hoehen": [round(w) for w in geglaettet],
        "auf": round(float(differenzen[differenzen > 0].sum())),
        "ab": round(float(-differenzen[differenzen < 0].sum())),
    }


# -----------------------------------------------------------------------------
# Touren
# -----------------------------------------------------------------------------

def erwartete_einfache_strecke(tour):
    """Erwartete Länge der gezeichneten Linie (bei Hin und zurück nur eine Richtung)."""
    return tour["km"] / 2 if tour.get("art") == "hin-zurueck" else tour["km"]


def bereite_touren_auf(touren_datei, cache, modell):
    quelle = json.loads(touren_datei.read_text(encoding="utf-8"))
    touren = []
    for tour in quelle["touren"]:
        tour = dict(tour)
        if tour.get("etappen"):
            bereite_mehrtagestour_auf(tour, cache, modell)
        elif len(tour.get("wegpunkte", [])) >= 2:
            linie = berechne_weg(tour["wegpunkte"], cache)
            if linie:
                laenge_km = linienlaenge_m(linie) / 1000
                erwartet = erwartete_einfache_strecke(tour)
                # Router-Ergebnis verwerfen, wenn es grob von den Quellangaben abweicht
                plausibel = 0.4 * erwartet <= laenge_km <= 2.2 * erwartet
                print(f"  {tour['id']:22s} Linie {laenge_km:6.1f} km, erwartet ~{erwartet:5.1f} km"
                      f"{'' if plausibel else '  → VERWORFEN'}")
                if plausibel:
                    tour["linie"] = kodiere_linie(vereinfache(linie, 0.00003))
                    tour["profil"] = hoehenprofil(linie, modell)
            else:
                print(f"  {tour['id']:22s} keine Route gefunden")
        tour["start"] = (tour.get("wegpunkte") or [tour["etappen"][0]["punkt"]])[0]
        tour.pop("wegpunkte", None)
        touren.append(tour)
    return quelle, touren


def bereite_mehrtagestour_auf(tour, cache, modell):
    etappen = tour["etappen"]
    for index, etappe in enumerate(etappen):
        ziel = etappe.get("ende") or etappen[index + 1]["punkt"]
        if etappe.get("boot"):
            linie = [etappe["punkt"], ziel]
            etappe["schematisch"] = True
        else:
            linie = berechne_weg([etappe["punkt"], *etappe.get("ueber", []), ziel], cache)
            laenge_km = linienlaenge_m(linie) / 1000 if linie else 0
            # Weicht der Router stark ab (z. B. Dschungelpfad fehlt in OSM), Luftlinie zeichnen
            if not linie or not (0.5 * etappe["km"] <= laenge_km <= 1.8 * etappe["km"]):
                print(f"  {tour['id']} Etappe {etappe['nr']}: Router {laenge_km:.1f} km statt {etappe['km']} km → Luftlinie")
                linie = [etappe["punkt"], ziel]
                etappe["schematisch"] = True
            else:
                print(f"  {tour['id']} Etappe {etappe['nr']}: {laenge_km:.1f} km (Quelle {etappe['km']} km)")
        etappe["linie"] = kodiere_linie(vereinfache(linie, 0.00005))
        etappe["profil"] = None if etappe.get("schematisch") else hoehenprofil(linie, modell)


# -----------------------------------------------------------------------------
# Wanderwegenetz (alle Pfade aus OSM)
# -----------------------------------------------------------------------------

SCHWIERIGKEIT = {"strolling": 1, "hiking": 1, "mountain_hiking": 2, "demanding_mountain_hiking": 3,
                 "alpine_hiking": 3, "demanding_alpine_hiking": 3, "difficult_alpine_hiking": 3}
# Offensichtlich keine Wanderwege (Straßennamen, Parkwege in der Stadt, Privatzugänge)
UNPASSENDE_NAMEN = re.compile(r"^(Calle|Avenida|Alameda|Diagonal|Transversal|Acceso privado|Solo Personal"
                              r"|Sendero parque|Caminos internos|Caminos Cementerio|Sendero empleados|no access"
                              r"|Sendero Áreas Comunes|Sendero Privado|Condominio|ingreso a parcelas)", re.I)


def bereite_wegenetz_auf(wege_datei):
    elemente = json.loads(wege_datei.read_text(encoding="utf-8"))["elements"]
    namen, namen_index, linien = [], {}, []
    for weg in elemente:
        tags = weg.get("tags", {})
        name = tags.get("name", "")
        if UNPASSENDE_NAMEN.match(name) or tags.get("access") in ("private", "no"):
            continue
        punkte = [[p["lon"], p["lat"]] for p in weg["geometry"]]
        if linienlaenge_m(punkte) < 60:
            continue
        punkte = vereinfache(punkte, 0.00004)
        stufe = SCHWIERIGKEIT.get(tags.get("sac_scale"), 0)
        if name and name not in namen_index:
            namen_index[name] = len(namen)
            namen.append(name)
        # Aufbau: [Schwierigkeit 0–3, Namensindex (-1 = ohne), Deltas …]
        linien.append([stufe, namen_index.get(name, -1)] + kodiere_linie(punkte))
    print(f"  Wegenetz: {len(linien)} Wege, {len(namen)} Namen")
    return {"namen": namen, "linien": linien}


# -----------------------------------------------------------------------------
# Fitness: Studioketten & öffentliche Outdoor-Geräte
# -----------------------------------------------------------------------------

# Nicht gewünscht: Gemeinde-/Uni-Sportzentren, Hotels, Wohnanlagen, Yoga-/Tanzstudios
AUSSCHLUSS_NAME = re.compile(r"comunal|municipal|universi|\bUCR\b|\bUNA\b|\bTEC\b|\bITCR\b|\bUTN\b|INCAE|colegio"
                             r"|escuela|liceo|\bCTP\b|asociaci[oó]n|multiuso|skatepark"
                             r"|hotel|resort|condominio|residencial|club house|clubhouse|marriott|hilton|westin"
                             r"|hyatt|four seasons|\bW\b|yoga|pilates|danza|dance|barre|ballet|kinesio|fisioterap", re.I)
# Nur „Gimnasio“, „Gym“ oder „Gimnasio 2“: in Costa Rica oft die Sporthalle einer Schule → weglassen
NUR_GATTUNG = re.compile(r"^(gimnasio|gimnacio|gym)\s*\d*$", re.I)
OUTDOOR_NAME = re.compile(r"aire libre|biosaludable|al aire|outdoor|calistenia|calisthenics", re.I)
KETTEN = [("Smart Fit", r"smart\s*fit"), ("Gold's Gym", r"gold'?s"), ("Crunch Fitness", r"crunch"),
          ("World Gym", r"world\s*gym"), ("Curves", r"curves"), ("9Round", r"9\s*round"),
          ("Gimnasio George Angulo", r"(george|jorge) angulo"), ("Multi Spa", r"multi\s*spa"),
          ("VitaFuerte", r"vita\s*fuerte"), ("CrossFit", r"crossfit")]


def kette_von(name):
    for kette, muster in KETTEN:
        if re.search(muster, name, re.I):
            return kette
    return None


def lade_anlagen(anlagen_datei):
    """Flächen von Hotels und Wohnanlagen als räumlicher Index."""
    flaechen = []
    for element in json.loads(anlagen_datei.read_text(encoding="utf-8"))["elements"]:
        ringe = []
        if element["type"] == "way" and element.get("geometry"):
            ringe = [element["geometry"]]
        elif element["type"] == "relation":
            ringe = [m["geometry"] for m in element.get("members", []) if m.get("role") == "outer" and m.get("geometry")]
        for ring in ringe:
            if len(ring) >= 4:
                polygon = Polygon([(p["lon"], p["lat"]) for p in ring])
                if polygon.is_valid:
                    flaechen.append(polygon)
    return STRtree(flaechen), flaechen


def oeffnungszeiten_de(text):
    if not text:
        return None
    ersetzungen = {"Mo": "Mo", "Tu": "Di", "We": "Mi", "Th": "Do", "Fr": "Fr", "Sa": "Sa", "Su": "So", "PH": "Feiertag", "off": "geschlossen"}
    return re.sub(r"\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b", lambda m: ersetzungen[m.group(1)], text)


def bereite_fitness_auf(fitness_datei, smartfit_datei, anlagen_datei):
    baum, flaechen = lade_anlagen(anlagen_datei)
    smartfit = json.loads(smartfit_datei.read_text(encoding="utf-8"))
    orte, verworfen = [], {"ohne Namen": 0, "Name": 0, "privat": 0, "in Hotel/Wohnanlage": 0, "doppelt": 0}

    # 1. Offizielle Smart-Fit-Standorte (vollständig, mit Öffnungszeiten)
    for studio in smartfit:
        if not studio.get("pos"):
            continue
        lat, lon = float(studio["pos"][0]), float(studio["pos"][1])
        orte.append({
            "art": "studio", "kette": "Smart Fit", "name": "Smart Fit " + studio["titel"].split("Smart Fit ")[-1],
            "pos": [round(lon, 5), round(lat, 5)], "adresse": studio.get("adresse"),
            "zeiten": f"Mo–Fr {studio['zeiten'][0]}, Sa/So/Feiertag {studio['zeiten'][1]}" if len(studio.get("zeiten", [])) >= 2 else None,
            "web": f"https://www.smartfit.cr/gimnasios/{studio['slug']}", "quelle": "smartfit.cr",
        })

    # 2. OpenStreetMap
    for element in json.loads(fitness_datei.read_text(encoding="utf-8"))["elements"]:
        tags = element.get("tags", {})
        lat = element.get("lat") or element.get("center", {}).get("lat")
        lon = element.get("lon") or element.get("center", {}).get("lon")
        if lat is None:
            continue
        name = (tags.get("name") or "").strip()
        # Manche Studios sind fälschlich als Outdoor-Station eingetragen – am Namen erkennen
        outdoor = bool(OUTDOOR_NAME.search(name)) or (
            tags.get("leisure") == "fitness_station" and not re.search(r"gym|gimnasio|fitness", name, re.I))
        if tags.get("access") in ("private", "no", "residents"):
            verworfen["privat"] += 1
            continue
        if not name and not outdoor:
            verworfen["ohne Namen"] += 1
            continue
        if name and (AUSSCHLUSS_NAME.search(name) or NUR_GATTUNG.match(name)):
            verworfen["Name"] += 1
            continue
        punkt = Point(lon, lat)
        if any(flaechen[i].contains(punkt) for i in baum.query(punkt)):
            verworfen["in Hotel/Wohnanlage"] += 1
            continue
        kette = kette_von(name)
        # Smart Fit kommt bereits aus der offiziellen Liste
        if kette == "Smart Fit" and any(abstand_m([lon, lat], o["pos"]) < 600 for o in orte if o["kette"] == "Smart Fit"):
            verworfen["doppelt"] += 1
            continue
        adresse = " ".join(filter(None, [tags.get("addr:street"), tags.get("addr:housenumber"), tags.get("addr:city")]))
        orte.append({
            "art": "outdoor" if outdoor else "studio", "kette": kette,
            "name": name or "Outdoor-Fitnessgeräte",
            "pos": [round(lon, 5), round(lat, 5)], "adresse": adresse or None,
            "zeiten": oeffnungszeiten_de(tags.get("opening_hours")),
            "web": tags.get("website") or tags.get("contact:website") or tags.get("facebook") or tags.get("contact:facebook"),
            "telefon": tags.get("phone") or tags.get("contact:phone"),
            "quelle": f"OpenStreetMap ({element['type']}/{element['id']})",
        })
    print(f"  Fitness: {sum(o['art'] == 'studio' for o in orte)} Studios, {sum(o['art'] == 'outdoor' for o in orte)} Outdoor; verworfen: {verworfen}")
    return [{k: v for k, v in o.items() if v} for o in orte]


# -----------------------------------------------------------------------------
# Hauptprogramm
# -----------------------------------------------------------------------------

def main():
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(1)
    rohdaten, cache, ziel = (Path(a) for a in sys.argv[1:])
    cache.mkdir(parents=True, exist_ok=True)
    modell = Hoehenmodell(cache)

    print("Touren …")
    quelle, touren = bereite_touren_auf(Path(__file__).with_name("touren.json"), cache, modell)
    print("Wegenetz …")
    wegenetz = bereite_wegenetz_auf(rohdaten / "wege.json")
    print("Fitness …")
    fitness = bereite_fitness_auf(rohdaten / "fitness.json", rohdaten / "smartfit.json", rohdaten / "anlagen.json")

    daten = {"stand": quelle["stand"], "sinac": quelle["sinac"], "touren": touren,
             "wegenetz": wegenetz, "fitness": fitness}
    ausgabe = ziel / "wandern.js"
    ausgabe.write_text("// Automatisch erzeugt von werkzeuge/wandern_fitness_aufbereiten.py – nicht von Hand ändern\n"
                       "// Texte der Touren: werkzeuge/touren.json\n"
                       "window.WANDERN = " + json.dumps(daten, ensure_ascii=False, separators=(",", ":")) + ";\n",
                       encoding="utf-8")
    print(f"→ {ausgabe} ({ausgabe.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
