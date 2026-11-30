// Costa Rica Erkundungskarte – Hauptlogik
// Läuft komplett im Browser, alle Kartendaten liegen lokal (offline nutzbar).
"use strict";

const GEO = window.GEODATEN;
const INHALT = window.INHALTE;
const SPEICHER_SCHLUESSEL = { einstellungen: "cr-einstellungen", notizen: "cr-notizen" };
const FLUGHAFEN_SJO = [-84.2088, 9.9939];

// =============================================================================
// Hilfsfunktionen
// =============================================================================

function sicher(text) {
  return String(text ?? "").replace(/[&<>"']/g, (z) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);
}

function ladeAusSpeicher(schluessel, standard) {
  try {
    const wert = localStorage.getItem(schluessel);
    return wert ? JSON.parse(wert) : standard;
  } catch (fehler) {
    return standard;
  }
}

function schreibeInSpeicher(schluessel, wert) {
  try {
    localStorage.setItem(schluessel, JSON.stringify(wert));
  } catch (fehler) {
    console.warn("Speichern nicht möglich", fehler);
  }
}

/** Luftlinie in km zwischen zwei Punkten [lon, lat]. */
function luftlinieKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function formatDauer(sekunden) {
  const minuten = Math.round(sekunden / 60 / 5) * 5;
  const stunden = Math.floor(minuten / 60);
  const rest = minuten % 60;
  if (stunden === 0) return `${Math.max(rest, 5)} min`;
  return rest ? `${stunden} h ${rest} min` : `${stunden} h`;
}

function formatKm(km) {
  return km < 10 ? km.toFixed(1).replace(".", ",") + " km" : Math.round(km) + " km";
}

/** Prüft, ob ein Punkt [lon, lat] in einem Polygonring liegt (Strahlverfahren). */
function punktInRing(punkt, ring) {
  let innen = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > punkt[1]) !== (yj > punkt[1]) &&
        punkt[0] < ((xj - xi) * (punkt[1] - yi)) / (yj - yi) + xi) {
      innen = !innen;
    }
  }
  return innen;
}

function punktInGeometrie(punkt, geometrie) {
  const polygone = geometrie.type === "Polygon" ? [geometrie.coordinates]
    : geometrie.type === "MultiPolygon" ? geometrie.coordinates : [];
  return polygone.some((polygon) =>
    punktInRing(punkt, polygon[0]) && !polygon.slice(1).some((loch) => punktInRing(punkt, loch)));
}

function findeFlaeche(sammlung, punkt) {
  return sammlung.features.find((f) => punktInGeometrie(punkt, f.geometry)) || null;
}

/** Farbe für eine Bewertung 1–5 (rot = schwach, grün = gut). */
function bewertungsFarbe(wert) {
  return ["#d73027", "#fc8d59", "#fee08b", "#91cf60", "#1a9850"][Math.min(Math.max(wert, 1), 5) - 1];
}

// =============================================================================
// Karte & Ebenen
// =============================================================================

const gespeicherteEinstellungen = ladeAusSpeicher(SPEICHER_SCHLUESSEL.einstellungen, {});
const einstellungen = Object.assign({ basiskarte: "osm", thema: "planungsregion" }, gespeicherteEinstellungen);
// Ebenen und Filter einzeln zusammenführen, damit neue Ebenen auch bei alten Einstellungen erscheinen
einstellungen.ebenen = {
  provinzen: true, kantone: false, strassen: true, parks: true, orte: true, flughaefen: true,
  grenzuebergaenge: false, krankenhaeuser: false, touren: true, wanderwege: false,
  fitnessStudios: false, fitnessOutdoor: false, projekte: true, notizen: true,
  ...(gespeicherteEinstellungen.ebenen || {}),
};
einstellungen.wanderFilter = {
  stufe: "", maxKm: "", ohneGuide: false, ohneReservierung: false, mehrtaegig: "",
  ...(gespeicherteEinstellungen.wanderFilter || {}),
};

const karte = L.map("karte", {
  zoomControl: true,
  minZoom: 7,
  maxBounds: [[4.5, -89], [12.5, -80.5]],
  preferCanvas: false,
});

// --- Kartenausschnitte so wählen, dass das Panel (rechts bzw. unten) nichts verdeckt ---
const COSTA_RICA_GRENZEN = L.latLngBounds([[8.0, -85.95], [11.22, -82.55]]);
const istHandy = () => window.innerWidth <= 760;

function panelPolsterung() {
  return istHandy()
    ? { paddingTopLeft: [20, 20], paddingBottomRight: [20, Math.round(window.innerHeight * 0.45)] }
    : { paddingTopLeft: [30, 30], paddingBottomRight: [450, 30] };
}

function zeigeBereich(grenzen) {
  karte.flyToBounds(grenzen, { ...panelPolsterung(), maxZoom: 14 });
}

function fliegeZu(lat, lon, zoom) {
  // Zielpunkt in die Mitte der sichtbaren (nicht verdeckten) Kartenfläche schieben
  const versatz = istHandy() ? L.point(0, window.innerHeight * 0.2) : L.point(210, 0);
  const pixel = karte.project([lat, lon], zoom).add(versatz);
  karte.flyTo(karte.unproject(pixel, zoom), zoom);
}

karte.fitBounds(COSTA_RICA_GRENZEN, panelPolsterung());

L.control.scale({ imperial: false, position: "bottomright" }).addTo(karte);

// Eigene Zeichenebenen, damit Flächen unter Linien und Markern liegen
[["hoehen", 350], ["flaechen", 360], ["parks", 400], ["linien", 420],
 ["strassen", 430], ["wege", 435], ["touren", 440], ["route", 450]].forEach(([name, z]) => {
  karte.createPane(name).style.zIndex = z;
});

const OSM_HINWEIS = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
// Referer immer mitschicken: OpenStreetMap blockiert Kachel-Anfragen ohne Referer (Fehler 403)
const KACHEL_REFERRER = "strict-origin-when-cross-origin";
const basiskarten = {
  osm: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, crossOrigin: "anonymous", referrerPolicy: KACHEL_REFERRER, attribution: OSM_HINWEIS }),
  topo: L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 17, subdomains: "abc", crossOrigin: "anonymous", referrerPolicy: KACHEL_REFERRER, attribution: OSM_HINWEIS + ', <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)' }),
  keine: null,
};

// Landfläche – sichtbar, wenn keine Online-Basiskarte gewählt ist (oder offline)
const landFlaeche = L.geoJSON(GEO.grenze, {
  pane: "hoehen", interactive: false,
  style: { color: "#0f5132", weight: 2.5, fillColor: "#f6f1e3", fillOpacity: 1 },
}).addTo(karte);

const ebenen = {};

// --- Themen-Flächen (Planungsregionen, Klima, Höhenstufen, Bewertungen) ---
const themen = {
  keine: { name: "Kein Thema" },
  planungsregion: { name: "Planungsregionen" },
  klimaregion: { name: "Klimaregionen" },
  hoehenstufen: { name: "Höhenstufen (Temperatur)" },
  sicherheit: { name: "Sicherheit", kriterium: "sicherheit" },
  preis: { name: "Preisniveau / Bauland", kriterium: "preis" },
  infrastruktur: { name: "Straßen & Infrastruktur", kriterium: "infrastruktur" },
  gesundheit: { name: "Gesundheitsversorgung", kriterium: "gesundheit" },
  klima: { name: "Klima-Komfort", kriterium: "klima" },
  expat: { name: "Expat-Community", kriterium: "expat" },
};

const regionsFlaechen = L.geoJSON(GEO.regionen, {
  pane: "flaechen", interactive: false,
  style: (f) => stilRegion(f.properties.id),
});
const klimaFlaechen = L.geoJSON(GEO.klimaregionen, {
  pane: "flaechen", interactive: false,
  style: (f) => ({ color: "#555", weight: 1, fillOpacity: 0.55,
                   fillColor: INHALT.klimaregionen[f.properties.id].farbe }),
});
const hoehenFlaechen = L.geoJSON(GEO.hoehenstufen, {
  pane: "hoehen", interactive: false,
  style: (f) => ({ stroke: false, fillOpacity: 0.75,
                   fillColor: INHALT.hoehenstufen[f.properties.stufe].farbe }),
});

function stilRegion(regionId) {
  const region = INHALT.regionen[regionId];
  const thema = themen[einstellungen.thema];
  if (thema.kriterium) {
    return { color: "#333", weight: 1.5, fillOpacity: 0.6,
             fillColor: bewertungsFarbe(region.bewertung[thema.kriterium]) };
  }
  return { color: region.farbe, weight: 2, fillOpacity: 0.28, fillColor: region.farbe };
}

function wendeThemaAn() {
  [regionsFlaechen, klimaFlaechen, hoehenFlaechen].forEach((e) => karte.removeLayer(e));
  const thema = einstellungen.thema;
  if (thema === "klimaregion") klimaFlaechen.addTo(karte);
  else if (thema === "hoehenstufen") hoehenFlaechen.addTo(karte);
  else if (thema !== "keine") {
    regionsFlaechen.setStyle((f) => stilRegion(f.properties.id));
    regionsFlaechen.addTo(karte);
  }
  zeigeLegende();
}

function zeigeLegende() {
  const legende = document.getElementById("legende");
  const thema = themen[einstellungen.thema];
  let html = "";
  if (einstellungen.thema === "planungsregion") {
    html = Object.values(INHALT.regionen).map((r) =>
      `<div class="eintrag"><span class="farbe" style="background:${r.farbe}"></span>${sicher(r.name.split(" (")[0])}</div>`).join("");
  } else if (einstellungen.thema === "klimaregion") {
    html = Object.values(INHALT.klimaregionen).map((k) =>
      `<div class="eintrag"><span class="farbe" style="background:${k.farbe}"></span>${sicher(k.name.split(" – ")[0])}</div>`).join("");
  } else if (einstellungen.thema === "hoehenstufen") {
    html = GEO.hoehenstufen.features.map((f) =>
      `<div class="eintrag"><span class="farbe" style="background:${INHALT.hoehenstufen[f.properties.stufe].farbe}"></span>${sicher(f.properties.name)}</div>`).join("");
  } else if (thema.kriterium) {
    html = [5, 4, 3, 2, 1].map((w) =>
      `<div class="eintrag"><span class="farbe" style="background:${bewertungsFarbe(w)}"></span>${["", "schwach", "eher schwach", "mittel", "gut", "sehr gut"][w]}</div>`).join("");
  }
  if (einstellungen.ebenen.strassen) {
    html += `<div class="eintrag" style="margin-top:6px"><span class="farbe" style="background:#d62728;height:4px"></span>Fernstraße</div>
      <div class="eintrag"><span class="farbe" style="background:#ff7f0e;height:4px"></span>Hauptstraße</div>
      <div class="eintrag"><span class="farbe" style="background:#8c8c8c;height:3px"></span>Nebenstraße</div>`;
  }
  if (einstellungen.ebenen.touren || einstellungen.ebenen.wanderwege) {
    html += `<div class="eintrag" style="margin-top:6px"><b>Wandern</b></div>` +
      [1, 2, 3].map((s) => `<div class="eintrag"><span class="farbe" style="background:${STUFEN[s].farbe};height:4px"></span>${STUFEN[s].name}</div>`).join("") +
      (einstellungen.ebenen.wanderwege ? `<div class="eintrag"><span class="farbe" style="background:${WEG_FARBEN[0]};height:3px"></span>Pfad, ohne Angabe</div>` : "");
  }
  legende.innerHTML = html ? `<b>${sicher(thema.name)}</b>${html}` : "";
}

