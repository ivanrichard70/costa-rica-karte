"""
Bereitet die Rohdaten (geoBoundaries, OpenStreetMap, AWS-Höhenkacheln) zu
kompakten GeoJSON-Dateien für die Offline-Karte auf.

Aufruf:
    python daten_aufbereiten.py <rohdaten-ordner> <hoehenkachel-ordner> <ziel-ordner>

Benötigt: shapely, numpy, pillow, matplotlib
"""
import glob
import json
import math
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image
from shapely.geometry import LineString, MultiLineString, Polygon, box, mapping, shape
from shapely.ops import linemerge, polygonize, unary_union

# Kartenausschnitt Festland (Kokos-Insel liegt weit draußen und wird separat behandelt)
FESTLAND = box(-86.2, 7.9, -82.4, 11.4)

# --- Zuordnung der Kantone zu den 6 Planungsregionen (MIDEPLAN) ---------------
PLANUNGSREGION = {
    "Chorotega": ["Liberia", "Nicoya", "Santa Cruz", "Bagaces", "Carrillo", "Canas",
                  "Abangares", "Tilaran", "Nandayure", "La Cruz", "Hojancha"],
    "Huetar Norte": ["San Carlos", "Upala", "Los Chiles", "Guatuso", "Rio Cuarto", "Sarapiqui"],
    "Huetar Caribe": ["Limon", "Pococi", "Siquirres", "Talamanca", "Matina", "Guacimo"],
    "Brunca": ["Perez Zeledon", "Buenos Aires", "Osa", "Golfito", "Coto Brus",
               "Corredores", "Puerto Jimenez"],
    "Pacifico Central": ["Puntarenas", "Esparza", "Montes de Oro", "Quepos", "Parrita",
                         "Garabito", "Orotina", "San Mateo"],
    # alle übrigen Kantone gehören zur Región Central
}

# --- Zuordnung der Kantone zu den Klimaregionen (angelehnt an IMN) -------------
# Bewusst grob: Klimagrenzen folgen eigentlich Gebirgskämmen, nicht Kantonsgrenzen.
KLIMAREGION = {
    "Pacifico Norte": ["Liberia", "Nicoya", "Santa Cruz", "Bagaces", "Carrillo", "Canas",
                       "Abangares", "Tilaran", "Nandayure", "La Cruz", "Hojancha"],
    "Pacifico Central": ["Puntarenas", "Esparza", "Montes de Oro", "Garabito", "Orotina",
                         "San Mateo", "Parrita", "Quepos", "Turrubares"],
    "Pacifico Sur": ["Perez Zeledon", "Buenos Aires", "Osa", "Golfito", "Coto Brus",
                     "Corredores", "Puerto Jimenez"],
    "Zona Norte": ["San Carlos", "Upala", "Los Chiles", "Guatuso", "Rio Cuarto", "Sarapiqui"],
    "Caribe": ["Limon", "Pococi", "Siquirres", "Talamanca", "Matina", "Guacimo",
               "Turrialba", "Jimenez"],
    # alle übrigen: Valle Central
}

# Höhenstufen (in Metern) – klassische Einteilung Mittelamerikas
HOEHENSTUFEN = [
    (0, 600, "Tierra caliente (0–600 m)"),
    (600, 1200, "Übergang / warm (600–1200 m)"),
    (1200, 2000, "Tierra templada (1200–2000 m)"),
    (2000, 3000, "Tierra fría (2000–3000 m)"),
    (3000, 4000, "Páramo (über 3000 m)"),
]


def lade_geojson(pfad):
    with open(pfad, encoding="utf-8") as datei:
        return json.load(datei)


def runde_koordinaten(objekt, stellen=4):
    """Rundet alle Koordinaten rekursiv – spart viel Dateigröße."""
    if isinstance(objekt, float):
        return round(objekt, stellen)
    if isinstance(objekt, (list, tuple)):
        return [runde_koordinaten(element, stellen) for element in objekt]
    return objekt


