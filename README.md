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
- **Wandern (🥾):** 56 ausgewählte Touren (u. a. Camino de Costa Rica mit 16 Etappen, Chirripó,
  Río Celeste, Corcovado) mit Höhenprofil, Guide-/Reservierungspflicht, Eintritt, Saison,
  Quellen und Videos; Filter nach Schwierigkeit, Länge, Guide, Reservierung; zusätzlich alle
  Wanderwege aus OpenStreetMap (ab Zoom 11, farbig nach SAC-Skala)
- **Fitness:** öffentliche Fitnessstudios (alle Smart-Fit-Studios laut smartfit.cr, weitere Ketten
  und Studios aus OSM) und kostenlose Outdoor-Fitnessgeräte – ohne Hotel-, Wohnanlagen-,
  Gemeinde- und Uni-Anlagen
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

Wandern & Fitness (`daten/wandern.js`):

```bash
python3 werkzeuge/wandern_fitness_aufbereiten.py <rohdaten-ordner> <cache-ordner> daten
```

- Tourtexte, Wegpunkte, Etappen, Quellen und Videos: `werkzeuge/touren.json` (von Hand pflegen,
  danach Skript laufen lassen). Tourlinien werden mit dem OSM-Fußgänger-Router
  (routing.openstreetmap.de) berechnet, Höhenprofile aus AWS Terrain Tiles (Zoom 12). Weicht die
  berechnete Linie stark von den Quellangaben ab, wird nur der Startpunkt gezeigt.
- Rohdaten (Overpass, Gebiet `area["ISO3166-1"="CR"][admin_level=2]`):
  - `wege.json`: `way[highway=path]`, `way[highway~footway|track|bridleway][sac_scale]`,
    `way[highway=footway][name~Sendero|Trail|Camino]` → `out tags geom`
  - `fitness.json`: `nwr[leisure=fitness_centre]`, `nwr[amenity=gym]`, `nwr[leisure=fitness_station]`,
    `nwr[leisure=sports_centre][sport~fitness|crossfit]` → `out center tags`
  - `anlagen.json`: Hotels/Resorts (`tourism~hotel|resort|motel|apartment|guest_house|hostel`) und
    Wohnanlagen (`landuse=residential` mit Condominio-Namen oder `access=private`) → `out tags geom`
  - `smartfit.json`: aus den Seiten `smartfit.cr/gimnasios/<slug>` (Name, Koordinaten, Adresse, Zeiten)

Inhalte (Texte, Bewertungen, Orte) stehen in `daten/inhalte.js` und können direkt bearbeitet
werden.

## Hinweise

- Alle Preise, Raten und Bewertungen sind **Richtwerte (Stand ca. 2025)** – vor Ort prüfen.
- Klimaregionen folgen vereinfacht Kantonsgrenzen; Höhenstufen sind geglättet.
- Quellen: geoBoundaries (CC BY 4.0), © OpenStreetMap-Mitwirkende (ODbL),
  Mapzen/AWS Terrain Tiles, Leaflet, caminodecostarica.org, smartfit.cr, SINAC.