// --- Linien-Ebenen ---
ebenen.provinzen = L.geoJSON(GEO.provinzen, {
  pane: "linien", interactive: false,
  style: { color: "#3b3b3b", weight: 1.6, dashArray: "6 4", fill: false },
});
ebenen.kantone = L.geoJSON(GEO.kantone, {
  pane: "linien", interactive: false,
  style: { color: "#777", weight: 0.8, fill: false },
});
ebenen.strassen = L.geoJSON(GEO.strassen, {
  pane: "strassen", interactive: false,
  style: (f) => {
    const stil = { trunk: ["#d62728", 3.2], primary: ["#ff7f0e", 2.4], secondary: ["#8c8c8c", 1.4] }[f.properties.k];
    return { color: stil[0], weight: stil[1], opacity: 0.9, dashArray: f.properties.u ? "4 5" : null };
  },
});
ebenen.parks = L.geoJSON(GEO.parks, {
  pane: "parks", interactive: false,
  style: { color: "#1b5e20", weight: 1, fillColor: "#2e7d32", fillOpacity: 0.35 },
});

// --- Marker-Ebenen ---
const typFarbe = { "Stadt": "#455a64", "Kleinstadt": "#78909c", "Dorf": "#8d6e63",
                   "Strand": "#0288d1", "Expat-Hotspot": "#e76f00", "Natur": "#2e7d32" };

ebenen.orte = L.layerGroup(INHALT.orte.map((ort) => {
  const marker = L.marker([ort.pos[1], ort.pos[0]], {
    icon: L.divIcon({ className: "", iconSize: [14, 14],
      html: `<div class="ort-marker" style="background:${typFarbe[ort.typ] || "#555"}"></div>` }),
    title: ort.name,
  });
  marker.bindTooltip(ort.name, { permanent: false, direction: "right", className: "ort-label", offset: [8, 0] });
  marker.on("click", () => zeigeOrt(ort));
  return marker;
}));

function symbolEbene(arten, symbol) {
  return L.layerGroup(INHALT.infrastruktur.filter((p) => arten.includes(p.art)).map((punkt) =>
    L.marker([punkt.pos[1], punkt.pos[0]], {
      icon: L.divIcon({ className: "", iconSize: [24, 24], html: `<div class="symbol-marker">${symbol}</div>` }),
      title: punkt.name,
    }).bindPopup(`<b>${sicher(punkt.name)}</b><br>${sicher(punkt.text)}`)));
}
ebenen.flughaefen = symbolEbene(["flughafen", "flugplatz"], "✈️");
ebenen.grenzuebergaenge = symbolEbene(["grenze"], "🛂");
ebenen.krankenhaeuser = symbolEbene(["krankenhaus"], "🏥");

// --- Wandern: ausgewählte Touren und alle Pfade aus OpenStreetMap ---
const WANDERN = window.WANDERN;
const STUFEN = { 1: { name: "leicht", farbe: "#2b8a3e" }, 2: { name: "mittel", farbe: "#e8590c" },
                 3: { name: "schwer", farbe: "#c2255c" } };
const WEG_FARBEN = ["#8d6e63", "#2b8a3e", "#e8590c", "#c2255c"];  // 0 = Schwierigkeit unbekannt
const WEGENETZ_AB_ZOOM = 11;
const GUIDE_TEXT = { pflicht: "⚠️ Pflicht", empfohlen: "empfohlen", nein: "nicht nötig" };
const ART_TEXT = { "hin-zurueck": "Hin und zurück", rundweg: "Rundweg", strecke: "Strecke (einfach)",
                   mehrtaegig: "Mehrtagestour" };

/** Linie aus Ganzzahl-Deltas (Faktor 1e5) in Leaflet-Punkte [lat, lon] umwandeln. */
function dekodiereLinie(deltas, ab = 0) {
  const punkte = [];
  let lon = 0, lat = 0;
  for (let i = ab; i < deltas.length; i += 2) {
    lon += deltas[i];
    lat += deltas[i + 1];
    punkte.push([lat / 1e5, lon / 1e5]);
  }
  return punkte;
}

// Viele Linien → Canvas statt einzelner SVG-Elemente (deutlich flüssiger am Handy)
const wegRenderer = L.canvas({ pane: "wege", padding: 0.3 });
ebenen.wanderwege = L.layerGroup(WANDERN.wegenetz.linien.map((weg) => {
  const stufe = weg[0];
  const name = weg[1] >= 0 ? WANDERN.wegenetz.namen[weg[1]] : "Pfad ohne Namen";
  return L.polyline(dekodiereLinie(weg, 2), {
    renderer: wegRenderer, color: WEG_FARBEN[stufe], weight: 2.5, opacity: 0.85,
    dashArray: stufe ? null : "5 4", bubblingMouseEvents: false,
  }).bindPopup(`<b>${sicher(name)}</b><br>${stufe ? `Schwierigkeit: ${STUFEN[stufe].name}` : "Schwierigkeit nicht angegeben"}
    <br><small>© OpenStreetMap – Zustand vor Ort prüfen</small>`);
}));

function tourPasstZuFilter(tour) {
  const filter = einstellungen.wanderFilter;
  if (filter.stufe && tour.stufe !== Number(filter.stufe)) return false;
  if (filter.maxKm && tour.km > Number(filter.maxKm)) return false;
  if (filter.ohneGuide && tour.guide === "pflicht") return false;
  if (filter.ohneReservierung && tour.reservierung) return false;
  if (filter.mehrtaegig === "nur" && tour.art !== "mehrtaegig") return false;
  if (filter.mehrtaegig === "ohne" && tour.art === "mehrtaegig") return false;
  return true;
}

/** Alle Linienstücke einer Tour (bei Mehrtagestouren je Etappe). */
function tourLinien(tour) {
  if (tour.etappen) return tour.etappen.map((e) => ({ punkte: dekodiereLinie(e.linie), schematisch: e.schematisch }));
  return tour.linie ? [{ punkte: dekodiereLinie(tour.linie) }] : [];
}

function tourGrenzen(tour) {
  const punkte = tourLinien(tour).flatMap((l) => l.punkte);
  punkte.push([tour.start[1], tour.start[0]]);
  return L.latLngBounds(punkte);
}

ebenen.touren = L.layerGroup();
function zeichneTouren() {
  ebenen.touren.clearLayers();
  WANDERN.touren.filter(tourPasstZuFilter).forEach((tour) => {
    const farbe = STUFEN[tour.stufe].farbe;
    tourLinien(tour).forEach(({ punkte, schematisch }) => {
      L.polyline(punkte, { pane: "touren", color: "#fff", weight: 7, opacity: 0.8, interactive: false }).addTo(ebenen.touren);
      L.polyline(punkte, { pane: "touren", color: farbe, weight: 4, dashArray: schematisch ? "2 8" : null,
                           bubblingMouseEvents: false })
        .on("click", () => zeigeTour(tour)).addTo(ebenen.touren);
    });
    (tour.etappen || []).forEach((etappe) => {
      L.circleMarker([etappe.punkt[1], etappe.punkt[0]], { pane: "touren", radius: 4, color: "#fff", weight: 1.5,
        fillColor: farbe, fillOpacity: 1, bubblingMouseEvents: false })
        .bindTooltip(`Etappe ${sicher(etappe.nr)}: ${sicher(etappe.von)}`)
        .on("click", () => zeigeTour(tour)).addTo(ebenen.touren);
    });
    L.marker([tour.start[1], tour.start[0]], {
      icon: L.divIcon({ className: "", iconSize: [28, 28],
        html: `<div class="tour-marker" style="border-color:${farbe}">${tour.art === "mehrtaegig" ? "🎒" : "🥾"}</div>` }),
      title: tour.name,
    }).on("click", () => zeigeTour(tour)).addTo(ebenen.touren);
  });
}

// --- Fitness: Studioketten & kostenlose Outdoor-Geräte (keine Hotel-/Gemeinde-/Uni-Anlagen) ---
function fitnessEbene(art, symbol) {
  return L.layerGroup(WANDERN.fitness.map((ort, index) => ({ ort, index })).filter(({ ort }) => ort.art === art)
    .map(({ ort, index }) => L.marker([ort.pos[1], ort.pos[0]], {
      icon: L.divIcon({ className: "", iconSize: [24, 24], html: `<div class="symbol-marker">${symbol}</div>` }),
      title: ort.name,
    }).on("click", () => zeigeFitness(index))));
}
ebenen.fitnessStudios = fitnessEbene("studio", "🏋️");
ebenen.fitnessOutdoor = fitnessEbene("outdoor", "🤸");

// --- Projekte & Eco-Villages zum Besuchen; ungefähre Lage als gestrichelter Kreis ---
ebenen.projekte = L.layerGroup(INHALT.projekte.flatMap((projekt) => {
  const lage = [projekt.pos[1], projekt.pos[0]];
  const teile = [L.marker(lage, {
    icon: L.divIcon({ className: "", iconSize: [28, 28],
      html: `<div class="tour-marker" style="border-color:#7b1fa2">${projekt.symbol}</div>` }),
    title: projekt.name,
  }).bindTooltip(projekt.name, { direction: "right", className: "ort-label", offset: [12, 0] })
    .on("click", () => zeigeProjekt(projekt))];
  if (!projekt.genau) {
    teile.push(L.circle(lage, { radius: projekt.radiusKm * 1000, color: "#7b1fa2", weight: 1.5,
      dashArray: "4 6", fillOpacity: 0.06, interactive: false }));
  }
  return teile;
}));
ebenen.notizen = L.layerGroup();

const ebenenNamen = {
  provinzen: "Provinzgrenzen", kantone: "Kantonsgrenzen (Gemeinden)", strassen: "Straßen",
  parks: "Nationalparks & Schutzgebiete", orte: "Orte mit Infos", flughaefen: "Flughäfen",
  grenzuebergaenge: "Grenzübergänge", krankenhaeuser: "Krankenhäuser",
  touren: "🥾 Wandertouren (Auswahl)", wanderwege: `🥾 Alle Wanderwege (OSM, ab Zoom ${WEGENETZ_AB_ZOOM})`,
  fitnessStudios: "🏋️ Fitnessstudios (öffentlich)", fitnessOutdoor: "🤸 Outdoor-Fitnessgeräte (gratis)",
  projekte: "🌱 Projekte & Eco-Villages (Besuche)",
  notizen: "Meine Notizen",
};