def speichere(features, pfad, stellen=4):
    sammlung = {"type": "FeatureCollection", "features": []}
    for geometrie, eigenschaften in features:
        if geometrie.is_empty:
            continue
        geo = mapping(geometrie)
        geo = {"type": geo["type"], "coordinates": runde_koordinaten(geo["coordinates"], stellen)}
        sammlung["features"].append({"type": "Feature", "properties": eigenschaften, "geometry": geo})
    with open(pfad, "w", encoding="utf-8") as datei:
        json.dump(sammlung, datei, ensure_ascii=False, separators=(",", ":"))
    print(f"{os.path.basename(pfad)}: {len(sammlung['features'])} Objekte, "
          f"{os.path.getsize(pfad) / 1024:.0f} KB")


def gruppiere_kantone(kantone, zuordnung, standardname):
    """Vereinigt Kantonsflächen zu größeren Regionen."""
    gruppen = {}
    for name, geometrie in kantone.items():
        region = next((r for r, liste in zuordnung.items() if name in liste), standardname)
        gruppen.setdefault(region, []).append(geometrie)
    return {region: unary_union(teile).buffer(0) for region, teile in gruppen.items()}


def verarbeite_grenzen(roh, ziel):
    land = shape(lade_geojson(f"{roh}/ADM0.geojson")["features"][0]["geometry"])
    speichere([(land.simplify(0.002), {"name": "Costa Rica"})], f"{ziel}/grenze.geojson")

    provinzen = []
    for f in lade_geojson(f"{roh}/ADM1.geojson")["features"]:
        name = f["properties"]["shapeName"].replace("Provincia ", "")
        provinzen.append((shape(f["geometry"]).buffer(0), name))
    speichere([(g.simplify(0.002), {"name": n}) for g, n in provinzen], f"{ziel}/provinzen.geojson")

    kantone = {}
    kantone_features = []
    for f in lade_geojson(f"{roh}/ADM2.geojson")["features"]:
        name = f["properties"]["shapeName"]
        geometrie = shape(f["geometry"]).buffer(0)
        kantone[name] = geometrie
        # Provinz über den Mittelpunkt bestimmen
        punkt = geometrie.representative_point()
        provinz = next((n for g, n in provinzen if g.contains(punkt)), "")
        kantone_features.append((geometrie.simplify(0.003), {"name": name, "provinz": provinz}))
    speichere(kantone_features, f"{ziel}/kantone.geojson")

    regionen = gruppiere_kantone(kantone, PLANUNGSREGION, "Central")
    speichere([(g.simplify(0.003), {"id": n}) for n, g in regionen.items()],
              f"{ziel}/regionen.geojson")

    klima = gruppiere_kantone(kantone, KLIMAREGION, "Valle Central")
    speichere([(g.simplify(0.003), {"id": n}) for n, g in klima.items()],
              f"{ziel}/klimaregionen.geojson")
    return land


def verarbeite_strassen(roh, ziel):
    """Fasst OSM-Straßenstücke pro Routennummer und Klasse zusammen."""
    stuecke = {}
    for dateiname in ["roads.json", "roads2.json"]:
        for weg in lade_geojson(f"{roh}/{dateiname}")["elements"]:
            if "geometry" not in weg:
                continue
            tags = weg.get("tags", {})
            klasse = tags.get("highway")
            if klasse == "motorway":
                klasse = "trunk"
            belag = tags.get("surface", "")
            unbefestigt = belag in ("unpaved", "gravel", "dirt", "ground", "compacted",
                                    "fine_gravel", "sand", "earth")
            schluessel = (klasse, tags.get("ref", ""), unbefestigt)
            linie = [(p["lon"], p["lat"]) for p in weg["geometry"]]
            if len(linie) >= 2:
                stuecke.setdefault(schluessel, []).append(LineString(linie))

    features = []
    toleranz = {"trunk": 0.0006, "primary": 0.0008, "secondary": 0.001}
    for (klasse, ref, unbefestigt), linien in stuecke.items():
        zusammen = linemerge(MultiLineString(linien))
        features.append((zusammen.simplify(toleranz[klasse]),
                         {"k": klasse, "ref": ref, "u": 1 if unbefestigt else 0}))
    speichere(features, f"{ziel}/strassen.geojson")


