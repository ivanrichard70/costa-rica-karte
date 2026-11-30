# Costa Rica Erkundungskarte

Offline-fähige Karte (Web-App/PWA) für Handy und Desktop, um Costa Rica als Reise- und
Auswanderungsziel zu erkunden.

## Funktionen

- **Grenzen:** Land, 7 Provinzen, 83 Kantone, 6 Planungsregionen (MIDEPLAN)
- **Themenkarten:** Klimaregionen, Höhenstufen (aus Höhenmodell berechnet), Einfärbung nach
  Sicherheit, Preisniveau, Infrastruktur, Gesundheit, Klima-Komfort, Expat-Community
- **Tippen auf die Karte → „Was ist hier?“:** Provinz, Kanton, Region, Klima, Höhe,
  Schutzgebiet, nächster Ort, nächstes Krankenhaus, Fahrzeit zum Flughafen SJO
- **Offline-Routenberechnung** (Fahrzeit + Strecke) auf dem OSM-Hauptstraßennetz
- **Regionen-Infos:** Klima, Natur, Bevölkerung, Sicherheit, Straßen, Bauland, Gesundheit,
  Pro/Contra; **50 Orte** mit Details; Flughäfen, Grenzübergänge, Krankenhäuser, Nationalparks
- **Wissen:** Residenz/Visa, Grundstückskauf, Sicherheit, Autofahren, Kosten, Gesundheit,
  Routenvorschlag für die Erkundungsreise, Notfallnummern
- **Notizen** mit Sternebewertung (lokal gespeichert, Export/Import zwischen Geräten)
- **GPS-Standort** (funktioniert auch ohne Internet)

## Starten

```bash
cd costa-rica-karte
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

`index.html` lässt sich auch direkt per Doppelklick öffnen – dann aber ohne Offline-Speicher.

## Aufs Handy bringen

Für Offline-Betrieb und GPS muss die Seite über **HTTPS** erreichbar sein (z. B. GitHub Pages,
Netlify, Cloudflare Pages – einfach den Ordner `costa-rica-karte` hochladen). Dann im
Handy-Browser öffnen und „Zum Startbildschirm hinzufügen“. Beim ersten Öffnen werden alle
App-Daten gespeichert; die Hintergrundkarte nur für Gebiete, die man online angesehen hat.

## Daten neu erzeugen

```bash
pip install -r werkzeuge/requirements.txt
python3 werkzeuge/daten_aufbereiten.py <rohdaten-ordner> <hoehenkacheln-ordner> daten
```

Rohdaten: geoBoundaries CRI ADM0/1/2 (`ADM*.geojson`), OSM-Overpass-Abfragen für Straßen
(`roads.json`, `roads2.json`, `roads3.json`) und Schutzgebiete (`parks.json`), AWS Terrain
Tiles (Terrarium, Zoom 9) als `9_x_y.png`.

Inhalte (Texte, Bewertungen, Orte) stehen in `daten/inhalte.js` und können direkt bearbeitet
werden.

## Hinweise

- Alle Preise, Raten und Bewertungen sind **Richtwerte (Stand ca. 2025)** – vor Ort prüfen.
- Klimaregionen folgen vereinfacht Kantonsgrenzen; Höhenstufen sind geglättet.
- Quellen: geoBoundaries (CC BY 4.0), © OpenStreetMap-Mitwirkende (ODbL),
  Mapzen/AWS Terrain Tiles, Leaflet.