function wendeEbenenAn() {
  Object.entries(ebenen).forEach(([name, ebene]) => {
    // Das Wegenetz erst ab Zoom 11 zeigen – landesweit wäre es nur ein Gewirr und langsam
    const sichtbar = einstellungen.ebenen[name] && (name !== "wanderwege" || karte.getZoom() >= WEGENETZ_AB_ZOOM);
    if (sichtbar) ebene.addTo(karte);
    else karte.removeLayer(ebene);
  });
  zeigeLegende();
}

function wendeBasiskarteAn() {
  Object.values(basiskarten).forEach((b) => b && karte.removeLayer(b));
  // Unbekannte (z. B. entfernte) Basiskarte aus alten Einstellungen → Standardkarte
  if (!(einstellungen.basiskarte in basiskarten)) einstellungen.basiskarte = "osm";
  const basis = basiskarten[einstellungen.basiskarte];
  if (basis) {
    basis.addTo(karte);
    landFlaeche.setStyle({ fillOpacity: 0 });
  } else {
    landFlaeche.setStyle({ fillOpacity: 1 });
  }
}

function speichereEinstellungen() {
  schreibeInSpeicher(SPEICHER_SCHLUESSEL.einstellungen, einstellungen);
}

// =============================================================================
// Panel (Seitenleiste am Desktop, ausziehbares Blatt am Handy)
// =============================================================================

const panel = document.getElementById("panel");
const panelInhalt = document.getElementById("panel-inhalt");

function zeigePanel(titel, html, { gross = false } = {}) {
  document.getElementById("panel-titel").innerHTML = titel;
  panelInhalt.innerHTML = html;
  panelInhalt.scrollTop = 0;
  panel.hidden = false;
  panel.classList.toggle("gross", gross);
  document.body.classList.add("panel-offen");
}

function schliessePanel() {
  panel.hidden = true;
  document.body.classList.remove("panel-offen");
  document.querySelectorAll(".werkzeuge button").forEach((b) => b.classList.remove("aktiv"));
}

document.getElementById("panel-schliessen").addEventListener("click", () => {
  schliessePanel();
  beendeModus();
});
document.querySelector(".panel-griff").addEventListener("click", () => panel.classList.toggle("gross"));

// Klicks auf Elemente mit data-Attributen im Panel zentral behandeln
panelInhalt.addEventListener("click", (ereignis) => {
  const ziel = ereignis.target.closest("[data-region],[data-klima],[data-ort],[data-flug],[data-befehl]");
  if (!ziel) return;
  if (ziel.dataset.region) zeigeRegion(ziel.dataset.region);
  else if (ziel.dataset.klima) zeigeKlima(ziel.dataset.klima);
  else if (ziel.dataset.ort) {
    const ort = INHALT.orte.find((o) => o.name === ziel.dataset.ort);
    if (ort) { fliegeZu(ort.pos[1], ort.pos[0], 12); zeigeOrt(ort); }
  } else if (ziel.dataset.flug) {
    const [lon, lat, zoom] = ziel.dataset.flug.split(",").map(Number);
    fliegeZu(lat, lon, zoom || 13);
  } else if (ziel.dataset.befehl) {
    befehle[ziel.dataset.befehl]?.(ziel);
  }
});

// =============================================================================
// Inhalte: Regionen, Klima, Orte
// =============================================================================

function bewertungsHtml(bewertung) {
  return `<div class="bewertung">${Object.entries(INHALT.kriterien).map(([schluessel, name]) => {
    const wert = bewertung[schluessel];
    return `<span>${sicher(name)}</span>
      <div class="balken"><div style="width:${wert * 20}%;background:${bewertungsFarbe(wert)}"></div></div>
      <b>${wert}</b>`;
  }).join("")}</div>
  <p class="hinweis">Bewertung 1–5 ist eine subjektive Einschätzung zur Orientierung, keine amtliche Statistik.</p>`;
}

function zeigeRegion(regionId) {
  const region = INHALT.regionen[regionId];
  const orteDerRegion = INHALT.orte.filter((o) => o.region === regionId);
  const abschnitte = Object.entries(region.abschnitte).map(([titel, text], index) =>
    `<details class="abschnitt" ${index < 1 ? "open" : ""}><summary>${sicher(titel)}</summary><div><p>${sicher(text)}</p></div></details>`).join("");

  zeigePanel(`<span style="color:${region.farbe}">■</span> ${sicher(region.name)}`, `
    <p class="kurztext">${sicher(region.kurz)}</p>
    <dl class="fakten">
      <dt>Einwohner</dt><dd>${sicher(region.einwohner)}</dd>
      <dt>Fläche</dt><dd>${sicher(region.flaeche)}</dd>
      <dt>Bauland</dt><dd>ca. ${region.baulandSpanne[0]}–${region.baulandSpanne[1]} USD/m²</dd>
    </dl>
    <h3>Einschätzung</h3>
    ${bewertungsHtml(region.bewertung)}
    ${abschnitte}
    <h3>Orte in der Region</h3>
    <div class="chips">${orteDerRegion.map((o) => `<button class="chip" data-ort="${sicher(o.name)}">${sicher(o.name)}</button>`).join("")}</div>
    <p class="hinweis">${sicher(INHALT.stand)}</p>`);
}

function klimaDiagramm(regenProMonat) {
  // Einfaches Balkendiagramm (Niederschlag pro Monat) als SVG
  const breite = 360, hoehe = 160, rand = 26, max = 650;
  const balkenBreite = (breite - rand - 6) / 12;
  const monate = "JFMAMJJASOND";
  let svg = `<svg class="klimadiagramm" viewBox="0 0 ${breite} ${hoehe}" role="img" aria-label="Niederschlag pro Monat">`;
  [0, 200, 400, 600].forEach((wert) => {
    const y = hoehe - 20 - (wert / max) * (hoehe - 30);
    svg += `<line x1="${rand}" x2="${breite}" y1="${y}" y2="${y}" stroke="#e3e7e5"/>
            <text x="${rand - 4}" y="${y + 4}" font-size="10" text-anchor="end" fill="#5d6b64">${wert}</text>`;
  });
  regenProMonat.forEach((mm, i) => {
    const h = (mm / max) * (hoehe - 30);
    const x = rand + 3 + i * balkenBreite;
    svg += `<rect x="${x + 2}" y="${hoehe - 20 - h}" width="${balkenBreite - 4}" height="${h}" rx="2" fill="${mm < 60 ? "#f2a541" : "#2b7bb9"}"><title>${mm} mm</title></rect>
            <text x="${x + balkenBreite / 2}" y="${hoehe - 6}" font-size="10" text-anchor="middle" fill="#5d6b64">${monate[i]}</text>`;
  });
  return svg + "</svg>";
}

function zeigeKlima(klimaId) {
  const klima = INHALT.klimaregionen[klimaId];
  const summe = klima.regen.reduce((a, b) => a + b, 0);
  zeigePanel(`<span style="color:${klima.farbe}">■</span> ${sicher(klima.name)}`, `
    <p class="kurztext">${sicher(klima.text)}</p>
    <dl class="fakten">
      <dt>Temperatur</dt><dd>${sicher(klima.temperatur)}</dd>
      <dt>Trockenzeit</dt><dd>${sicher(klima.trockenzeit)}</dd>
      <dt>Regen/Jahr</dt><dd>ca. ${summe.toLocaleString("de-DE")} mm (Station ${sicher(klima.station)})</dd>
    </dl>
    <h3>Niederschlag pro Monat (mm)</h3>
    ${klimaDiagramm(klima.regen)}
    <p class="hinweis">Orange = trockener Monat (unter 60 mm). Zum Vergleich: Deutschland hat ca. 700–800 mm pro Jahr.
    Temperatur hängt stark von der Höhe ab – Thema „Höhenstufen“ einschalten.</p>`);
}

function zeigeOrt(ort) {
  const region = INHALT.regionen[ort.region];
  const route = berechneRoute(FLUGHAFEN_SJO, ort.pos);
  const naechstesKrankenhaus = naechsterPunkt(ort.pos, INHALT.infrastruktur.filter((p) => p.art === "krankenhaus"));
  zeigePanel(sicher(ort.name), `
    <p class="kurztext">${sicher(ort.typ)} · <span class="link" data-region="${sicher(ort.region)}" style="color:${region.farbe};cursor:pointer;text-decoration:underline">${sicher(region.name)}</span></p>
    <p>${sicher(ort.text)}</p>
    <dl class="fakten">
      <dt>Höhe</dt><dd>ca. ${ort.hoehe.toLocaleString("de-DE")} m</dd>
      <dt>Bauland</dt><dd>${ort.bauland === "—" ? "kaum verfügbar / Schutzgebiet" : `ca. ${sicher(ort.bauland)} USD/m²`}</dd>
      <dt>Ab Flughafen SJO</dt><dd>${sicher(ort.fahrzeitSJO)} (Erfahrungswert)${route ? `<br><small>Berechnet: ${formatDauer(route.sekunden)}, ${formatKm(route.meter / 1000)}</small>` : ""}</dd>
      <dt>Expat-Szene</dt><dd>${"●".repeat(ort.expat)}${"○".repeat(5 - ort.expat)}</dd>
      <dt>Krankenhaus</dt><dd>${sicher(naechstesKrankenhaus.punkt.name)}<br><small>${formatKm(naechstesKrankenhaus.km)} Luftlinie</small></dd>
    </dl>
    <button class="knopf" data-befehl="routeHierher" data-lon="${ort.pos[0]}" data-lat="${ort.pos[1]}">🚗 Route hierher</button>
    <button class="knopf zweit" data-befehl="notizHier" data-lon="${ort.pos[0]}" data-lat="${ort.pos[1]}" data-titel="${sicher(ort.name)}">📝 Notiz</button>
    <button class="knopf zweit" data-befehl="wasIstHier" data-lon="${ort.pos[0]}" data-lat="${ort.pos[1]}">ℹ️ Alles zu diesem Punkt</button>
    <p class="hinweis">${sicher(INHALT.stand)}</p>`);
}

function naechsterPunkt(pos, punkte) {
  let bester = null;
  punkte.forEach((punkt) => {
    const km = luftlinieKm(pos, punkt.pos);
    if (!bester || km < bester.km) bester = { punkt, km };
  });
  return bester;
}