def verarbeite_parks(roh, ziel, land):
    """Setzt OSM-Relationen (Multipolygone) aus ihren Außenring-Wegen zusammen.
    Meeresteile werden abgeschnitten (nur Landfläche + schmaler Küstenstreifen)."""
    land_mit_kueste = land.buffer(0.01)
    features = []
    gesehen = set()
    for relation in lade_geojson(f"{roh}/parks.json")["elements"]:
        name = relation.get("tags", {}).get("name", "Schutzgebiet")
        if name in gesehen or "Sector" in name:
            continue
        linien = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]])
                  for m in relation.get("members", [])
                  if m.get("type") == "way" and m.get("role") in ("outer", "")
                  and len(m.get("geometry", [])) >= 2]
        flaechen = list(polygonize(unary_union(linien)))
        if not flaechen:
            continue
        gesehen.add(name)
        geometrie = unary_union(flaechen).buffer(0).intersection(land_mit_kueste).simplify(0.0015)
        if geometrie.is_empty:
            continue
        art = "Nationalpark" if "Parque" in name else "Schutzgebiet"
        features.append((geometrie, {"name": name, "art": art}))
    speichere(features, f"{ziel}/parks.geojson")


def lade_hoehenmodell(kachel_ordner):
    """Setzt die Terrarium-Kacheln (Zoom 9) zu einem Höhenraster zusammen."""
    kacheln = {}
    for pfad in glob.glob(f"{kachel_ordner}/*.png"):
        z, x, y = map(int, os.path.basename(pfad)[:-4].split("_"))
        kacheln[(x, y)] = pfad
    xs = sorted({x for x, _ in kacheln})
    ys = sorted({y for _, y in kacheln})
    raster = np.full((len(ys) * 256, len(xs) * 256), -100.0)
    for (x, y), pfad in kacheln.items():
        rgb = np.asarray(Image.open(pfad).convert("RGB")).astype(float)
        hoehe = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768
        zeile, spalte = ys.index(y) * 256, xs.index(x) * 256
        raster[zeile:zeile + 256, spalte:spalte + 256] = hoehe

    # Pixel -> geografische Koordinaten (Web-Mercator)
    n = 2 ** z
    pixel_x = (xs[0] * 256 + np.arange(raster.shape[1]) + 0.5) / (256 * n)
    pixel_y = (ys[0] * 256 + np.arange(raster.shape[0]) + 0.5) / (256 * n)
    laengen = pixel_x * 360 - 180
    breiten = np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * pixel_y))))
    return laengen, breiten, raster


def verarbeite_hoehenstufen(kachel_ordner, ziel, land):
    laengen, breiten, raster = lade_hoehenmodell(kachel_ordner)
    # Raster leicht glätten (2x2-Mittel), damit die Konturen ruhiger werden
    raster = (raster[:-1, :-1] + raster[1:, :-1] + raster[:-1, 1:] + raster[1:, 1:]) / 4
    laengen, breiten = laengen[:-1], breiten[:-1]

    grenzen = [stufe[0] for stufe in HOEHENSTUFEN] + [HOEHENSTUFEN[-1][1]]
    grenzen[0] = -50
    konturen = plt.contourf(laengen, breiten, raster, levels=grenzen)
    land_festland = land.intersection(FESTLAND).buffer(0)

    features = []
    for index, pfade in enumerate(konturen.get_paths()):
        if index >= len(HOEHENSTUFEN):
            break
        polygone = []
        # Ein Pfad kann mehrere Ringe enthalten (Außenring + Löcher)
        for ring in pfade.to_polygons():
            if len(ring) >= 4:
                polygone.append(Polygon(ring))
        if not polygone:
            continue
        # Ringe nach Fläche sortieren und per symmetrischer Differenz zu Flächen mit Löchern machen
        flaeche = None
        for polygon in sorted(polygone, key=lambda p: -p.area):
            polygon = polygon.buffer(0)
            flaeche = polygon if flaeche is None else flaeche.symmetric_difference(polygon)
        flaeche = flaeche.intersection(land_festland).simplify(0.004)
        # Winzige Splitter entfernen
        if flaeche.geom_type == "MultiPolygon":
            flaeche = unary_union([p for p in flaeche.geoms if p.area > 0.0004])
        unten, oben, name = HOEHENSTUFEN[index]
        features.append((flaeche, {"stufe": index, "name": name, "von": unten, "bis": oben}))
    speichere(features, f"{ziel}/hoehenstufen.geojson", stellen=3)