/** „Was ist hier?“ – fasst alle Informationen zu einem beliebigen Kartenpunkt zusammen. */
function wasIstHier(pos) {
  const provinz = findeFlaeche(GEO.provinzen, pos);
  if (!provinz) {
    zeigePanel("Außerhalb von Costa Rica", "<p>Dieser Punkt liegt außerhalb der Landesgrenze (oder im Meer).</p>");
    return;
  }
  const kanton = findeFlaeche(GEO.kantone, pos);
  const regionFeature = findeFlaeche(GEO.regionen, pos);
  const klimaFeature = findeFlaeche(GEO.klimaregionen, pos);
  const hoehe = findeFlaeche(GEO.hoehenstufen, pos);
  const park = findeFlaeche(GEO.parks, pos);
  const region = regionFeature && INHALT.regionen[regionFeature.properties.id];
  const klima = klimaFeature && INHALT.klimaregionen[klimaFeature.properties.id];
  const naechsterOrt = naechsterPunkt(pos, INHALT.orte);
  const krankenhaus = naechsterPunkt(pos, INHALT.infrastruktur.filter((p) => p.art === "krankenhaus"));
  const route = berechneRoute(FLUGHAFEN_SJO, pos);
  const tour = naechsteTour(pos);
  const studio = naechstesStudio(pos);

  const bloecke = [];
  if (region) {
    bloecke.push(`<div class="karte-info" style="border-color:${region.farbe}">
      <b>${sicher(region.name)}</b>${sicher(region.kurz)}<br>
      <span class="link" data-region="${regionFeature.properties.id}">Alle Infos zur Region (Sicherheit, Bauland, Bevölkerung …) →</span></div>`);
  }
  if (klima) {
    bloecke.push(`<div class="karte-info" style="border-color:${klima.farbe}">
      <b>Klima: ${sicher(klima.name)}</b>Trockenzeit: ${sicher(klima.trockenzeit)}<br>
      <span class="link" data-klima="${klimaFeature.properties.id}">Klimadiagramm →</span></div>`);
  }
  if (hoehe) {
    const info = INHALT.hoehenstufen[hoehe.properties.stufe];
    bloecke.push(`<div class="karte-info" style="border-color:${info.farbe}">
      <b>Höhe: ${sicher(hoehe.properties.name)}</b>${sicher(info.text)}</div>`);
  }
  if (park) {
    bloecke.push(`<div class="karte-info" style="border-color:#2e7d32">
      <b>🌳 ${sicher(park.properties.name)}</b>Geschütztes Gebiet – hier ist kein Bauen/Kaufen möglich.</div>`);
  }

  zeigePanel("ℹ️ Was ist hier?", `
    <dl class="fakten">
      <dt>Provinz</dt><dd>${sicher(provinz.properties.name)}</dd>
      <dt>Kanton</dt><dd>${sicher(kanton ? kanton.properties.name : "–")}</dd>
      <dt>Koordinaten</dt><dd>${pos[1].toFixed(5)}, ${pos[0].toFixed(5)}</dd>
      <dt>Nächster Ort</dt><dd><span class="link" data-ort="${sicher(naechsterOrt.punkt.name)}" style="cursor:pointer;text-decoration:underline">${sicher(naechsterOrt.punkt.name)}</span> (${formatKm(naechsterOrt.km)})</dd>
      <dt>Krankenhaus</dt><dd>${sicher(krankenhaus.punkt.name)} (${formatKm(krankenhaus.km)} Luftlinie)</dd>
      <dt>Zum Flughafen SJO</dt><dd>${route ? `ca. ${formatDauer(route.sekunden)} · ${formatKm(route.meter / 1000)} Fahrt` : "–"}</dd>
      <dt>Wanderung</dt><dd><span class="link" data-befehl="tourOeffnen" data-id="${sicher(tour.punkt.tour.id)}">${sicher(tour.punkt.name)}</span> (${formatKm(tour.km)})</dd>
      <dt>Fitnessstudio</dt><dd><span class="link" data-befehl="fitnessOeffnen" data-index="${studio.punkt.index}">${sicher(studio.punkt.name)}</span> (${formatKm(studio.km)})</dd>
    </dl>
    ${bloecke.join("")}
    <button class="knopf" data-befehl="routeHierher" data-lon="${pos[0]}" data-lat="${pos[1]}">🚗 Route hierher</button>
    <button class="knopf zweit" data-befehl="notizHier" data-lon="${pos[0]}" data-lat="${pos[1]}">📝 Notiz hier</button>
    <p class="hinweis">Fahrzeiten offline aus dem Hauptstraßennetz (OpenStreetMap) geschätzt. Gebietsgrenzen und Klimazonen sind vereinfacht.</p>`);
}

// =============================================================================
// Offline-Routensuche (Dijkstra auf dem Straßennetz)
// =============================================================================

const routennetz = (() => {
  const knoten = GEO.routennetz.knoten;
  const kanten = GEO.routennetz.kanten;
  const nachbarn = knoten.map(() => []);
  kanten.forEach((kante, index) => {
    nachbarn[kante[0]].push(index);
    nachbarn[kante[1]].push(index);
  });
  return { knoten, kanten, nachbarn };
})();

// Geschwindigkeit für das Stück vom Punkt bis zur nächsten Straße im Netz (Feldweg/Ortsstraße)
const ANSCHLUSS_KMH = 22;

function naechsterKnoten(pos) {
  let besterIndex = -1;
  let besterAbstand = Infinity;
  const kosBreite = Math.cos(pos[1] * Math.PI / 180);
  routennetz.knoten.forEach((k, index) => {
    const dx = (k[0] - pos[0]) * kosBreite;
    const dy = k[1] - pos[1];
    const abstand = dx * dx + dy * dy;
    if (abstand < besterAbstand) { besterAbstand = abstand; besterIndex = index; }
  });
  return besterIndex;
}

/** Kleiner Binär-Heap als Prioritätswarteschlange für Dijkstra. */
class Warteschlange {
  constructor() { this.daten = []; }
  get leer() { return this.daten.length === 0; }
  hinzu(prioritaet, wert) {
    const d = this.daten;
    d.push([prioritaet, wert]);
    let i = d.length - 1;
    while (i > 0) {
      const eltern = (i - 1) >> 1;
      if (d[eltern][0] <= d[i][0]) break;
      [d[eltern], d[i]] = [d[i], d[eltern]];
      i = eltern;
    }
  }
  entnehme() {
    const d = this.daten;
    const oben = d[0];
    const letztes = d.pop();
    if (d.length) {
      d[0] = letztes;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let kleinstes = i;
        if (l < d.length && d[l][0] < d[kleinstes][0]) kleinstes = l;
        if (r < d.length && d[r][0] < d[kleinstes][0]) kleinstes = r;
        if (kleinstes === i) break;
        [d[kleinstes], d[i]] = [d[i], d[kleinstes]];
        i = kleinstes;
      }
    }
    return oben;
  }
}

/** Entpackt die Geometrie einer Kante (Zwischenpunkte als Deltas gespeichert). */
function kantenLinie(kante, rueckwaerts) {
  const start = routennetz.knoten[kante[0]];
  const ende = routennetz.knoten[kante[1]];
  const punkte = [[start[1], start[0]]];
  let lon = start[0], lat = start[1];
  const deltas = kante[6];
  for (let i = 0; i < deltas.length; i += 2) {
    lon += deltas[i] / 1e4;
    lat += deltas[i + 1] / 1e4;
    punkte.push([lat, lon]);
  }
  punkte.push([ende[1], ende[0]]);
  return rueckwaerts ? punkte.reverse() : punkte;
}

function berechneRoute(startPos, zielPos) {
  const start = naechsterKnoten(startPos);
  const ziel = naechsterKnoten(zielPos);
  const anzahl = routennetz.knoten.length;
  const zeit = new Float64Array(anzahl).fill(Infinity);
  const vorgaengerKante = new Int32Array(anzahl).fill(-1);
  const warteschlange = new Warteschlange();
  zeit[start] = 0;
  warteschlange.hinzu(0, start);

  while (!warteschlange.leer) {
    const [t, knoten] = warteschlange.entnehme();
    if (knoten === ziel) break;
    if (t > zeit[knoten]) continue;
    for (const kantenIndex of routennetz.nachbarn[knoten]) {
      const kante = routennetz.kanten[kantenIndex];
      const nachbar = kante[0] === knoten ? kante[1] : kante[0];
      const neueZeit = t + kante[3];
      if (neueZeit < zeit[nachbar]) {
        zeit[nachbar] = neueZeit;
        vorgaengerKante[nachbar] = kantenIndex;
        warteschlange.hinzu(neueZeit, nachbar);
      }
    }
  }
  if (!isFinite(zeit[ziel])) return null;

  // Weg rückwärts zusammensetzen
  const linien = [];
  let meter = 0, unbefestigt = 0, faehre = false;
  const strassenNummern = new Set();
  let aktuell = ziel;
  while (aktuell !== start) {
    const kante = routennetz.kanten[vorgaengerKante[aktuell]];
    const vorher = kante[0] === aktuell ? kante[1] : kante[0];
    linien.push(kantenLinie(kante, kante[0] === aktuell));
    meter += kante[2];
    if (kante[4] >= 10) unbefestigt += kante[2];
    if (kante[4] % 10 === 9) faehre = true;
    if (kante[5]) kante[5].split(";").forEach((r) => strassenNummern.add(r.trim()));
    aktuell = vorher;
  }
  linien.reverse();

  // Anschlussstücke zwischen geklicktem Punkt und Straßennetz (Luftlinie × Umwegfaktor)
  const anschlussKm = (luftlinieKm(startPos, routennetz.knoten[start]) +
                       luftlinieKm(zielPos, routennetz.knoten[ziel])) * 1.3;
  return {
    sekunden: zeit[ziel] + (anschlussKm / ANSCHLUSS_KMH) * 3600,
    meter: meter + anschlussKm * 1000,
    unbefestigtMeter: unbefestigt,
    anschlussKm, faehre, linien,
    strassen: [...strassenNummern].filter(Boolean).slice(0, 12),
    luftlinieKm: luftlinieKm(startPos, zielPos),
  };
}

// =============================================================================
// Modi: Route planen, Notiz setzen (sonst: Klick = „Was ist hier?“)
// =============================================================================

let modus = null;          // null | "route" | "notiz"
const routenZustand = { start: null, ziel: null };
const routenEbene = L.layerGroup().addTo(karte);

function setzeModusHinweis(text) {
  const hinweis = document.getElementById("modus-hinweis");
  if (!text) { hinweis.hidden = true; return; }
  hinweis.innerHTML = `${text} <button>Fertig</button>`;
  hinweis.hidden = false;
  hinweis.querySelector("button").onclick = () => { beendeModus(); schliessePanel(); };
}

function beendeModus() {
  modus = null;
  setzeModusHinweis(null);
  karte.getContainer().style.cursor = "";
}

function startePunktAuswahl(neuerModus, text) {
  modus = neuerModus;
  setzeModusHinweis(text);
  karte.getContainer().style.cursor = "crosshair";
}

function ortAuswahl(id, gewaehlt) {
  const optionen = INHALT.orte.slice().sort((a, b) => a.name.localeCompare(b.name, "de"))
    .map((o) => `<option value="${sicher(o.name)}" ${gewaehlt === o.name ? "selected" : ""}>${sicher(o.name)}</option>`).join("");
  return `<select id="${id}"><option value="">– auf Karte tippen oder wählen –</option>
    <option value="__sjo">✈️ Flughafen SJO</option><option value="__standort">📍 Mein Standort</option>${optionen}</select>`;
}