# Durchschnittsgeschwindigkeiten in km/h je Straßenklasse (realistisch für CR:
# viele Kurven, LKW, Ortsdurchfahrten, Schlaglöcher)
GESCHWINDIGKEIT = {"trunk": 62, "primary": 47, "secondary": 38, "tertiary": 30, "link": 30}
GESCHWINDIGKEIT_UNBEFESTIGT = 20
GESCHWINDIGKEIT_FAEHRE = 14
FAEHRE_WARTEZEIT_S = 40 * 60

BELAG_UNBEFESTIGT = {"unpaved", "gravel", "dirt", "ground", "compacted", "fine_gravel",
                     "sand", "earth", "mud", "rock"}


def entfernung_m(lon1, lat1, lon2, lat2):
    """Haversine-Distanz in Metern."""
    r = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def verarbeite_routennetz(roh, ziel):
    """
    Baut aus den OSM-Wegen einen kompakten Graphen für die Offline-Routensuche.
    Knoten = Kreuzungen und Wegenden, Kanten = Straßenstücke dazwischen.
    """
    wege = []
    for dateiname in ["roads.json", "roads2.json", "roads3.json"]:
        for weg in lade_geojson(f"{roh}/{dateiname}")["elements"]:
            if "geometry" in weg and len(weg["nodes"]) >= 2:
                wege.append(weg)

    # Wie oft kommt jeder OSM-Knoten vor? (>1 = Kreuzung)
    vorkommen = {}
    for weg in wege:
        for knoten_id in weg["nodes"]:
            vorkommen[knoten_id] = vorkommen.get(knoten_id, 0) + 1

    knoten_index = {}
    knoten_liste = []

    def index_von(knoten_id, punkt):
        if knoten_id not in knoten_index:
            knoten_index[knoten_id] = len(knoten_liste)
            knoten_liste.append([round(punkt["lon"], 5), round(punkt["lat"], 5)])
        return knoten_index[knoten_id]

    kanten = []
    for weg in wege:
        tags = weg.get("tags", {})
        ist_faehre = tags.get("route") == "ferry"
        klasse = tags.get("highway", "")
        klasse = "trunk" if klasse == "motorway" else klasse
        klasse = "link" if klasse.endswith("_link") else klasse
        unbefestigt = tags.get("surface", "") in BELAG_UNBEFESTIGT
        if ist_faehre:
            tempo, klassen_code = GESCHWINDIGKEIT_FAEHRE, 9
        else:
            tempo = GESCHWINDIGKEIT_UNBEFESTIGT if unbefestigt else GESCHWINDIGKEIT.get(klasse, 30)
            klassen_code = ["trunk", "primary", "secondary", "tertiary", "link"].index(klasse) \
                if klasse in GESCHWINDIGKEIT else 3
        ref = tags.get("ref", "")

        # Weg an Kreuzungen in Kanten zerlegen
        start = 0
        knoten = weg["nodes"]
        punkte = weg["geometry"]
        for i in range(1, len(knoten)):
            if i == len(knoten) - 1 or vorkommen[knoten[i]] > 1:
                abschnitt = punkte[start:i + 1]
                laenge = sum(entfernung_m(a["lon"], a["lat"], b["lon"], b["lat"])
                             for a, b in zip(abschnitt, abschnitt[1:]))
                zeit = laenge / (tempo / 3.6) + (FAEHRE_WARTEZEIT_S if ist_faehre else 0)
                linie = LineString([(p["lon"], p["lat"]) for p in abschnitt]).simplify(0.0004)
                # Zwischenpunkte als ganzzahlige Deltas (1e-4 Grad ≈ 11 m) speichern
                zwischen = list(linie.coords)[1:-1]
                deltas = []
                vorher = (punkte[start]["lon"], punkte[start]["lat"])
                for lon, lat in zwischen:
                    deltas += [round((lon - vorher[0]) * 1e4), round((lat - vorher[1]) * 1e4)]
                    vorher = (vorher[0] + deltas[-2] / 1e4, vorher[1] + deltas[-1] / 1e4)
                kanten.append([index_von(knoten[start], punkte[start]),
                               index_von(knoten[i], punkte[i]),
                               round(laenge), round(zeit),
                               klassen_code + (10 if unbefestigt else 0), ref, deltas])
                start = i

    # Nur das größte zusammenhängende Netz behalten (isolierte Schnipsel stören die Suche)
    nachbarn = [[] for _ in knoten_liste]
    for kante in kanten:
        nachbarn[kante[0]].append(kante[1])
        nachbarn[kante[1]].append(kante[0])
    komponente = [-1] * len(knoten_liste)
    groessen = []
    for startknoten in range(len(knoten_liste)):
        if komponente[startknoten] >= 0:
            continue
        nummer, stapel, anzahl = len(groessen), [startknoten], 0
        komponente[startknoten] = nummer
        while stapel:
            aktuell = stapel.pop()
            anzahl += 1
            for nachbar in nachbarn[aktuell]:
                if komponente[nachbar] < 0:
                    komponente[nachbar] = nummer
                    stapel.append(nachbar)
        groessen.append(anzahl)
    hauptnetz = groessen.index(max(groessen))
    neuer_index, behaltene_knoten = {}, []
    for alter_index, punkt in enumerate(knoten_liste):
        if komponente[alter_index] == hauptnetz:
            neuer_index[alter_index] = len(behaltene_knoten)
            behaltene_knoten.append(punkt)
    kanten = [[neuer_index[k[0]], neuer_index[k[1]]] + k[2:] for k in kanten
              if komponente[k[0]] == hauptnetz]
    knoten_liste = behaltene_knoten

    netz = {"knoten": knoten_liste, "kanten": kanten,
            "hinweis": "Kante = [von, nach, meter, sekunden, klasse(+10=unbefestigt), ref, deltas]"}
    pfad = f"{ziel}/routennetz.json"
    with open(pfad, "w", encoding="utf-8") as datei:
        json.dump(netz, datei, separators=(",", ":"))
    print(f"routennetz.json: {len(knoten_liste)} Knoten, {len(kanten)} Kanten, "
          f"{os.path.getsize(pfad) / 1024:.0f} KB")