function zeigeRoutenPanel() {
  const beschreibe = (punkt) => punkt ? `${punkt.name || `${punkt.pos[1].toFixed(4)}, ${punkt.pos[0].toFixed(4)}`}` : "–";
  let ergebnis = "";
  routenEbene.clearLayers();
  if (routenZustand.start) {
    L.circleMarker([routenZustand.start.pos[1], routenZustand.start.pos[0]],
      { pane: "route", radius: 8, color: "#fff", weight: 2, fillColor: "#1a9850", fillOpacity: 1 }).addTo(routenEbene);
  }
  if (routenZustand.ziel) {
    L.circleMarker([routenZustand.ziel.pos[1], routenZustand.ziel.pos[0]],
      { pane: "route", radius: 8, color: "#fff", weight: 2, fillColor: "#d73027", fillOpacity: 1 }).addTo(routenEbene);
  }
  if (routenZustand.start && routenZustand.ziel) {
    const route = berechneRoute(routenZustand.start.pos, routenZustand.ziel.pos);
    if (route) {
      L.polyline(route.linien, { pane: "route", color: "#fff", weight: 8, opacity: 0.9 }).addTo(routenEbene);
      L.polyline(route.linien, { pane: "route", color: "#1a73e8", weight: 5 }).addTo(routenEbene);
      zeigeBereich(L.latLngBounds(route.linien.flat()));
      const unbefestigtKm = route.unbefestigtMeter / 1000;
      ergebnis = `
        <dl class="fakten" style="font-size:16px">
          <dt>Fahrzeit</dt><dd>ca. ${formatDauer(route.sekunden)}</dd>
          <dt>Strecke</dt><dd>ca. ${formatKm(route.meter / 1000)}</dd>
          <dt>Luftlinie</dt><dd>${formatKm(route.luftlinieKm)}</dd>
        </dl>
        ${route.strassen.length ? `<p>Über: ${route.strassen.map((s) => "Ruta " + sicher(s)).join(", ")}</p>` : ""}
        ${unbefestigtKm > 1 ? `<p>⚠️ ca. ${formatKm(unbefestigtKm)} als unbefestigt markiert – 4x4 empfohlen.</p>` : ""}
        ${route.faehre ? "<p>⛴️ Route nutzt eine Fähre (Fahrplan prüfen, Wartezeit eingerechnet).</p>" : ""}
        ${route.anschlussKm > 3 ? `<p>ℹ️ ca. ${formatKm(route.anschlussKm)} abseits des Hauptnetzes geschätzt (Nebenstraßen).</p>` : ""}
        <p class="hinweis">Schätzung ohne Verkehr, für Hauptstraßen aus OpenStreetMap. Regenzeit, Baustellen und Erdrutsche können die Fahrt deutlich verlängern. Vor Ort Waze nutzen.</p>`;
    } else {
      ergebnis = "<p>Keine Route gefunden.</p>";
    }
  }
  zeigePanel("🚗 Route & Fahrzeit", `
    <div class="formular">
      <label>Start: ${sicher(beschreibe(routenZustand.start))}</label>${ortAuswahl("route-start", routenZustand.start?.name)}
      <label>Ziel: ${sicher(beschreibe(routenZustand.ziel))}</label>${ortAuswahl("route-ziel", routenZustand.ziel?.name)}
    </div>
    <p><button class="knopf zweit" data-befehl="routeTauschen">⇅ Tauschen</button>
       <button class="knopf zweit" data-befehl="routeLoeschen">Neu</button></p>
    ${ergebnis}`);

  ["start", "ziel"].forEach((rolle) => {
    document.getElementById(`route-${rolle}`).addEventListener("change", (e) => {
      const wert = e.target.value;
      if (wert === "__sjo") routenZustand[rolle] = { name: "Flughafen SJO", pos: FLUGHAFEN_SJO };
      else if (wert === "__standort") {
        if (!letzterStandort) { alarmHinweis("Standort noch unbekannt – zuerst 📍 Standort antippen."); return; }
        routenZustand[rolle] = { name: "Mein Standort", pos: letzterStandort };
      } else {
        const ort = INHALT.orte.find((o) => o.name === wert);
        if (ort) routenZustand[rolle] = { name: ort.name, pos: ort.pos };
      }
      zeigeRoutenPanel();
    });
  });
  const fehlt = !routenZustand.start ? "Start" : !routenZustand.ziel ? "Ziel" : null;
  if (fehlt) startePunktAuswahl("route", `Tippe auf die Karte für den <b>${fehlt}</b>`);
  else setzeModusHinweis(null);
}

function alarmHinweis(text) {
  const hinweis = document.getElementById("modus-hinweis");
  hinweis.innerHTML = sicher(text);
  hinweis.hidden = false;
  setTimeout(() => { if (!modus) hinweis.hidden = true; }, 3500);
}

// =============================================================================
// Notizen (bleiben lokal im Browser gespeichert)
// =============================================================================

let notizen = ladeAusSpeicher(SPEICHER_SCHLUESSEL.notizen, []);

function speichereNotizen() {
  schreibeInSpeicher(SPEICHER_SCHLUESSEL.notizen, notizen);
  zeichneNotizen();
}

function zeichneNotizen() {
  ebenen.notizen.clearLayers();
  notizen.forEach((notiz) => {
    L.marker([notiz.lat, notiz.lon], {
      icon: L.divIcon({ className: "", iconSize: [24, 24], html: '<div class="symbol-marker">📝</div>' }),
      title: notiz.titel,
    }).on("click", () => zeigeNotizFormular(notiz)).addTo(ebenen.notizen);
  });
}

function sterneHtml(anzahl) {
  return "★".repeat(anzahl) + "☆".repeat(5 - anzahl);
}

function zeigeNotizListe() {
  const liste = notizen.slice().sort((a, b) => b.datum.localeCompare(a.datum)).map((n) => `
    <div class="notiz-eintrag" data-befehl="notizOeffnen" data-id="${n.id}">
      <b>${sicher(n.titel || "Ohne Titel")}</b> <span style="color:#f5a400">${sterneHtml(n.sterne)}</span><br>
      <small>${new Date(n.datum).toLocaleDateString("de-DE")} · ${sicher((n.text || "").slice(0, 90))}</small>
    </div>`).join("");
  zeigePanel("📝 Meine Notizen", `
    <p>Halte Eindrücke von Orten fest (Klima gefühlt, Straßen, Preise, Bauchgefühl …). Gespeichert nur auf diesem Gerät.</p>
    <button class="knopf" data-befehl="neueNotiz">+ Neue Notiz (auf Karte tippen)</button>
    ${liste || '<p class="hinweis">Noch keine Notizen.</p>'}
    <h3>Sichern & Übertragen</h3>
    <p class="hinweis">Notizen per Datei exportieren und auf dem anderen Gerät (Handy ↔ Desktop) importieren.</p>
    <button class="knopf zweit" data-befehl="notizenExport">⬇️ Exportieren</button>
    <button class="knopf zweit" data-befehl="notizenImport">⬆️ Importieren</button>
    <input type="file" id="notiz-datei" accept="application/json,.json" hidden>`);
  document.getElementById("notiz-datei").addEventListener("change", importiereNotizen);
}

function zeigeNotizFormular(notiz) {
  const bearbeite = { ...notiz };
  zeigePanel(notiz.id ? "📝 Notiz bearbeiten" : "📝 Neue Notiz", `
    <div class="formular">
      <label for="notiz-titel">Titel</label>
      <input id="notiz-titel" value="${sicher(bearbeite.titel || "")}" placeholder="z. B. Grundstück bei Uvita">
      <label>Bewertung</label>
      <div class="sterne" id="notiz-sterne">${[1, 2, 3, 4, 5].map((s) =>
        `<button type="button" data-stern="${s}" class="${s <= (bearbeite.sterne || 0) ? "an" : ""}">★</button>`).join("")}</div>
      <label for="notiz-text">Notiz</label>
      <textarea id="notiz-text" rows="6" placeholder="Eindrücke, Preise, Kontakte, Straßenzustand …">${sicher(bearbeite.text || "")}</textarea>
    </div>
    <p style="font-size:12px;color:#5d6b64">${bearbeite.lat.toFixed(5)}, ${bearbeite.lon.toFixed(5)}</p>
    <button class="knopf" data-befehl="notizSpeichern">Speichern</button>
    ${notiz.id ? '<button class="knopf warnung" data-befehl="notizLoeschen">Löschen</button>' : ""}
    <button class="knopf zweit" data-befehl="notizen">Alle Notizen</button>`, { gross: false });

  document.getElementById("notiz-sterne").addEventListener("click", (e) => {
    const knopf = e.target.closest("[data-stern]");
    if (!knopf) return;
    bearbeite.sterne = Number(knopf.dataset.stern);
    document.querySelectorAll("#notiz-sterne button").forEach((b) =>
      b.classList.toggle("an", Number(b.dataset.stern) <= bearbeite.sterne));
  });
  aktuelleNotiz = bearbeite;
}

let aktuelleNotiz = null;

function neueNotizAn(pos, titel = "") {
  zeigeNotizFormular({ lon: pos[0], lat: pos[1], titel, text: "", sterne: 0 });
}