def buendle_als_javascript(ziel):
    """
    Packt alle Kartendaten in eine JS-Datei. So funktioniert die Karte auch,
    wenn index.html direkt vom Dateisystem geöffnet wird (ohne Webserver).
    """
    daten = {}
    for pfad in sorted(glob.glob(f"{ziel}/*.geojson")) + [f"{ziel}/routennetz.json"]:
        name = os.path.basename(pfad).split(".")[0]
        with open(pfad, encoding="utf-8") as datei:
            daten[name] = json.load(datei)
    pfad = f"{ziel}/geodaten.js"
    with open(pfad, "w", encoding="utf-8") as datei:
        datei.write("// Automatisch erzeugt von werkzeuge/daten_aufbereiten.py – nicht von Hand ändern\n")
        datei.write("window.GEODATEN = ")
        json.dump(daten, datei, ensure_ascii=False, separators=(",", ":"))
        datei.write(";\n")
    print(f"geodaten.js: {os.path.getsize(pfad) / 1024:.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(1)
    roh_ordner, kachel_ordner, ziel_ordner = sys.argv[1:]
    os.makedirs(ziel_ordner, exist_ok=True)
    land = verarbeite_grenzen(roh_ordner, ziel_ordner)
    verarbeite_strassen(roh_ordner, ziel_ordner)
    verarbeite_parks(roh_ordner, ziel_ordner, land)
    verarbeite_hoehenstufen(kachel_ordner, ziel_ordner, land)
    verarbeite_routennetz(roh_ordner, ziel_ordner)
    buendle_als_javascript(ziel_ordner)