function exportiereNotizen() {
  const datei = new Blob([JSON.stringify(notizen, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(datei);
  link.download = `costa-rica-notizen-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

function importiereNotizen(ereignis) {
  const datei = ereignis.target.files[0];
  if (!datei) return;
  datei.text().then((inhalt) => {
    const neue = JSON.parse(inhalt);
    if (!Array.isArray(neue)) throw new Error("Falsches Format");
    const vorhandeneIds = new Set(notizen.map((n) => n.id));
    neue.filter((n) => n && n.id && typeof n.lat === "number" && !vorhandeneIds.has(n.id))
      .forEach((n) => notizen.push(n));
    speichereNotizen();
    zeigeNotizListe();
  }).catch(() => alarmHinweis("Datei konnte nicht gelesen werden."));
}

// =============================================================================
// Weitere Panels: Ebenen, Vergleich, Wissen
// =============================================================================

function zeigeEbenenPanel() {
  const basis = [["osm", "Straßenkarte (OpenStreetMap, online)"], ["topo", "Topografisch (OpenTopoMap, online)"],
                 ["keine", "Nur Offline-Daten (ohne Hintergrund)"]];
  zeigePanel("🗺️ Ebenen & Themen", `
    <h3>Fläche einfärben nach</h3>
    <div class="ebenen-gruppe">${Object.entries(themen).map(([id, t]) =>
      `<label><input type="radio" name="thema" value="${id}" ${einstellungen.thema === id ? "checked" : ""}>${sicher(t.name)}</label>`).join("")}</div>
    <h3>Einblenden</h3>
    <div class="ebenen-gruppe">${Object.entries(ebenenNamen).map(([id, name]) =>
      `<label><input type="checkbox" name="ebene" value="${id}" ${einstellungen.ebenen[id] ? "checked" : ""}>${sicher(name)}</label>`).join("")}</div>
    <h3>Hintergrundkarte</h3>
    <div class="ebenen-gruppe">${basis.map(([id, name]) =>
      `<label><input type="radio" name="basis" value="${id}" ${einstellungen.basiskarte === id ? "checked" : ""}>${sicher(name)}</label>`).join("")}</div>
    <p class="hinweis">Alle farbigen Flächen, Grenzen, Straßen, Parks, Orte und Infos funktionieren <b>offline</b>.
    Die Hintergrundkarte wird nur für Gebiete gespeichert, die du online schon einmal angesehen hast.
    Tipp: Vor der Reise im WLAN die geplanten Gegenden in verschiedenen Zoomstufen durchblättern.
    Für Navigation zusätzlich eine Offline-Navi-App (z. B. Organic Maps) laden.</p>
    <button class="knopf zweit" data-befehl="cacheLeeren">Gespeicherte Kartenkacheln löschen</button>`);

  panelInhalt.querySelectorAll("input").forEach((eingabe) => eingabe.addEventListener("change", () => {
    if (eingabe.name === "thema") { einstellungen.thema = eingabe.value; wendeThemaAn(); }
    if (eingabe.name === "basis") { einstellungen.basiskarte = eingabe.value; wendeBasiskarteAn(); }
    if (eingabe.name === "ebene") { einstellungen.ebenen[eingabe.value] = eingabe.checked; wendeEbenenAn(); }
    speichereEinstellungen();
  }));
}

function zeigeVergleich() {
  const regionen = Object.entries(INHALT.regionen);
  const kopf = regionen.map(([id, r]) =>
    `<th><span data-region="${id}" style="cursor:pointer;color:${r.farbe}">${sicher(r.name.split(" (")[0].replace("Región ", ""))}</span></th>`).join("");
  const zeilen = Object.entries(INHALT.kriterien).map(([schluessel, name]) =>
    `<tr><td>${sicher(name)}</td>${regionen.map(([, r]) =>
      `<td class="wert" style="background:${bewertungsFarbe(r.bewertung[schluessel])}">${r.bewertung[schluessel]}</td>`).join("")}</tr>`).join("");
  const bauland = `<tr><td>Bauland USD/m²</td>${regionen.map(([, r]) => `<td>${r.baulandSpanne[0]}–${r.baulandSpanne[1]}</td>`).join("")}</tr>`;
  const einwohner = `<tr><td>Einwohner</td>${regionen.map(([, r]) => `<td>${sicher(r.einwohner.replace("ca. ", ""))}</td>`).join("")}</tr>`;

  zeigePanel("📊 Regionen im Vergleich", `
    <div class="tabelle-scroll"><table class="vergleich"><thead><tr><th></th>${kopf}</tr></thead>
    <tbody>${zeilen}${bauland}${einwohner}</tbody></table></div>
    <p class="hinweis">1 = schwach, 5 = sehr gut (beim Preis: 5 = günstig). Subjektive Orientierung – innerhalb einer Region gibt es große Unterschiede.</p>
    <h3>Auf der Karte einfärben nach …</h3>
    <div class="chips">${Object.entries(themen).filter(([, t]) => t.kriterium).map(([id, t]) =>
      `<button class="chip" data-befehl="thema" data-thema="${id}">${sicher(t.name)}</button>`).join("")}</div>
    <h3>Regionen im Detail</h3>
    <div class="chips">${regionen.map(([id, r]) => `<button class="chip" data-region="${id}">${sicher(r.name.split(" (")[0])}</button>`).join("")}</div>`,
  { gross: true });
}

function zeigeWissen() {
  zeigePanel("📖 Wissen fürs Auswandern", `
    ${INHALT.wissen.map((w) => `<details class="abschnitt"><summary>${sicher(w.titel)}</summary><div>${w.text}</div></details>`).join("")}
    <h3>Klimaregionen</h3>
    <div class="chips">${Object.entries(INHALT.klimaregionen).map(([id, k]) =>
      `<button class="chip" data-klima="${id}">${sicher(k.name.split(" – ")[0])}</button>`).join("")}</div>
    <p class="hinweis">${sicher(INHALT.stand)}. Datenquellen Karte: geoBoundaries (Grenzen), OpenStreetMap (Straßen, Schutzgebiete, Wanderwege, Fitness), Mapzen/AWS Terrain Tiles (Höhen), caminodecostarica.org, smartfit.cr, SINAC.</p>`,
  { gross: true });
}

// =============================================================================
// Wandern & Fitness: Detail-Panels
// =============================================================================

/** Nur echte Web-Adressen verlinken (Schutz vor javascript:-Links aus den Daten). */
function webLink(url, text) {
  if (!/^https?:\/\//i.test(url || "")) return "";
  return `<a href="${sicher(url)}" target="_blank" rel="noopener">${sicher(text || url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>`;
}

function hoehenprofilSvg(profil) {
  const breite = 360, hoehe = 140, randLinks = 50, randUnten = 18;
  const min = Math.min(...profil.hoehen), max = Math.max(...profil.hoehen);
  const spanne = Math.max(max - min, 50);
  const x = (i) => randLinks + (i / (profil.hoehen.length - 1)) * (breite - randLinks - 4);
  const y = (h) => 6 + (1 - (h - min) / spanne) * (hoehe - randUnten - 10);
  const linie = profil.hoehen.map((h, i) => `${x(i).toFixed(1)},${y(h).toFixed(1)}`).join(" ");
  return `<svg class="klimadiagramm" viewBox="0 0 ${breite} ${hoehe}" role="img" aria-label="Höhenprofil">
    <polygon points="${randLinks},${hoehe - randUnten} ${linie} ${breite - 4},${hoehe - randUnten}" fill="#d3e9d9"/>
    <polyline points="${linie}" fill="none" stroke="#2b8a3e" stroke-width="2"/>
    <text x="${randLinks - 4}" y="${y(max) + 4}" font-size="10" text-anchor="end" fill="#5d6b64">${max} m</text>
    <text x="${randLinks - 4}" y="${y(min) + 4}" font-size="10" text-anchor="end" fill="#5d6b64">${min} m</text>
    <text x="${randLinks}" y="${hoehe - 4}" font-size="10" fill="#5d6b64">0</text>
    <text x="${breite - 4}" y="${hoehe - 4}" font-size="10" text-anchor="end" fill="#5d6b64">${formatKm(profil.laengeKm)}</text>
  </svg>`;
}

function zeigeTour(tour) {
  const stufe = STUFEN[tour.stufe];
  const profil = tour.profil ? `
    <h3>Höhenprofil${tour.art === "hin-zurueck" ? " (Hinweg)" : ""}</h3>
    ${hoehenprofilSvg(tour.profil)}
    <p class="hinweis">Linie ${formatKm(tour.profil.laengeKm)}, ↗ ${tour.profil.auf} m, ↘ ${tour.profil.ab} m.
    Berechnet aus OSM-Wegen und einem Höhenmodell, kann vom tatsächlichen Weg abweichen.</p>` : "";
  const etappen = tour.etappen ? `
    <h3>Etappen</h3>
    <div class="tabelle-scroll"><table class="etappen"><thead><tr><th>#</th><th>Von → Nach</th><th>km</th><th>↗ m</th></tr></thead><tbody>
    ${tour.etappen.map((e) => `<tr data-flug="${e.punkt[0]},${e.punkt[1]},12">
      <td><span class="punkt" style="background:${STUFEN[e.stufe].farbe}"></span>${sicher(e.nr)}</td>
      <td>${sicher(e.von)} → ${sicher(e.nach)}${e.schematisch ? " <small>(Linie schematisch)</small>" : ""}</td>
      <td>${String(e.km).replace(".", ",")}</td><td>${e.auf ?? "–"}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="hinweis">Zeile antippen → Etappenstart auf der Karte. Punktfarbe = Schwierigkeit laut Quelle.</p>` : "";
  const liste = (titel, eintraege, symbol) => eintraege?.length ? `<h3>${titel}</h3><ul class="linkliste">${
    eintraege.map(([text, url]) => `<li>${symbol} ${webLink(url, text)}</li>`).join("")}</ul>` : "";

  zeigePanel(`${tour.art === "mehrtaegig" ? "🎒" : "🥾"} ${sicher(tour.name)}`, `
    <p class="kurztext">${sicher(tour.gebiet)} · <span class="stufe" style="background:${stufe.farbe}">${stufe.name}</span></p>
    <dl class="fakten">
      <dt>Art</dt><dd>${ART_TEXT[tour.art]}</dd>
      <dt>Strecke</dt><dd>ca. ${formatKm(tour.km)} · ${tour.hm.toLocaleString("de-DE")} Hm · ${sicher(tour.dauer)}</dd>
      <dt>Guide</dt><dd>${GUIDE_TEXT[tour.guide]}</dd>
      <dt>Reservierung</dt><dd>${tour.reservierung ? "⚠️ vorab nötig" : "nicht nötig"}</dd>
      <dt>Eintritt</dt><dd>${sicher(tour.eintritt)}</dd>
      <dt>Beste Zeit</dt><dd>${sicher(tour.saison)}</dd>
    </dl>
    <p>${sicher(tour.text)}</p>
    ${tour.tipps ? `<p class="tipp">💡 ${sicher(tour.tipps)}</p>` : ""}
    ${profil}${etappen}
    ${tour.linienHinweis ? `<p class="hinweis">${sicher(tour.linienHinweis)}</p>` : ""}
    ${!tour.linie && !tour.etappen ? '<p class="hinweis">Nur Startpunkt eingezeichnet. Die Wege vor Ort zeigt die Ebene „Alle Wanderwege“ (hineinzoomen).</p>' : ""}
    ${liste("Videos", tour.videos, "▶️")}
    ${liste("Quellen & Infos", tour.quellen, "🔗")}
    <button class="knopf" data-befehl="routeHierher" data-lon="${tour.start[0]}" data-lat="${tour.start[1]}">🚗 Anfahrt zum Start</button>
    <button class="knopf zweit" data-befehl="tourZeigen" data-id="${sicher(tour.id)}">🔍 Auf Karte zeigen</button>
    <button class="knopf zweit" data-befehl="notizHier" data-lon="${tour.start[0]}" data-lat="${tour.start[1]}" data-titel="${sicher(tour.name)}">📝 Notiz</button>
    <button class="knopf zweit" data-befehl="wandern">← Alle Touren</button>
    <p class="hinweis">${sicher(WANDERN.stand)}. ${sicher(WANDERN.sinac)}</p>`);
}

function zeigeWanderPanel() {
  const filter = einstellungen.wanderFilter;
  const auswahl = (name, optionen) => `<select data-filter="${name}">${optionen.map(([wert, text]) =>
    `<option value="${wert}" ${String(filter[name]) === wert ? "selected" : ""}>${text}</option>`).join("")}</select>`;
  const passende = WANDERN.touren.filter(tourPasstZuFilter).sort((a, b) => a.name.localeCompare(b.name, "de"));

  zeigePanel("🥾 Wandern in Costa Rica", `
    <div class="ebenen-gruppe">
      <label><input type="checkbox" data-ebene="touren" ${einstellungen.ebenen.touren ? "checked" : ""}>Ausgewählte Touren (${WANDERN.touren.length})</label>
      <label><input type="checkbox" data-ebene="wanderwege" ${einstellungen.ebenen.wanderwege ? "checked" : ""}>Alle Wanderwege aus OpenStreetMap (ab Zoom ${WEGENETZ_AB_ZOOM})</label>
    </div>
    <h3>Filter</h3>
    <div class="filter-raster">
      <label>Schwierigkeit ${auswahl("stufe", [["", "alle"], ["1", "leicht"], ["2", "mittel"], ["3", "schwer"]])}</label>
      <label>Länge ${auswahl("maxKm", [["", "alle"], ["5", "bis 5 km"], ["10", "bis 10 km"], ["20", "bis 20 km"]])}</label>
      <label>Mehrtägig ${auswahl("mehrtaegig", [["", "egal"], ["ohne", "nur Tagestouren"], ["nur", "nur Mehrtagestouren"]])}</label>
    </div>
    <div class="ebenen-gruppe">
      <label><input type="checkbox" data-filter="ohneGuide" ${filter.ohneGuide ? "checked" : ""}>ohne Guide-Pflicht</label>
      <label><input type="checkbox" data-filter="ohneReservierung" ${filter.ohneReservierung ? "checked" : ""}>ohne Reservierung</label>
    </div>
    <h3>${passende.length} Touren</h3>
    <div class="tour-liste">${passende.map((t) => `
      <div class="tour-eintrag" data-befehl="tourOeffnen" data-id="${sicher(t.id)}">
        <span class="punkt" style="background:${STUFEN[t.stufe].farbe}"></span>
        <b>${sicher(t.name)}</b><br>
        <small>${sicher(t.gebiet)} · ${formatKm(t.km)} · ${t.hm.toLocaleString("de-DE")} Hm${t.guide === "pflicht" ? " · Guide" : ""}${t.reservierung ? " · Reservierung" : ""}</small>
      </div>`).join("") || '<p class="hinweis">Keine Tour passt zu diesen Filtern.</p>'}</div>
    <p class="hinweis">Längen = Gesamtstrecke laut Quellen (bei „Hin und zurück“ beide Richtungen). Wegenetz: © OpenStreetMap-Mitwirkende.
    Im Regenwald immer Wasser, Regenschutz und Stirnlampe dabei haben; um 17:30 Uhr ist es dunkel.</p>`, { gross: true });

  panelInhalt.querySelectorAll("[data-filter]").forEach((eingabe) => eingabe.addEventListener("change", () => {
    filter[eingabe.dataset.filter] = eingabe.type === "checkbox" ? eingabe.checked : eingabe.value;
    einstellungen.ebenen.touren = true;
    speichereEinstellungen();
    zeichneTouren();
    wendeEbenenAn();
    zeigeWanderPanel();
  }));
  panelInhalt.querySelectorAll("[data-ebene]").forEach((eingabe) => eingabe.addEventListener("change", () => {
    einstellungen.ebenen[eingabe.dataset.ebene] = eingabe.checked;
    speichereEinstellungen();
    wendeEbenenAn();
    if (eingabe.checked && eingabe.dataset.ebene === "wanderwege" && karte.getZoom() < WEGENETZ_AB_ZOOM) {
      alarmHinweis(`Wanderwege erscheinen ab Zoomstufe ${WEGENETZ_AB_ZOOM} – hineinzoomen.`);
    }
  }));
}

function zeigeFitness(index) {
  const ort = WANDERN.fitness[index];
  const outdoor = ort.art === "outdoor";
  zeigePanel(`${outdoor ? "🤸" : "🏋️"} ${sicher(ort.name)}`, `
    <p class="kurztext">${outdoor ? "Outdoor-Fitnessgeräte im öffentlichen Raum – kostenlos" : ort.kette ? `Kette: ${sicher(ort.kette)}` : "Fitnessstudio"}</p>
    <dl class="fakten">
      ${ort.adresse ? `<dt>Adresse</dt><dd>${sicher(ort.adresse)}</dd>` : ""}
      ${ort.zeiten ? `<dt>Öffnungszeiten</dt><dd>${sicher(ort.zeiten)}</dd>` : ""}
      ${ort.telefon ? `<dt>Telefon</dt><dd><a href="tel:${sicher(ort.telefon.replace(/[^+\d]/g, ""))}">${sicher(ort.telefon)}</a></dd>` : ""}
      ${webLink(ort.web) ? `<dt>Web</dt><dd>${webLink(ort.web)}</dd>` : ""}
      <dt>Koordinaten</dt><dd>${ort.pos[1].toFixed(5)}, ${ort.pos[0].toFixed(5)}</dd>
    </dl>
    <p>${outdoor
      ? "Einfache Geräte (Stationen, Klimmzugstangen …) in Parks oder an Promenaden, frei nutzbar."
      : ort.kette === "Smart Fit"
        ? "Günstige Kette mit vielen Studios im Valle Central. Mitgliedschaft (Plan Black) gilt in allen Studios. Preise und Probetraining auf smartfit.cr."
        : "Für alle zugänglich: Tagespass oder Monatsabo meist direkt am Empfang. Preise vorher anfragen."}</p>
    <button class="knopf" data-befehl="routeHierher" data-lon="${ort.pos[0]}" data-lat="${ort.pos[1]}">🚗 Route hierher</button>
    <button class="knopf zweit" data-befehl="notizHier" data-lon="${ort.pos[0]}" data-lat="${ort.pos[1]}" data-titel="${sicher(ort.name)}">📝 Notiz</button>
    <p class="hinweis">Quelle: ${sicher(ort.quelle)}. Ohne Hotel-, Wohnanlagen-, Gemeinde- und Uni-Anlagen.
    Die Daten können veraltet sein – vorher anrufen oder online prüfen.</p>`);
}

function zeigeProjekt(projekt) {
  zeigePanel(`${projekt.symbol} ${sicher(projekt.name)}`, `
    <p class="kurztext">${sicher(projekt.art)}</p>
    <p>${sicher(projekt.kurz)}</p>
    <dl class="fakten">
      <dt>Lage</dt><dd>${sicher(projekt.ortText)}${projekt.genau ? ""
        : `<br><small>Ungefähr – Kreis ≈ ${projekt.radiusKm} km. Genaue Adresse vorab beim Projekt erfragen.</small>`}</dd>
      ${(projekt.fakten || []).map(([titel, text]) => `<dt>${sicher(titel)}</dt><dd>${sicher(text)}</dd>`).join("")}
      ${projekt.links.length ? `<dt>Links</dt><dd>${projekt.links.map(([text, url]) => webLink(url, text)).join("<br>")}</dd>` : ""}
    </dl>
    <button class="knopf" data-befehl="routeHierher" data-lon="${projekt.pos[0]}" data-lat="${projekt.pos[1]}">🚗 Route hierher</button>
    <button class="knopf zweit" data-befehl="notizHier" data-lon="${projekt.pos[0]}" data-lat="${projekt.pos[1]}" data-titel="${sicher(projekt.name)}">📝 Notiz</button>
    <p class="hinweis">Angaben aus Erfahrungsberichten und Videos – Preise und Bedingungen vor Ort prüfen.
    Vor Landkauf immer Anwalt, Folio und Wasserrechte prüfen.</p>`);
}

/** Nächste Tour bzw. nächstes Fitnessstudio zu einem Punkt – für „Was ist hier?“. */
function naechsteTour(pos) {
  return naechsterPunkt(pos, WANDERN.touren.map((tour) => ({ name: tour.name, pos: tour.start, tour })));
}
function naechstesStudio(pos) {
  return naechsterPunkt(pos, WANDERN.fitness.map((ort, index) => ({ name: ort.name, pos: ort.pos, index }))
    .filter((p) => WANDERN.fitness[p.index].art === "studio"));
}

// Befehle aus Panel-Knöpfen
const befehle = {
  wandern: () => zeigeWanderPanel(),
  tourOeffnen: (element) => {
    const tour = WANDERN.touren.find((t) => t.id === element.dataset.id);
    if (!tour) return;
    if (!einstellungen.ebenen.touren) { einstellungen.ebenen.touren = true; wendeEbenenAn(); speichereEinstellungen(); }
    zeigeTour(tour);
    zeigeBereich(tourGrenzen(tour));
  },
  tourZeigen: (element) => {
    const tour = WANDERN.touren.find((t) => t.id === element.dataset.id);
    if (tour) zeigeBereich(tourGrenzen(tour));
  },
  projektOeffnen: (element) => {
    const projekt = INHALT.projekte.find((p) => p.id === element.dataset.id);
    if (!projekt) return;
    if (!einstellungen.ebenen.projekte) { einstellungen.ebenen.projekte = true; wendeEbenenAn(); speichereEinstellungen(); }
    fliegeZu(projekt.pos[1], projekt.pos[0], projekt.genau ? 14 : 11);
    zeigeProjekt(projekt);
  },
  fitnessOeffnen: (element) => {
    const index = Number(element.dataset.index);
    const ort = WANDERN.fitness[index];
    const ebene = ort.art === "outdoor" ? "fitnessOutdoor" : "fitnessStudios";
    if (!einstellungen.ebenen[ebene]) { einstellungen.ebenen[ebene] = true; wendeEbenenAn(); speichereEinstellungen(); }
    fliegeZu(ort.pos[1], ort.pos[0], 15);
    zeigeFitness(index);
  },
  routeHierher: (knopf) => {
    routenZustand.ziel = { pos: [Number(knopf.dataset.lon), Number(knopf.dataset.lat)], name: null };
    if (!routenZustand.start) routenZustand.start = letzterStandort
      ? { name: "Mein Standort", pos: letzterStandort } : { name: "Flughafen SJO", pos: FLUGHAFEN_SJO };
    zeigeRoutenPanel();
  },
  routeTauschen: () => {
    [routenZustand.start, routenZustand.ziel] = [routenZustand.ziel, routenZustand.start];
    zeigeRoutenPanel();
  },
  routeLoeschen: () => {
    routenZustand.start = routenZustand.ziel = null;
    zeigeRoutenPanel();
  },
  notizHier: (knopf) => neueNotizAn([Number(knopf.dataset.lon), Number(knopf.dataset.lat)], knopf.dataset.titel || ""),
  wasIstHier: (knopf) => wasIstHier([Number(knopf.dataset.lon), Number(knopf.dataset.lat)]),
  neueNotiz: () => startePunktAuswahl("notiz", "Tippe auf die Karte, wo die Notiz hin soll"),
  notizen: () => zeigeNotizListe(),
  notizOeffnen: (eintrag) => {
    const notiz = notizen.find((n) => n.id === eintrag.dataset.id);
    if (notiz) { fliegeZu(notiz.lat, notiz.lon, 13); zeigeNotizFormular(notiz); }
  },
  notizSpeichern: () => {
    const notiz = aktuelleNotiz;
    notiz.titel = document.getElementById("notiz-titel").value.trim();
    notiz.text = document.getElementById("notiz-text").value.trim();
    notiz.sterne = notiz.sterne || 0;
    notiz.datum = new Date().toISOString();
    if (!notiz.id) {
      notiz.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      notizen.push(notiz);
    } else {
      notizen = notizen.map((n) => (n.id === notiz.id ? notiz : n));
    }
    einstellungen.ebenen.notizen = true;
    wendeEbenenAn();
    speichereNotizen();
    beendeModus();
    zeigeNotizListe();
  },
  notizLoeschen: (knopf) => {
    // Zweistufige Bestätigung direkt im Knopf
    if (knopf.dataset.sicher !== "ja") {
      knopf.dataset.sicher = "ja";
      knopf.textContent = "Wirklich löschen?";
      return;
    }
    notizen = notizen.filter((n) => n.id !== aktuelleNotiz.id);
    speichereNotizen();
    zeigeNotizListe();
  },
  notizenExport: exportiereNotizen,
  notizenImport: () => document.getElementById("notiz-datei").click(),
  thema: (knopf) => {
    einstellungen.thema = knopf.dataset.thema;
    wendeThemaAn();
    speichereEinstellungen();
    panel.classList.remove("gross");
    karte.flyToBounds(COSTA_RICA_GRENZEN, panelPolsterung());
  },
  cacheLeeren: async (knopf) => {
    if ("caches" in window) await caches.delete("cr-kacheln");
    knopf.textContent = "Kachel-Speicher geleert ✓";
  },
};

// =============================================================================
// Standort (GPS – funktioniert auch offline)
// =============================================================================

let letzterStandort = null;
let standortMarker = null;
let genauigkeitsKreis = null;
let standortBeobachter = null;

function starteStandort() {
  if (!("geolocation" in navigator)) { alarmHinweis("Standort wird von diesem Gerät nicht unterstützt."); return; }
  let ersterTreffer = true;
  if (standortBeobachter !== null) navigator.geolocation.clearWatch(standortBeobachter);
  standortBeobachter = navigator.geolocation.watchPosition((position) => {
    const { latitude, longitude, accuracy } = position.coords;
    letzterStandort = [longitude, latitude];
    const latlng = [latitude, longitude];
    if (!standortMarker) {
      standortMarker = L.marker(latlng, { icon: L.divIcon({ className: "", iconSize: [18, 18],
        html: '<div class="standort-punkt"></div>' }), zIndexOffset: 1000 }).addTo(karte)
        .on("click", () => wasIstHier(letzterStandort));
      genauigkeitsKreis = L.circle(latlng, { radius: accuracy, weight: 1, color: "#1a73e8", fillOpacity: 0.1, interactive: false }).addTo(karte);
    } else {
      standortMarker.setLatLng(latlng);
      genauigkeitsKreis.setLatLng(latlng).setRadius(accuracy);
    }
    if (ersterTreffer) {
      ersterTreffer = false;
      fliegeZu(latitude, longitude, Math.max(karte.getZoom(), 12));
      wasIstHier(letzterStandort);
    }
  }, (fehler) => {
    alarmHinweis(fehler.code === 1 ? "Standortzugriff wurde nicht erlaubt." : "Standort konnte nicht ermittelt werden.");
  }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
}

// =============================================================================
// Suche
// =============================================================================

const suchfeld = document.getElementById("suchfeld");
const suchtreffer = document.getElementById("suchtreffer");

function suchbareEintraege() {
  return [
    ...INHALT.orte.map((o) => ({ name: o.name, info: o.typ, pos: o.pos, ort: o })),
    ...Object.entries(INHALT.regionen).map(([id, r]) => ({ name: r.name, info: "Region", regionId: id })),
    ...GEO.parks.features.map((f) => ({ name: f.properties.name, info: f.properties.art, feature: f })),
    ...GEO.kantone.features.map((f) => ({ name: f.properties.name, info: `Kanton, ${f.properties.provinz}`, feature: f })),
    ...INHALT.infrastruktur.map((p) => ({ name: p.name, info: p.art, pos: p.pos })),
    ...WANDERN.touren.map((t) => ({ name: t.name, info: "Wanderung", tour: t })),
    ...INHALT.projekte.map((p) => ({ name: p.name, info: p.art, projektId: p.id })),
    ...WANDERN.fitness.map((f, index) => f.art === "studio" && ({ name: f.name, info: f.kette || "Fitness", fitnessIndex: index }))
      .filter(Boolean),
  ];
}
const suchIndex = suchbareEintraege();
const normalisiere = (text) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

suchfeld.addEventListener("input", () => {
  const begriff = normalisiere(suchfeld.value.trim());
  if (begriff.length < 2) { suchtreffer.hidden = true; return; }
  const treffer = suchIndex.filter((e) => normalisiere(e.name).includes(begriff)).slice(0, 12);
  suchtreffer.innerHTML = treffer.map((t, i) =>
    `<li data-index="${suchIndex.indexOf(t)}">${sicher(t.name)} <small>${sicher(t.info)}</small></li>`).join("")
    || "<li><small>Nichts gefunden</small></li>";
  suchtreffer.hidden = false;
});

suchtreffer.addEventListener("click", (e) => {
  const zeile = e.target.closest("li[data-index]");
  if (!zeile) return;
  const eintrag = suchIndex[Number(zeile.dataset.index)];
  suchtreffer.hidden = true;
  suchfeld.value = "";
  suchfeld.blur();
  if (eintrag.ort) { fliegeZu(eintrag.pos[1], eintrag.pos[0], 12); zeigeOrt(eintrag.ort); }
  else if (eintrag.projektId) befehle.projektOeffnen({ dataset: { id: eintrag.projektId } });
  else if (eintrag.tour) befehle.tourOeffnen({ dataset: { id: eintrag.tour.id } });
  else if (eintrag.fitnessIndex !== undefined) befehle.fitnessOeffnen({ dataset: { index: eintrag.fitnessIndex } });
  else if (eintrag.regionId) {
    const f = GEO.regionen.features.find((x) => x.properties.id === eintrag.regionId);
    zeigeBereich(L.geoJSON(f).getBounds());
    zeigeRegion(eintrag.regionId);
  } else if (eintrag.feature) {
    const grenzen = L.geoJSON(eintrag.feature).getBounds();
    zeigeBereich(grenzen);
    wasIstHier([grenzen.getCenter().lng, grenzen.getCenter().lat]);
  } else if (eintrag.pos) {
    fliegeZu(eintrag.pos[1], eintrag.pos[0], 13);
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".suche")) suchtreffer.hidden = true;
});

// =============================================================================
// Karten-Klick & Werkzeugleiste
// =============================================================================

karte.on("click", (ereignis) => {
  const pos = [ereignis.latlng.lng, ereignis.latlng.lat];
  if (modus === "route") {
    const punkt = { pos, name: null };
    if (!routenZustand.start) routenZustand.start = punkt;
    else routenZustand.ziel = punkt;
    zeigeRoutenPanel();
  } else if (modus === "notiz") {
    beendeModus();
    neueNotizAn(pos);
  } else {
    wasIstHier(pos);
  }
});

document.querySelector(".werkzeuge").addEventListener("click", (e) => {
  const knopf = e.target.closest("button");
  if (!knopf) return;
  const aktion = knopf.dataset.aktion;
  beendeModus();
  document.querySelectorAll(".werkzeuge button").forEach((b) => b.classList.toggle("aktiv", b === knopf));
  if (aktion === "ebenen") zeigeEbenenPanel();
  else if (aktion === "wandern") zeigeWanderPanel();
  else if (aktion === "route") zeigeRoutenPanel();
  else if (aktion === "notiz") zeigeNotizListe();
  else if (aktion === "vergleich") zeigeVergleich();
  else if (aktion === "wissen") zeigeWissen();
  else if (aktion === "standort") { knopf.classList.remove("aktiv"); starteStandort(); }
});

// =============================================================================
// Start
// =============================================================================

wendeBasiskarteAn();
wendeThemaAn();
zeichneTouren();
wendeEbenenAn();
zeichneNotizen();

// Wanderwegenetz beim Über-/Unterschreiten der Zoomschwelle ein- bzw. ausblenden
let wegenetzWarSichtbar = karte.getZoom() >= WEGENETZ_AB_ZOOM;
karte.on("zoomend", () => {
  const sichtbar = karte.getZoom() >= WEGENETZ_AB_ZOOM;
  if (sichtbar !== wegenetzWarSichtbar) { wegenetzWarSichtbar = sichtbar; wendeEbenenAn(); }
});

// Ortsnamen ab Zoomstufe 10 dauerhaft anzeigen
function aktualisiereOrtsnamen() {
  const dauerhaft = karte.getZoom() >= 10;
  ebenen.orte.eachLayer((marker) => {
    const tooltip = marker.getTooltip();
    if (tooltip && tooltip.options.permanent !== dauerhaft) {
      const text = tooltip.getContent();
      marker.unbindTooltip();
      marker.bindTooltip(text, { permanent: dauerhaft, direction: "right", className: "ort-label", offset: [8, 0] });
    }
  });
}
karte.on("zoomend", aktualisiereOrtsnamen);
aktualisiereOrtsnamen();

// Begrüßung beim allerersten Öffnen
if (!localStorage.getItem("cr-begruesst")) {
  zeigePanel("Willkommen! 🇨🇷", `
    <p>Diese Karte hilft euch, Costa Rica als möglichen Auswanderungsort zu erkunden – am Desktop und unterwegs am Handy, auch <b>offline</b>.</p>
    <ul>
      <li><b>Tippe irgendwo auf die Karte</b> → Region, Klima, Höhe, Schutzgebiet, nächstes Krankenhaus und Fahrzeit zum Flughafen.</li>
      <li><b>🗺️ Ebenen:</b> Karte nach Sicherheit, Preis, Klima, Höhenstufen … einfärben.</li>
      <li><b>🥾 Wandern:</b> ausgewählte Touren mit Höhenprofil, Filtern und Videos, dazu alle Wanderwege aus OpenStreetMap.</li>
      <li><b>🏋️ Fitness:</b> öffentliche Fitnessstudios und kostenlose Outdoor-Geräte (unter 🗺️ Ebenen einschalten).</li>
      <li><b>🌱 Projekte:</b> Finca Sinai, Sunshine Farm und Eco-Villages zum Besuchen.</li>
      <li><b>🚗 Route:</b> Fahrzeit und Strecke zwischen zwei Punkten – offline berechnet.</li>
      <li><b>📝 Notizen:</b> Eindrücke vor Ort mit Sternen festhalten.</li>
      <li><b>📊 Vergleich</b> und <b>📖 Wissen:</b> Regionen vergleichen, Residenz, Grundstückskauf, Sicherheit.</li>
    </ul>
    <p class="hinweis">Am Handy: im Browser-Menü „Zum Startbildschirm hinzufügen“, dann startet die Karte wie eine App.</p>
    <p class="hinweis">${sicher(INHALT.stand)}</p>`);
  try { localStorage.setItem("cr-begruesst", "1"); } catch (fehler) { /* egal */ }
}

// Offline-Anzeige
function aktualisiereOnlineStatus() {
  document.getElementById("offline-status").hidden = navigator.onLine;
}
window.addEventListener("online", aktualisiereOnlineStatus);
window.addEventListener("offline", aktualisiereOnlineStatus);
aktualisiereOnlineStatus();

// Service Worker für Offline-Betrieb (nur über http/https, nicht bei file://)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch((fehler) => console.warn("Service Worker:", fehler));
}
