// Inhalte der Karte: Regionen, Klimaregionen, Orte und allgemeines Auswanderer-Wissen.
// WICHTIG: Alle Zahlen sind Richtwerte (Stand ca. 2025) aus allgemein bekannten Quellen
// (INEC, OIJ, IMN, Immobilienportale, Erfahrungsberichte). Vor Entscheidungen vor Ort prüfen!

window.INHALTE = {
  stand: "Richtwerte, Stand ca. 2025 – vor Ort und bei Fachleuten prüfen",

  // Bewertungskriterien (1 = schwach, 5 = sehr gut) – subjektive Einschätzung zur Orientierung
  kriterien: {
    sicherheit: "Sicherheit",
    infrastruktur: "Straßen & Infrastruktur",
    gesundheit: "Gesundheitsversorgung",
    preis: "Preisniveau (5 = günstig)",
    klima: "Klima-Komfort (mild, nicht zu nass)",
    expat: "Expat-Community",
    natur: "Natur & Landschaft",
  },

  // ---------------------------------------------------------------------------
  // Die 6 Planungsregionen (MIDEPLAN) – Grundlage der farbigen Regionen auf der Karte
  // ---------------------------------------------------------------------------
  regionen: {
    "Central": {
      name: "Región Central (Valle Central)",
      farbe: "#7e57c2",
      kurz: "Hochtal mit ~60 % der Bevölkerung: Hauptstadt, beste Infrastruktur, „ewiger Frühling“.",
      einwohner: "ca. 3,2 Mio.",
      flaeche: "ca. 15.300 km²",
      bewertung: { sicherheit: 3, infrastruktur: 5, gesundheit: 5, preis: 2, klima: 5, expat: 5, natur: 3 },
      baulandSpanne: [30, 400],
      abschnitte: {
        "Klima": "Gemäßigt dank Höhe (meist 800–1.500 m): Tagestemperaturen 20–27 °C, nachts 14–18 °C, kaum Klimaanlage nötig. Trockenzeit Dez–Apr (sehr windig Dez–Feb), Regenzeit Mai–Nov mit Nachmittagsschauern, Höhepunkt Sep/Okt. Westliches Tal (Atenas, Orotina-Rand, Santa Ana) wärmer und trockener; Osten (Cartago, Turrialba-Seite) kühler und feuchter. Über 1.500 m (z. B. Höhen von Heredia, Coronado, Dota) wird es frisch – Kamin und Pullover.",
        "Natur & Land": "Vulkanische, sehr fruchtbare Böden (Kaffee, Zuckerrohr, Gemüse). Umrahmt von Vulkanen (Poás, Barva, Irazú, Turrialba). Viel Hanglage – auf Erdrutschgefahr und Zufahrt in der Regenzeit achten. Erdbeben sind landesweit normal; erdbebengerechtes Bauen (CFIA-Normen) ist Pflicht.",
        "Bevölkerung": "Überwiegend mestizisch/europäisch geprägte Tico-Bevölkerung, urban und gut gebildet. Größere Gemeinschaft von Nicaraguanern in Arbeitervierteln. Größte Expat-Gemeinden in Escazú, Santa Ana, Ciudad Colón, Atenas, Grecia, San Ramón, Heredia-Berge.",
        "Sicherheit": "Sehr unterschiedlich nach Viertel. Problematisch u. a. Teile des Zentrums von San José, Pavas, Hatillo, León XIII, La Carpio, Teile von Desamparados und Alajuelita (Bandengewalt im Drogenmilieu). Ruhiger: Escazú/Santa Ana (aber Einbrüche), Heredia-Berge, Atenas, Grecia, San Ramón, Cartago-Umland. Provinz Cartago und Heredia haben deutlich niedrigere Mordraten als der Landesschnitt.",
        "Straßen & Erreichbarkeit": "Bestes Straßennetz des Landes, aber chronische Staus (Circunvalación, Ruta 1/27 zu Stoßzeiten). Flughafen SJO (Alajuela) mittendrin. Ruta 27 (Maut) in ~1,5 h an die Pazifikküste. Öffentlicher Bus dicht, Züge nur Pendlerstrecken.",
        "Bauland & Immobilien": "Teuerste Region für Bauland: Escazú/Santa Ana/Lindora oft 200–600 USD/m². Ländlich bei Atenas, Grecia, San Ramón, Naranjo, Puriscal 25–100 USD/m², Fincas teils darunter. Viele geschlossene Wohnanlagen (condominios). Wasseranschluss (AyA/ASADA) vor Kauf prüfen!",
        "Gesundheit & Versorgung": "Beste Krankenhäuser des Landes: private (CIMA Escazú, Clínica Bíblica, Hospital Metropolitano, La Católica) und große öffentliche CCSS-Spitäler (México, San Juan de Dios, Calderón Guardia). Alle Behörden, Botschaften, Einkaufszentren, internationale Schulen.",
        "Auswandern – Pro / Contra": "PRO: bestes Klima, alle Dienstleistungen, Flughafennähe, Ärzte, Schulen, Arbeitsmarkt. CONTRA: Verkehr, Lärm, Stadtkriminalität, höhere Preise, weniger „Paradies-Feeling“; Strand 1,5–3 h entfernt.",
      },
      tipps: ["Atenas", "Grecia", "San Ramón", "Escazú", "Orosi", "Heredia"],
    },

    "Chorotega": {
      name: "Región Chorotega (Guanacaste)",
      farbe: "#ef6c00",
      kurz: "Trockener, sonniger Nordwesten: Strände, Tourismus, Flughafen Liberia, viele Nordamerikaner.",
      einwohner: "ca. 400.000",
      flaeche: "ca. 10.100 km²",
      bewertung: { sicherheit: 3, infrastruktur: 4, gesundheit: 3, preis: 2, klima: 3, expat: 5, natur: 4 },
      baulandSpanne: [3, 400],
      abschnitte: {
        "Klima": "Tropisch wechselfeucht (Köppen Aw): heißeste und trockenste Region. 27–35 °C, im März/April bis 38 °C. Ausgeprägte Trockenzeit Dez–Apr (fast kein Regen, braune Landschaft, Staub, Waldbrandgefahr), Regenzeit Mai–Nov mit Pause im Juli („veranillo“). Jahresniederschlag 1.400–2.000 mm. Wasserknappheit in der Trockenzeit ist ein ernstes Thema (Brunnen, ASADAs).",
        "Natur & Land": "Tropischer Trockenwald (selten weltweit), Savannen und Viehweiden, Vulkankette Guanacaste (Rincón de la Vieja, Miravalles, Tenorio), Feuchtgebiet Palo Verde, Halbinsel Nicoya mit hügeligem Hinterland. Nicoya ist eine der fünf „Blue Zones“ der Welt (hohe Lebenserwartung).",
        "Bevölkerung": "Ländlich-traditionelle „Guanacastecos“ (Sabanero-Kultur, Chorotega-Erbe), viele Nicaraguaner als Arbeitskräfte. Sehr große US-/kanadische Gemeinden in Tamarindo, Playa Flamingo/Potrero, Playas del Coco, Nosara, Sámara; Europäer verstreut.",
        "Sicherheit": "Ländlich meist ruhig. In Touristenorten (Tamarindo, Coco, Jacó-ähnliche Entwicklung) zunehmend Drogenhandel, Einbrüche und Diebstähle; Mordrate der Provinz im Bereich des Landesschnitts. Typische Probleme für Ausländer: Hauseinbruch, Diebstahl aus Mietautos am Strand.",
        "Straßen & Erreichbarkeit": "Ruta 1 (Interamericana) bis Liberia gut ausgebaut (4-spurig ab Cañas), Ruta 21 nach Nicoya/Santa Cruz gut. Viele Strandstraßen auf Nicoya (z. B. Ruta 160 Sámara–Nosara–Santa Teresa) sind Schotter, in der Regenzeit Flussquerungen → 4x4. Internationaler Flughafen Liberia (LIR) mit Direktflügen nach Nordamerika, wenigen nach Europa.",
        "Bauland & Immobilien": "Extrem zweigeteilt: Küstenorte mit Meerblick 100–400+ USD/m² (Tamarindo, Flamingo, Nosara-Guiones), Hinterland und Weideland teils nur 2–10 USD/m² (20.000–100.000 USD/ha). Achtung Zona Marítimo Terrestre (erste 200 m ab Flut) – Konzessionsland, für Ausländer eingeschränkt. Wasserverfügbarkeit ist in Guanacaste DER Knackpunkt bei Bauland.",
        "Gesundheit & Versorgung": "Hospital Enrique Baltodano (CCSS, Liberia), Hospital La Anexión (Nicoya), privat: CIMA Liberia und mehrere Privatkliniken in Tamarindo/Coco. Für Spezialfälle nach San José (3–4 h).",
        "Auswandern – Pro / Contra": "PRO: Sonne, Strände, Flughafen LIR, internationale Community, gute Hauptstraßen. CONTRA: Hitze, Trockenheit/Wasser, hohe Preise in Strandorten, saisonaler Tourismus, Spezialmedizin weit weg.",
      },
      tipps: ["Tamarindo", "Nosara", "Sámara", "Playas del Coco", "Nuevo Arenal", "Nicoya"],
    },

    "Pacifico Central": {
      name: "Región Pacífico Central",
      farbe: "#00897b",
      kurz: "Nächste Strände zur Hauptstadt: Jacó, Herradura, Manuel Antonio – heiß, grün, touristisch.",
      einwohner: "ca. 300.000",
      flaeche: "ca. 3.900 km² (inkl. südl. Nicoya-Spitze)",
      bewertung: { sicherheit: 2, infrastruktur: 4, gesundheit: 3, preis: 3, klima: 2, expat: 4, natur: 4 },
      baulandSpanne: [10, 300],
      abschnitte: {
        "Klima": "Heiß und feucht, nach Süden zunehmend nasser: Puntarenas/Orotina eher trocken (ähnlich Guanacaste), Jacó ~2.500–3.000 mm, Quepos/Manuel Antonio ~3.500–4.000 mm Regen/Jahr. 26–33 °C. Trockenzeit Dez–Apr, regenreichste Monate Sep–Okt.",
        "Natur & Land": "Übergang vom Trocken- zum Regenwald, Flussmündungen mit Krokodilen (Río Tárcoles), Nationalparks Carara und Manuel Antonio, Palmölplantagen um Parrita/Quepos. Schmale Küstenebene, dahinter steile Hügel (Meerblicklagen, aber Hangrutsch-Risiko). Südliche Nicoya-Spitze (Montezuma, Santa Teresa, Cóbano) gehört verwaltungstechnisch hierher.",
        "Bevölkerung": "Hafen- und Arbeiterstadt Puntarenas, Touristenorte mit gemischter Bevölkerung, US-Expats in Jacó/Herradura/Manuel Antonio, viele Europäer und Israelis/Argentinier in Santa Teresa/Mal País.",
        "Sicherheit": "Provinz Puntarenas gehört zu den Regionen mit den höchsten Mordraten (deutlich über Landesschnitt), v. a. Stadt Puntarenas, Barranca und zunehmend Jacó (Drogenhandel, Prostitution). Manuel Antonio, Ojochal-Richtung ruhiger. Strände: Diebstahl, Strömungen.",
        "Straßen & Erreichbarkeit": "Ruta 27 (Maut) von San José bis Caldera, dann Ruta 34 (Costanera Sur) gut ausgebaut bis Quepos und weiter nach Süden. Jacó ~1,5–2 h vom Flughafen SJO, Quepos ~2,5–3 h. Fähren Puntarenas–Paquera/Naranjo zur Nicoya-Halbinsel.",
        "Bauland & Immobilien": "Jacó/Herradura und Manuel Antonio mit Meerblick 80–300 USD/m²; Hinterland (Esparza, San Mateo, Orotina, Hügel hinter Jacó) 10–50 USD/m². Santa Teresa stark gestiegen (100–400 USD/m² nahe Strand).",
        "Gesundheit & Versorgung": "Hospital Monseñor Sanabria (Puntarenas), Hospital Max Terán Valls (Quepos), Privatkliniken in Jacó. Nähe zu San José ist ein Pluspunkt (1,5–3 h).",
        "Auswandern – Pro / Contra": "PRO: Strand nah an San José/Flughafen, gute Straße, Regenwald direkt am Meer. CONTRA: Hitze + Feuchtigkeit (Schimmel!), Kriminalität in Jacó/Puntarenas, touristisch, Wochenend-Trubel.",
      },
      tipps: ["Jacó", "Quepos / Manuel Antonio", "Santa Teresa", "Montezuma", "Atenas"],
    },

    "Brunca": {
      name: "Región Brunca (Süden)",
      farbe: "#1e88e5",
      kurz: "Wilder Süden: Costa Ballena, Osa/Corcovado, Bergtal von Pérez Zeledón – günstiger, ursprünglicher.",
      einwohner: "ca. 370.000",
      flaeche: "ca. 9.500 km²",
      bewertung: { sicherheit: 4, infrastruktur: 3, gesundheit: 3, preis: 4, klima: 3, expat: 4, natur: 5 },
      baulandSpanne: [2, 150],
      abschnitte: {
        "Klima": "Sehr feucht an der Küste: Costa Ballena (Dominical/Uvita/Ojochal) 3.500–4.500 mm, Osa/Golfito bis 5.000 mm Regen. Heiß-feucht 25–32 °C. Kurze Trockenzeit Jan–Apr. Im Tal von Pérez Zeledón (San Isidro, ~700 m) angenehmer: 18–30 °C, weniger Schwüle. Hochland (Cerro de la Muerte, Chirripó 3.820 m) kalt, nachts Frost möglich.",
        "Natur & Land": "Artenreichste Region des Landes: Corcovado (Osa), Golfo Dulce, Marino Ballena (Wale Jul–Okt & Dez–Mär), Chirripó, La Amistad. Steile, grüne Küstenberge mit Meerblick. Ackerbau (Ananas, Kaffee in Coto Brus, Palmöl im Süden).",
        "Bevölkerung": "Ländlich, Kleinbauern. Indigene Territorien (Boruca, Térraba, Bribri/Cabécar bei Buenos Aires; Ngäbe in Coto Brus/Corredores – auch Pendelmigration aus Panama). Italienische Einwanderung in San Vito. Wachsende, eher naturverbundene Expat-Szene (Nordamerikaner, Europäer, auch Deutsche/Schweizer) in Uvita, Ojochal, Dominical, Pérez-Zeledón-Hügeln.",
        "Sicherheit": "Insgesamt einer der ruhigeren Landesteile. Probleme eher im Grenzgebiet (Paso Canoas, Ciudad Neily, Golfito – Schmuggel) und bei Einbrüchen in abgelegenen Häusern. Mordrate der Provinz Puntarenas hoch, aber überwiegend aus anderen Kantonen.",
        "Straßen & Erreichbarkeit": "Costanera Sur (Ruta 34) gut asphaltiert entlang der Küste bis Palmar. Ruta 2 (Interamericana Sur) über den Cerro de la Muerte (3.300 m): kurvig, Nebel, LKW – ca. 3 h San José–San Isidro. Zu Meerblick-Grundstücken oft steile Schotterpisten → 4x4 Pflicht. Osa (Puerto Jiménez, Drake) abgelegen, teils nur per Boot/Inlandsflug.",
        "Bauland & Immobilien": "Costa Ballena mit Meerblick 40–150 USD/m², Täler und Fincas 2–20 USD/m², Pérez Zeledón 10–50 USD/m² in Stadtnähe. Viel „Raw Land“ – Titel, Vermessung (plano), Wasserrechte und Zufahrt (servidumbre) sorgfältig prüfen.",
        "Gesundheit & Versorgung": "Hospital Escalante Pradilla (San Isidro, regionales CCSS-Spital), Hospital Tomás Casas (Ciudad Cortés), Hospital Golfito, Clínicas in Uvita/Dominical. San Isidro ist gute Versorgungsstadt (Baumärkte, Supermärkte, Banken).",
        "Auswandern – Pro / Contra": "PRO: Natur pur, günstigeres Land, entspannter, wachsende internationale Community, Pérez Zeledón mit angenehmem Klima + Stadtversorgung. CONTRA: viel Regen und Feuchtigkeit, weit vom Flughafen (3,5–6 h), steile Zufahrten, Spezialmedizin weit weg.",
      },
      tipps: ["Uvita", "Ojochal", "Dominical", "San Isidro de El General", "San Vito", "Puerto Jiménez"],
    },

    "Huetar Caribe": {
      name: "Región Huetar Caribe (Karibik)",
      farbe: "#43a047",
      kurz: "Karibische Kultur, Regenwald, Reggae & Kakao – feucht, entspannt, aber Sicherheit beachten.",
      einwohner: "ca. 450.000",
      flaeche: "ca. 9.200 km²",
      bewertung: { sicherheit: 2, infrastruktur: 2, gesundheit: 2, preis: 4, klima: 2, expat: 3, natur: 5 },
      baulandSpanne: [2, 150],
      abschnitte: {
        "Klima": "Immerfeucht (Köppen Af): Regen übers ganze Jahr, 2.500–4.000 mm. 24–31 °C, hohe Luftfeuchte. Besonderheit: Sep/Okt und Feb/Mär sind hier die TROCKENSTEN Monate – also genau umgekehrt zur Pazifikseite. Nov–Jan oft Starkregen und Überschwemmungen.",
        "Natur & Land": "Flache Schwemmlandebene im Norden (Bananen- und Ananasplantagen, Kanäle von Tortuguero), im Süden Talamanca-Berge und Korallenküste (Cahuita, Manzanillo). Schildkröten in Tortuguero (Jul–Okt). Überschwemmungsgefährdete Flussauen meiden.",
        "Bevölkerung": "Afro-karibische Gemeinschaft (Englisch-Kreolisch „Mekatelyu“) – kulturell sehr prägend, v. a. Limón, Cahuita, Puerto Viejo. Indigene Bribri und Cabécar in Talamanca. Viele Plantagenarbeiter aus Nicaragua. Europäische (Italiener, Deutsche, Schweizer, Franzosen) und nordamerikanische Expats in Puerto Viejo/Cocles/Punta Uva.",
        "Sicherheit": "Provinz Limón hat seit Jahren die HÖCHSTE Mordrate des Landes (ein Mehrfaches des Landesschnitts), weil der Hafen Moín/Limón eine Drehscheibe für Kokainschmuggel ist. Betroffen sind v. a. Limón-Stadt, Batán, Matina, Siquirres, Pococí-Viertel. Puerto Viejo/Cahuita: Diebstahl und Einbruch häufig, Gewalt eher im Milieu. Nachts Vorsicht.",
        "Straßen & Erreichbarkeit": "Ruta 32 San José–Limón durch den Braulio-Carrillo-Park: häufig Erdrutsche/Sperrungen, viele LKW, Ausbau zum Teil 4-spurig. Ca. 3 h nach Limón, 4–4,5 h nach Puerto Viejo. Tortuguero nur per Boot oder Kleinflugzeug. Ruta 36 Limón–Sixaola (Grenze Panama).",
        "Bauland & Immobilien": "Puerto Viejo–Manzanillo nahe Strand 50–150 USD/m², allerdings große Flächen im Schutzgebiet (Gandoca-Manzanillo) und in der Zona Marítimo Terrestre → viele Grundstücke OHNE vollen Titel (nur Besitz-/Nutzungsrechte). Landesinneres 2–10 USD/m².",
        "Gesundheit & Versorgung": "Hospital Tony Facio (Limón), Hospital de Guápiles. Private Versorgung schwach – für Ernstes nach San José. Dengue-Risiko höher als im Hochland.",
        "Auswandern – Pro / Contra": "PRO: einzigartige Kultur, entspannter Lebensstil, Strände & Regenwald, relativ günstiges Land. CONTRA: Sicherheit, Feuchtigkeit/Schimmel, unsichere Grundstückstitel, schwache Versorgung, Straße nach San José unzuverlässig.",
      },
      tipps: ["Puerto Viejo de Talamanca", "Cahuita", "Manzanillo", "Tortuguero", "Guápiles"],
    },

    "Huetar Norte": {
      name: "Región Huetar Norte (Nördliche Tiefebene)",
      farbe: "#c0ca33",
      kurz: "Agrarland mit Vulkan Arenal, heißen Quellen und Flüssen – grün, regenreich, günstig.",
      einwohner: "ca. 420.000",
      flaeche: "ca. 9.800 km²",
      bewertung: { sicherheit: 4, infrastruktur: 3, gesundheit: 3, preis: 5, klima: 3, expat: 2, natur: 4 },
      baulandSpanne: [1, 120],
      abschnitte: {
        "Klima": "Feucht-tropisch, karibisch beeinflusst: 2.500–4.500 mm Regen, keine echte Trockenzeit (Feb–Apr etwas trockener). 22–31 °C. La Fortuna/Arenal oft bewölkt, Ciudad Quesada (650 m) etwas kühler. Weiter nördlich (Los Chiles, Upala) heißer.",
        "Natur & Land": "Vulkan Arenal mit Thermalquellen, Arenal-Stausee (windig, Kitesurfen), Río Celeste (Tenorio), Caño Negro (Feuchtgebiet), Sarapiquí (Regenwald, Rafting). Fruchtbares Agrarland: Rinder, Milch, Ananas, Zuckerrohr, Maniok. Viel flaches bis welliges Land.",
        "Bevölkerung": "Bäuerlich geprägt, sehr hoher Anteil nicaraguanischer Einwanderer (in Grenzkantonen wie Los Chiles und Upala teils jede/r Vierte oder mehr). Expats vor allem um La Fortuna und am Arenal-See (auch viele Deutsche/Schweizer in Nuevo Arenal – gehört zu Guanacaste).",
        "Sicherheit": "Überwiegend ruhig und ländlich. Im Grenzgebiet zu Nicaragua Schmuggel und Menschenhandel. In La Fortuna kleinere Touristen-Diebstähle.",
        "Straßen & Erreichbarkeit": "Neue Ruta 35 (San José–San Carlos) verkürzt die Fahrt; Fortuna ~2,5–3 h vom Flughafen SJO. Hauptachsen asphaltiert, viele Nebenwege Schotter. Grenzübergang Los Chiles–San Carlos (Nicaragua) per Straße.",
        "Bauland & Immobilien": "Günstigste Region: Weide-/Ackerland oft 1–5 USD/m² (10.000–50.000 USD/ha). La Fortuna mit Vulkanblick 30–120 USD/m². Gut für Fincas, Selbstversorgung, Landwirtschaft.",
        "Gesundheit & Versorgung": "Hospital San Carlos (Ciudad Quesada) als Regionalspital, Hospital Los Chiles, Clínicas in Fortuna/Upala. Ciudad Quesada ist geschäftiges Versorgungszentrum.",
        "Auswandern – Pro / Contra": "PRO: günstiges, fruchtbares Land, Natur, Thermalquellen, ruhig. CONTRA: viel Regen, wenig Strand (Karibik/Pazifik 3–4 h), kleine Expat-Szene, Spanisch sehr wichtig.",
      },
      tipps: ["La Fortuna", "Ciudad Quesada", "Nuevo Arenal", "Puerto Viejo de Sarapiquí", "Upala"],
    },
  },

  // ---------------------------------------------------------------------------
  // Klimaregionen (angelehnt an die Einteilung des IMN). Regen in mm pro Monat
  // (Jan–Dez) für eine typische Station der Region – Richtwerte.
  // ---------------------------------------------------------------------------
  klimaregionen: {
    "Pacifico Norte": {
      name: "Pazifik Nord – tropisch wechselfeucht (Aw)",
      farbe: "#ffb74d",
      station: "Liberia",
      regen: [3, 4, 8, 25, 200, 230, 140, 190, 330, 300, 90, 15],
      temperatur: "27–30 °C im Mittel, Maxima bis 36–38 °C (März/April)",
      trockenzeit: "Dezember – April (sehr ausgeprägt, 5 Monate fast ohne Regen)",
      text: "Sonnigste und trockenste Region. Grüne Regenzeit, braune Trockenzeit. Wind von Dez–Feb. Wasser in der Trockenzeit knapp.",
    },
    "Pacifico Central": {
      name: "Pazifik Zentral – heiß, feucht nach Süden",
      farbe: "#4db6ac",
      station: "Quepos (Jacó deutlich trockener)",
      regen: [40, 30, 60, 170, 420, 430, 420, 460, 530, 610, 360, 130],
      temperatur: "26–28 °C im Mittel, 32–34 °C Maxima",
      trockenzeit: "Dezember – April",
      text: "Von Nord nach Süd zunehmend nasser. Sehr schwül in der Regenzeit, Starkregen am Nachmittag/Abend.",
    },
    "Pacifico Sur": {
      name: "Pazifik Süd – sehr regenreich",
      farbe: "#64b5f6",
      station: "Costa Ballena / Palmar",
      regen: [60, 50, 100, 220, 420, 400, 400, 450, 520, 600, 380, 150],
      temperatur: "26–27 °C an der Küste; San Isidro (700 m) ~23 °C",
      trockenzeit: "Januar – April (kurz, nicht ganz trocken)",
      text: "Regenreichste Pazifikregion, üppiger Regenwald. September–November sehr nass, teils Erdrutsche.",
    },
    "Zona Norte": {
      name: "Zona Norte – feucht-tropisch",
      farbe: "#aed581",
      station: "La Fortuna / Ciudad Quesada",
      regen: [230, 140, 100, 120, 280, 400, 450, 420, 330, 330, 380, 330],
      temperatur: "24–27 °C im Mittel",
      trockenzeit: "keine echte – Februar bis April etwas trockener",
      text: "Karibisch beeinflusst, ganzjährig grün und feucht. Kaum ausgeprägte Jahreszeiten.",
    },
    "Caribe": {
      name: "Karibik – immerfeucht (Af)",
      farbe: "#81c784",
      station: "Limón",
      regen: [300, 200, 190, 260, 290, 280, 420, 300, 150, 200, 400, 440],
      temperatur: "25–27 °C im Mittel, wenig Schwankung",
      trockenzeit: "keine – Sep/Okt und Feb/Mär am trockensten (umgekehrt zum Pazifik!)",
      text: "Regen das ganze Jahr. Ideal als Reiseziel, wenn auf der Pazifikseite Regenzeit ist (Sep/Okt).",
    },
    "Valle Central": {
      name: "Valle Central – tropisches Höhenklima",
      farbe: "#ba68c8",
      station: "San José (1.150 m)",
      regen: [10, 10, 15, 50, 230, 240, 170, 230, 300, 300, 130, 30],
      temperatur: "20–22 °C im Mittel, tagsüber 24–27 °C, nachts 15–17 °C",
      trockenzeit: "Dezember – April (windig)",
      text: "„Ewiger Frühling“. Pro 100 m Höhe ca. 0,6 °C kühler: Atenas (700 m) warm, Heredia-Berge (1.500 m) frisch.",
    },
  },

  // Erläuterungen zu den Höhenstufen (Layer aus Höhenmodell berechnet)
  hoehenstufen: [
    { farbe: "#c5e1a5", text: "Heiß (Ø 25–28 °C). Strände, Tiefland, Plantagen. Klimaanlage oft nötig, Mücken/Dengue." },
    { farbe: "#fff59d", text: "Warm (Ø 22–25 °C). z. B. Atenas, Orotina-Hügel, San Isidro (PZ), Ciudad Quesada. Für viele die angenehmste Zone." },
    { farbe: "#ffcc80", text: "Mild, „ewiger Frühling“ (Ø 17–22 °C). San José, Heredia, Cartago, Grecia, San Vito, Monteverde." },
    { farbe: "#bcaaa4", text: "Kühl (Ø 10–17 °C). Bergdörfer, Nebelwald, Milchwirtschaft. Heizung/Kamin nötig." },
    { farbe: "#eeeeee", text: "Kalt (Ø unter 10 °C). Páramo am Cerro de la Muerte und Chirripó – nicht besiedelt." },
  ],

  // ---------------------------------------------------------------------------
  // Orte: [lon, lat]. bauland = typische Spanne USD/m² für Bauland im/um den Ort.
  // fahrzeitSJO = typische Fahrzeit ab Flughafen Juan Santamaría (SJO).
  // ---------------------------------------------------------------------------
  orte: [
    // Región Central
    { name: "San José", pos: [-84.0907, 9.9281], region: "Central", hoehe: 1150, typ: "Stadt",
      text: "Hauptstadt, Verwaltung, Botschaften, Kultur. Zentrum laut und teils unsicher; Wohngegenden eher Rohrmoser, Sabana, Los Yoses, Curridabat.",
      bauland: "150–500", fahrzeitSJO: "0,5 h", expat: 3 },
    { name: "Escazú", pos: [-84.1400, 9.9190], region: "Central", hoehe: 1100, typ: "Expat-Hotspot",
      text: "Wohlhabender Vorort mit Malls, internationalen Schulen, Krankenhaus CIMA. Teuer, viel Verkehr, aber alles vorhanden. Höhere Lagen (San Antonio de Escazú) ländlich mit Blick.",
      bauland: "200–600", fahrzeitSJO: "0,5 h", expat: 5 },
    { name: "Santa Ana", pos: [-84.1825, 9.9325], region: "Central", hoehe: 900, typ: "Expat-Hotspot",
      text: "Etwas wärmer und trockener als Escazú, viele Condominios, gute Anbindung über Ruta 27.",
      bauland: "150–450", fahrzeitSJO: "0,4 h", expat: 5 },
    { name: "Ciudad Colón", pos: [-84.2440, 9.9140], region: "Central", hoehe: 800, typ: "Kleinstadt",
      text: "Ruhiger, ländlicher als Santa Ana, beliebt bei Familien und Expats, warmes Klima.",
      bauland: "60–200", fahrzeitSJO: "0,5 h", expat: 4 },
    { name: "Alajuela", pos: [-84.2116, 10.0163], region: "Central", hoehe: 950, typ: "Stadt",
      text: "Zweitgrößte Stadt, direkt am Flughafen SJO. Praktisch, aber wenig idyllisch.",
      bauland: "80–250", fahrzeitSJO: "0,2 h", expat: 3 },
    { name: "Heredia", pos: [-84.1165, 9.9986], region: "Central", hoehe: 1150, typ: "Stadt",
      text: "Universitätsstadt. Die Berge darüber (San Rafael, San Isidro, Barva, Santa Bárbara) sind kühl, grün und bei Expats beliebt.",
      bauland: "80–250", fahrzeitSJO: "0,4 h", expat: 4 },
    { name: "Cartago", pos: [-83.9194, 9.8644], region: "Central", hoehe: 1435, typ: "Stadt",
      text: "Alte Hauptstadt, Basílica de los Ángeles. Kühler und feuchter, sicherste Provinz des Landes, wenige Ausländer.",
      bauland: "60–180", fahrzeitSJO: "1 h", expat: 2 },
    { name: "Atenas", pos: [-84.3794, 9.9789], region: "Central", hoehe: 700, typ: "Expat-Hotspot",
      text: "Bekannt als „bestes Klima der Welt“ (warm, wenig Schwüle). Große Rentner-Community, ruhig, Marktplatz am Freitag. Viele Hanglagen mit Blick.",
      bauland: "30–120", fahrzeitSJO: "0,6 h", expat: 5 },
    { name: "Grecia", pos: [-84.3117, 10.0730], region: "Central", hoehe: 1000, typ: "Expat-Hotspot",
      text: "Gepflegte Kleinstadt, Zuckerrohr und Kaffee. Gute Versorgung, mild, wachsende Expat-Gemeinde.",
      bauland: "30–100", fahrzeitSJO: "0,7 h", expat: 4 },
    { name: "Sarchí", pos: [-84.3470, 10.0890], region: "Central", hoehe: 1000, typ: "Kleinstadt",
      text: "Kunsthandwerks-Ort (bemalte Ochsenkarren), ruhig, günstiger als Grecia.",
      bauland: "25–80", fahrzeitSJO: "0,8 h", expat: 3 },
    { name: "San Ramón", pos: [-84.4700, 10.0875], region: "Central", hoehe: 1060, typ: "Kleinstadt",
      text: "Lebendige Universitäts- und Marktstadt, Tor zum Arenal und zur Pazifikküste. Mild, günstiger, viele Expats in den Hügeln (z. B. Piedades).",
      bauland: "25–90", fahrzeitSJO: "0,8 h", expat: 4 },
    { name: "Orosi", pos: [-83.8550, 9.7960], region: "Central", hoehe: 1050, typ: "Dorf",
      text: "Malerisches Kaffeetal mit Kolonialkirche und Thermalbädern, ruhig, günstig. Eher feucht.",
      bauland: "20–70", fahrzeitSJO: "1,5 h", expat: 3 },
    { name: "Turrialba", pos: [-83.6840, 9.9050], region: "Central", hoehe: 650, typ: "Kleinstadt",
      text: "Wildwasser-Hauptstadt (Pacuare), Kaffee, Guayabo-Ruinen. Karibisch-feuchtes Klima, Asche vom Vulkan Turrialba möglich.",
      bauland: "15–60", fahrzeitSJO: "2 h", expat: 2 },
    { name: "Santa María de Dota", pos: [-83.9700, 9.6480], region: "Central", hoehe: 1550, typ: "Dorf",
      text: "Zona de Los Santos – Hochland-Kaffee, kühl, sehr ländlich und ruhig.",
      bauland: "10–50", fahrzeitSJO: "1,8 h", expat: 1 },
    { name: "San Gerardo de Dota", pos: [-83.8070, 9.5500], region: "Central", hoehe: 2200, typ: "Natur",
      text: "Quetzal-Tal im Nebelwald, Forellen. Kalt nachts. Für Reise toll, zum Wohnen sehr abgelegen.",
      bauland: "—", fahrzeitSJO: "2,5 h", expat: 1 },

    // Chorotega
    { name: "Liberia", pos: [-85.4370, 10.6350], region: "Chorotega", hoehe: 145, typ: "Stadt",
      text: "Hauptstadt Guanacastes, internationaler Flughafen LIR, alle Versorgungen, heiß. Ausgangspunkt für Rincón de la Vieja.",
      bauland: "20–80", fahrzeitSJO: "3,3 h", expat: 2 },
    { name: "Playas del Coco", pos: [-85.7010, 10.5530], region: "Chorotega", hoehe: 10, typ: "Strand",
      text: "Lebhafter Strandort 30 min vom Flughafen LIR, Tauchen, viele Nordamerikaner, Nachtleben.",
      bauland: "60–250", fahrzeitSJO: "3,8 h", expat: 5 },
    { name: "Playa Flamingo / Potrero", pos: [-85.7900, 10.4300], region: "Chorotega", hoehe: 10, typ: "Strand",
      text: "Gehobene Strandorte, Marina, Ferienhäuser. Teuer, ruhig außerhalb der Saison.",
      bauland: "100–400", fahrzeitSJO: "4,3 h", expat: 5 },
    { name: "Tamarindo", pos: [-85.8370, 10.2990], region: "Chorotega", hoehe: 5, typ: "Strand",
      text: "Surf- und Touristenzentrum, sehr international, teuer, viel Bautätigkeit. Drogen-/Diebstahlproblematik zunehmend.",
      bauland: "120–450", fahrzeitSJO: "4,5 h", expat: 5 },
    { name: "Santa Cruz", pos: [-85.5850, 10.2600], region: "Chorotega", hoehe: 50, typ: "Kleinstadt",
      text: "Folklore-Hauptstadt Guanacastes, günstige Versorgungsstadt im Hinterland der Strände.",
      bauland: "10–40", fahrzeitSJO: "4 h", expat: 2 },
    { name: "Nicoya", pos: [-85.4520, 10.1480], region: "Chorotega", hoehe: 120, typ: "Kleinstadt",
      text: "Herz der „Blue Zone“. Krankenhaus La Anexión, Behörden, Märkte. Authentisch, heiß.",
      bauland: "10–40", fahrzeitSJO: "3,5 h", expat: 2 },
    { name: "Nosara", pos: [-85.6530, 9.9790], region: "Chorotega", hoehe: 20, typ: "Expat-Hotspot",
      text: "Yoga- und Surf-Paradies (Playa Guiones), strenge Bauregeln, viel Natur, sehr teuer. Zufahrt teils Schotter, in der Regenzeit schwierig.",
      bauland: "150–500", fahrzeitSJO: "5 h", expat: 5 },
    { name: "Sámara", pos: [-85.5300, 9.8820], region: "Chorotega", hoehe: 5, typ: "Strand",
      text: "Entspannter Familienstrand mit geschützter Bucht, asphaltierte Zufahrt, gemischte Community (viele Europäer).",
      bauland: "60–250", fahrzeitSJO: "4,3 h", expat: 4 },
    { name: "Nuevo Arenal", pos: [-84.9000, 10.5400], region: "Chorotega", hoehe: 550, typ: "Expat-Hotspot",
      text: "Am Arenal-See: grün, windig, mild. Auffallend viele deutschsprachige Auswanderer (Bäckerei, Hotels).",
      bauland: "15–70", fahrzeitSJO: "3,5 h", expat: 4 },
    { name: "La Cruz", pos: [-85.6350, 11.0700], region: "Chorotega", hoehe: 250, typ: "Kleinstadt",
      text: "Nahe Grenze zu Nicaragua, Blick auf Bahía Salinas (Kitesurfen). Abgelegen, günstig, sehr windig.",
      bauland: "10–60", fahrzeitSJO: "4,3 h", expat: 2 },

    // Pacífico Central
    { name: "Puntarenas", pos: [-84.8330, 9.9760], region: "Pacifico Central", hoehe: 5, typ: "Stadt",
      text: "Hafenstadt auf schmaler Landzunge, Fähren nach Nicoya. Heiß, Kriminalität erhöht – eher Durchreise.",
      bauland: "30–100", fahrzeitSJO: "1,3 h", expat: 1 },
    { name: "Monteverde / Santa Elena", pos: [-84.8260, 10.3150], region: "Pacifico Central", hoehe: 1400, typ: "Natur",
      text: "Nebelwald, Quäker-Siedlung, Hängebrücken. Kühl, windig, neblig. Kleine internationale Gemeinschaft, Zufahrt kurvig.",
      bauland: "30–120", fahrzeitSJO: "3 h", expat: 3 },
    { name: "Jacó", pos: [-84.6290, 9.6150], region: "Pacifico Central", hoehe: 5, typ: "Strand",
      text: "Nächster großer Strandort zu San José. Hochhäuser, Party, Surf – Kriminalität zuletzt deutlich gestiegen. Herradura/Los Sueños nebenan gehoben.",
      bauland: "80–300", fahrzeitSJO: "1,5 h", expat: 4 },
    { name: "Quepos / Manuel Antonio", pos: [-84.1610, 9.4310], region: "Pacifico Central", hoehe: 10, typ: "Strand",
      text: "Nationalpark Manuel Antonio, Hügel mit Meerblick, Marina. Teuer, sehr touristisch, feucht.",
      bauland: "80–300", fahrzeitSJO: "2,8 h", expat: 4 },
    { name: "Santa Teresa / Mal País", pos: [-85.1600, 9.6450], region: "Pacifico Central", hoehe: 10, typ: "Expat-Hotspot",
      text: "Trendiger Surf-Ort an der Nicoya-Spitze, sehr international, Preise stark gestiegen. Staubige Straße, Fähre oder lange Fahrt.",
      bauland: "100–400", fahrzeitSJO: "4,5–5 h (mit Fähre)", expat: 5 },
    { name: "Montezuma", pos: [-85.0700, 9.6550], region: "Pacifico Central", hoehe: 10, typ: "Strand",
      text: "Hippie-Dorf mit Wasserfällen, kleiner als Santa Teresa, ruhiger.",
      bauland: "60–200", fahrzeitSJO: "4,5 h (mit Fähre)", expat: 4 },

    // Brunca
    { name: "Dominical", pos: [-83.8610, 9.2530], region: "Brunca", hoehe: 5, typ: "Strand",
      text: "Surfdorf am Beginn der Costa Ballena, Hügel (Escaleras) mit Meerblick, Regenwald.",
      bauland: "40–150", fahrzeitSJO: "3,5 h", expat: 4 },
    { name: "Uvita", pos: [-83.7350, 9.1610], region: "Brunca", hoehe: 10, typ: "Expat-Hotspot",
      text: "Walflosse im Nationalpark Marino Ballena. Wachsende Versorgung (Supermärkte, Ärzte), große internationale Gemeinschaft in den Hügeln.",
      bauland: "40–150", fahrzeitSJO: "3,5–4 h", expat: 5 },
    { name: "Ojochal", pos: [-83.6650, 9.0800], region: "Brunca", hoehe: 20, typ: "Expat-Hotspot",
      text: "Kleines Dorf mit überraschend guter Gastronomie (viele Kanadier/Franzosen). Ruhig, grün, feucht.",
      bauland: "30–120", fahrzeitSJO: "4 h", expat: 5 },
    { name: "San Isidro de El General", pos: [-83.7030, 9.3720], region: "Brunca", hoehe: 700, typ: "Stadt",
      text: "Versorgungszentrum des Südens (Pérez Zeledón): Krankenhaus, Baumärkte, Universitäten. Angenehm warm, 45 min zur Küste. Hügel ringsum günstig.",
      bauland: "10–50", fahrzeitSJO: "3 h", expat: 3 },
    { name: "San Vito", pos: [-82.9690, 8.8200], region: "Brunca", hoehe: 980, typ: "Kleinstadt",
      text: "Von Italienern gegründet, kühles Hochlandklima, Wilson-Botanischer Garten. Sehr abgelegen, günstig.",
      bauland: "8–40", fahrzeitSJO: "5,5 h", expat: 2 },
    { name: "Puerto Jiménez", pos: [-83.3000, 8.5350], region: "Brunca", hoehe: 5, typ: "Natur",
      text: "Tor zum Corcovado (Osa). Ursprünglich, sehr feucht, abgelegen. Inlandsflüge.",
      bauland: "15–80", fahrzeitSJO: "6–7 h", expat: 3 },
    { name: "Drake Bay", pos: [-83.6500, 8.6950], region: "Brunca", hoehe: 5, typ: "Natur",
      text: "Abgeschiedene Bucht am Corcovado, Zugang per Boot ab Sierpe oder Kleinflugzeug.",
      bauland: "—", fahrzeitSJO: "5 h + Boot", expat: 2 },
    { name: "Golfito", pos: [-83.1610, 8.6400], region: "Brunca", hoehe: 5, typ: "Kleinstadt",
      text: "Ehemalige Bananenhafenstadt am Golfo Dulce, Duty-Free-Zone, Sportfischen. Abgelegen.",
      bauland: "10–60", fahrzeitSJO: "5,5–6 h", expat: 2 },

    // Huetar Caribe
    { name: "Limón", pos: [-83.0300, 9.9900], region: "Huetar Caribe", hoehe: 5, typ: "Stadt",
      text: "Hafenstadt mit karibischer Kultur (Karneval im Oktober). Höchste Kriminalität des Landes – nur Durchreise.",
      bauland: "20–60", fahrzeitSJO: "3 h", expat: 1 },
    { name: "Cahuita", pos: [-82.8390, 9.7370], region: "Huetar Caribe", hoehe: 5, typ: "Strand",
      text: "Kleines karibisches Dorf am Nationalpark (Korallenriff, Faultiere). Sehr entspannt.",
      bauland: "30–100", fahrzeitSJO: "4 h", expat: 3 },
    { name: "Puerto Viejo de Talamanca", pos: [-82.7550, 9.6560], region: "Huetar Caribe", hoehe: 5, typ: "Expat-Hotspot",
      text: "Bunter Surf- und Reggae-Ort, viele Europäer. Cocles, Punta Uva, Manzanillo traumhaft. Diebstahl/Drogen beachten, viele Grundstücke ohne vollen Titel.",
      bauland: "50–150", fahrzeitSJO: "4,3 h", expat: 4 },
    { name: "Manzanillo", pos: [-82.6550, 9.6330], region: "Huetar Caribe", hoehe: 5, typ: "Natur",
      text: "Ende der Straße, Wildschutzgebiet Gandoca-Manzanillo. Bauen dort kaum möglich.",
      bauland: "—", fahrzeitSJO: "4,6 h", expat: 2 },
    { name: "Tortuguero", pos: [-83.5170, 10.5420], region: "Huetar Caribe", hoehe: 5, typ: "Natur",
      text: "Kanäle und Schildkrötenstrand, nur per Boot (ab La Pavona) oder Flugzeug. Reiseziel, kein Wohnort.",
      bauland: "—", fahrzeitSJO: "3 h + 1 h Boot", expat: 1 },
    { name: "Guápiles", pos: [-83.7840, 10.2150], region: "Huetar Caribe", hoehe: 260, typ: "Stadt",
      text: "Versorgungsstadt der karibischen Ebene, Krankenhaus. Bananen- und Ananasregion.",
      bauland: "15–50", fahrzeitSJO: "1,5 h", expat: 1 },

    // Huetar Norte
    { name: "La Fortuna", pos: [-84.6430, 10.4700], region: "Huetar Norte", hoehe: 250, typ: "Natur",
      text: "Am Fuß des Vulkans Arenal, heiße Quellen, Wasserfall, Abenteuer-Tourismus. Lebendig, gute Versorgung, feucht.",
      bauland: "30–120", fahrzeitSJO: "2,8 h", expat: 3 },
    { name: "Ciudad Quesada", pos: [-84.4270, 10.3240], region: "Huetar Norte", hoehe: 650, typ: "Stadt",
      text: "Hauptort von San Carlos, Regionalkrankenhaus, Viehmärkte. Etwas kühler, sehr regenreich, kaum Ausländer.",
      bauland: "20–70", fahrzeitSJO: "2 h", expat: 1 },
    { name: "Puerto Viejo de Sarapiquí", pos: [-84.0170, 10.4520], region: "Huetar Norte", hoehe: 40, typ: "Natur",
      text: "Regenwald, Rafting, Biologische Station La Selva. Heiß, feucht, ländlich.",
      bauland: "5–30", fahrzeitSJO: "2 h", expat: 2 },
    { name: "Upala", pos: [-85.0160, 10.8980], region: "Huetar Norte", hoehe: 50, typ: "Kleinstadt",
      text: "Abgelegene Agrarstadt nahe Nicaragua, sehr günstiges Land, wenig Infrastruktur.",
      bauland: "2–15", fahrzeitSJO: "4 h", expat: 1 },
    { name: "Bijagua / Río Celeste", pos: [-85.0560, 10.7300], region: "Huetar Norte", hoehe: 450, typ: "Natur",
      text: "Am Vulkan Tenorio, türkisfarbener Río Celeste. Kleines Dorf, wachsender Öko-Tourismus.",
      bauland: "8–40", fahrzeitSJO: "3,5 h", expat: 2 },
  ],

  // ---------------------------------------------------------------------------
  // Projekte & Eco-Villages zum Besuchen (aus der eigenen Reise-Doku, Stand Nov. 2026).
  // genau: true = Ort in OpenStreetMap verzeichnet; sonst nur Gegend (radiusKm = Unschärfe).
  // Bewusst ohne private Angaben (Reisedaten, Finanzen) – die App ist öffentlich.
  // ---------------------------------------------------------------------------
  projekte: [
    { id: "finca-sinai", name: "Finca Sinai (Osa)", art: "Permakultur-Projekt", symbol: "🌱",
      pos: [-83.2623, 8.8748], genau: false, radiusKm: 3,
      ortText: "Dorf Sinaí bei Piedras Blancas, Osa – ca. 600 m",
      kurz: "Permakultur-Finca mit Vanille, Food Forest und Primärwald, betrieben von Irena und dem „Green Team“.",
      fakten: [
        ["Fläche", "ca. 25–26 ha, davon 15–17 ha Primärwald"],
        ["Anbau", "Vanille (2 Sorten, Ernte Okt–Dez), Permakultur, Food Forest, Tiere, Baumschule"],
        ["Rechtsform", "Gemeinnütziger Verein – Mitgliedschaft erwünscht"],
        ["Mitmachen", "Vereinsmitgliedschaft oder Work-Exchange (Technik-Hilfe gesucht)"],
        ["Partner", "Osa Conservation, Jardín Lankester, Bandera Azul"],
        ["Anfahrt", "Neuer, ganzjährig befahrbarer Weg; 4WD empfohlen"],
      ],
      links: [
        ["YouTube: Finca LaSilvaVida", "https://www.youtube.com/@FincaLaSilvaVida"],
        ["Airbnb: Cabaña Araña", "https://www.airbnb.de/rooms/918122533765131277"],
        ["Osa Conservation", "https://osaconservation.org"],
      ] },
    { id: "sunshine-farm", name: "Sunshine Farm (Nicoya)", art: "Schweizer Community & Grundstücke", symbol: "🌞",
      pos: [-85.40, 9.98], genau: false, radiusKm: 15,
      ortText: "Nicoya-Berge, Pazifikseite, ca. 500 m, Blue Zone – rund 1 h bis Sámara. Genaue Lage nicht öffentlich.",
      kurz: "Schweizer Familie Schorer (seit 2021) mit Pferdehof und wachsender Nachbarschaft; verkauft Grundstücke.",
      fakten: [
        ["Vorhanden", "Reitplatz, Gewächshaus, Pferdestall mit Round Pen, kleine Schule, Schweizer Nachbarn"],
        ["Geplant", "Community-Zone mit Schwimmteich, Feuerstelle, Gemeinschaftsküche und Fitnessstudio"],
        ["Grundstücke", "Mehrere Plots (ca. 5.000 m² bis 3 ha), teils mit Dorfwasser, einer mit eigener Quelle"],
        ["Vor Kauf prüfen", "Wasser (ASADA bzw. Konzession), Folio je Parzelle, öffentlicher Zugang, Baugrenzen im Trockenwald"],
      ],
      links: [["YouTube: Sunshine Adventure Vlog", "https://www.youtube.com/@sunshineadventurevlog"]] },
    { id: "alegria", name: "Alegría Village", art: "Eco-Village (Premium)", symbol: "🏡",
      pos: [-84.5007, 9.9684], genau: true, ortText: "San Mateo, Alajuela",
      kurz: "Regeneratives Dorf, gegründet 2018 von Stephen Brooks. Grundstücke ab ca. 290.000 USD. Tagestour ab Atenas gut machbar.",
      links: [["Ecovillage Tours", "https://ecovillagetours.com/costa-rica"]] },
    { id: "la-ecovilla", name: "La Ecovilla", art: "Eco-Village (Premium)", symbol: "🏡",
      pos: [-84.4960, 9.9620], genau: true, ortText: "San Mateo, Alajuela",
      kurz: "Gegründet von Marcelo Valansi, Häuser um 1,1 Mio. USD. Liegt direkt neben Alegría Village.",
      links: [["laecovilla.com", "https://www.laecovilla.com"]] },
    { id: "punta-mona", name: "Punta Mona", art: "Permakultur-Zentrum", symbol: "🌱",
      pos: [-82.6200, 9.6238], genau: true, ortText: "Karibik bei Manzanillo – nur per Boot oder zu Fuß",
      kurz: "Permakultur-Zentrum (seit 1995, Stephen Brooks). Kurse, z. B. Permaculture Design Course ab ca. 1.295 USD.",
      links: [["puntamona.org", "https://puntamona.org"]] },
    { id: "pachamama", name: "PachaMama", art: "Retreat (Breathwork)", symbol: "🧘",
      pos: [-85.7393, 10.0353], genau: false, radiusKm: 4, ortText: "Bei San Juanillo, nördlich von Nosara",
      kurz: "Spirituelle Gemeinschaft und Retreat-Zentrum. Termine über die Website.",
      links: [["pachamama.com", "https://www.pachamama.com/events"]] },
    { id: "holos", name: "Holos", art: "Retreat-Zentrum", symbol: "🧘",
      pos: [-83.7900, 9.2650], genau: false, radiusKm: 4, ortText: "Diamante-Tal bei Dominical",
      kurz: "Retreat-Zentrum im Diamante-Tal, nahe Uvita/Dominical.", links: [] },
    { id: "st-michaels", name: "St. Michael's", art: "Eco-Village (Low-Budget)", symbol: "🏡",
      pos: [-84.4790, 9.5304], genau: false, radiusKm: 5, ortText: "Esterillos / Parrita",
      kurz: "Homesteads ab ca. 90.000 USD, mit Ratenfinanzierung durch den Verkäufer (Anwalt einschalten!).",
      links: [["stmichaelscr.com", "https://stmichaelscr.com"]] },
    { id: "pura-vida-sunsets", name: "Pura Vida Sunsets", art: "Eco-Village (Low-Budget)", symbol: "🏡",
      pos: [-85.0682, 9.6551], genau: false, radiusKm: 5, ortText: "Montezuma",
      kurz: "13 günstige Grundstücke mit Permakultur.", links: [] },
    { id: "rancho-delicioso", name: "Rancho Delicioso", art: "Yoga-/Kunst-Community", symbol: "🧘",
      pos: [-85.0900, 9.5981], genau: false, radiusKm: 3, ortText: "Cabuya, Südspitze Nicoya",
      kurz: "Yoga- und Kunst-Community, Einstieg über Work-Exchange.", links: [] },
  ],

  // Infrastruktur-Punkte (Lage ungefähr)
  infrastruktur: [
    { name: "Flughafen Juan Santamaría (SJO)", pos: [-84.2088, 9.9939], art: "flughafen", text: "Wichtigster internationaler Flughafen, Direktflüge nach Europa (u. a. Frankfurt, Madrid, Amsterdam, London, Paris, Zürich – je nach Saison)." },
    { name: "Flughafen Liberia (LIR)", pos: [-85.5443, 10.5933], art: "flughafen", text: "Internationaler Flughafen Guanacaste, v. a. Nordamerika, saisonal Europa." },
    { name: "Flughafen Tobías Bolaños (SYQ, Pavas)", pos: [-84.1398, 9.9572], art: "flughafen", text: "Inlandsflüge (Charter)." },
    { name: "Flugplatz Quepos", pos: [-84.1298, 9.4431], art: "flugplatz", text: "Inlandsflüge Sansa / Green Airways." },
    { name: "Flugplatz Puerto Jiménez", pos: [-83.3000, 8.5330], art: "flugplatz", text: "Inlandsflüge nach Osa." },
    { name: "Flugplatz Drake Bay", pos: [-83.6410, 8.7150], art: "flugplatz", text: "Inlandsflüge." },
    { name: "Flugplatz Golfito", pos: [-83.1822, 8.6540], art: "flugplatz", text: "Inlandsflüge." },
    { name: "Flugplatz Tortuguero", pos: [-83.5150, 10.5690], art: "flugplatz", text: "Inlandsflüge." },
    { name: "Flugplatz Tamarindo", pos: [-85.8150, 10.3130], art: "flugplatz", text: "Inlandsflüge." },
    { name: "Flugplatz Nosara", pos: [-85.6530, 9.9760], art: "flugplatz", text: "Inlandsflüge." },
    { name: "Flugplatz Limón", pos: [-83.0220, 9.9580], art: "flugplatz", text: "Inlandsflüge (selten)." },

    { name: "Grenze Peñas Blancas (Nicaragua)", pos: [-85.6130, 11.2140], art: "grenze", text: "Hauptgrenzübergang nach Nicaragua (Interamericana). Lange Wartezeiten möglich. Für „Visa-Runs“ genutzt." },
    { name: "Grenze Las Tablillas (Nicaragua)", pos: [-84.6900, 11.0600], art: "grenze", text: "Grenzübergang bei Los Chiles Richtung San Carlos (Nicaragua)." },
    { name: "Grenze Paso Canoas (Panama)", pos: [-82.8350, 8.5350], art: "grenze", text: "Hauptgrenzübergang nach Panama (Interamericana). Duty-free-Einkauf." },
    { name: "Grenze Sixaola (Panama)", pos: [-82.6200, 9.5200], art: "grenze", text: "Karibik-Grenzübergang nach Bocas del Toro (Panama)." },
    { name: "Grenze Río Sereno (Panama)", pos: [-82.8600, 8.8300], art: "grenze", text: "Kleiner Bergübergang bei San Vito." },

    { name: "Hospital CIMA Escazú (privat)", pos: [-84.1560, 9.9450], art: "krankenhaus", text: "Großes Privatkrankenhaus, international akkreditiert." },
    { name: "Clínica Bíblica (privat)", pos: [-84.0790, 9.9290], art: "krankenhaus", text: "Privatkrankenhaus im Zentrum von San José." },
    { name: "Hospital Metropolitano (privat)", pos: [-84.0850, 9.9340], art: "krankenhaus", text: "Privatkrankenhaus San José (weitere Standorte, z. B. Lindora)." },
    { name: "Hospital México (CCSS)", pos: [-84.1130, 9.9530], art: "krankenhaus", text: "Großes öffentliches Spital, Spezialisten." },
    { name: "Hospital Max Peralta (CCSS)", pos: [-83.9180, 9.8620], art: "krankenhaus", text: "Öffentliches Spital Cartago." },
    { name: "Hospital San Rafael (CCSS)", pos: [-84.2150, 10.0130], art: "krankenhaus", text: "Öffentliches Spital Alajuela." },
    { name: "Hospital Enrique Baltodano (CCSS)", pos: [-85.4400, 10.6280], art: "krankenhaus", text: "Regionalspital Liberia." },
    { name: "CIMA Liberia (privat)", pos: [-85.4600, 10.6150], art: "krankenhaus", text: "Privatkrankenhaus Guanacaste." },
    { name: "Hospital La Anexión (CCSS)", pos: [-85.4500, 10.1450], art: "krankenhaus", text: "Spital Nicoya." },
    { name: "Hospital Monseñor Sanabria (CCSS)", pos: [-84.7800, 9.9820], art: "krankenhaus", text: "Regionalspital Puntarenas." },
    { name: "Hospital Max Terán Valls (CCSS)", pos: [-84.1350, 9.4450], art: "krankenhaus", text: "Spital Quepos." },
    { name: "Hospital Escalante Pradilla (CCSS)", pos: [-83.7050, 9.3650], art: "krankenhaus", text: "Regionalspital San Isidro de El General." },
    { name: "Hospital Tomás Casas (CCSS)", pos: [-83.5250, 8.9600], art: "krankenhaus", text: "Spital Ciudad Cortés (Osa)." },
    { name: "Hospital de Golfito (CCSS)", pos: [-83.1700, 8.6300], art: "krankenhaus", text: "Spital Golfito." },
    { name: "Hospital Tony Facio (CCSS)", pos: [-83.0250, 9.9950], art: "krankenhaus", text: "Regionalspital Limón." },
    { name: "Hospital de Guápiles (CCSS)", pos: [-83.7800, 10.2100], art: "krankenhaus", text: "Spital Guápiles." },
    { name: "Hospital San Carlos (CCSS)", pos: [-84.4300, 10.3200], art: "krankenhaus", text: "Regionalspital Ciudad Quesada." },
  ],

  // ---------------------------------------------------------------------------
  // Allgemeines Wissen – im Menü „Wissen“
  // ---------------------------------------------------------------------------
  wissen: [
    {
      titel: "Aufenthalt & Residenz",
      text: `
<p><b>Als Tourist:</b> EU-Bürger und Schweizer brauchen kein Visum. Die erlaubte Aufenthaltsdauer wird bei der Einreise festgelegt (seit 2023 bis zu 180 Tage möglich, nicht garantiert). Rück- oder Weiterreiseticket wird verlangt. Reisepass mind. 1 Tag über Aufenthalt gültig.</p>
<p><b>Residenz-Kategorien (temporär, nach 3 Jahren unbefristet möglich):</b></p>
<ul>
<li><b>Pensionado (Rentner):</b> lebenslange Rente von mind. <b>1.000 USD/Monat</b>.</li>
<li><b>Rentista:</b> mind. <b>2.500 USD/Monat</b> garantiertes Einkommen für 2 Jahre oder Bankeinlage von 60.000 USD.</li>
<li><b>Inversionista:</b> Investition von mind. <b>150.000 USD</b> (z. B. Immobilie, Unternehmen).</li>
<li><b>Digitale Nomaden (Ley 10008):</b> mind. <b>3.000 USD/Monat</b> (4.000 mit Familie) aus dem Ausland, 1 Jahr + Verlängerung, Auslandseinkommen steuerfrei in CR.</li>
<li>Familienangehörige werden in der Regel mit eingeschlossen.</li>
</ul>
<p><b>Unterlagen</b> (meist mit Apostille + beglaubigter Übersetzung): Geburtsurkunde, Heiratsurkunde, Führungszeugnis, Einkommensnachweise. Antrag bei der Migrationsbehörde <b>DGME</b>. Bearbeitung oft 6–18 Monate – ein lokaler Anwalt spart viel Ärger.</p>
<p>Residenten müssen sich bei der <b>CCSS (Caja)</b> versichern.</p>`,
    },
    {
      titel: "Grundstück kaufen & bauen",
      text: `
<ul>
<li><b>Ausländer dürfen</b> eingetragenes Eigentum (<i>propiedad inscrita / titulada</i>) uneingeschränkt kaufen – auch ohne Residenz. Viele kaufen über eine eigene S.A. oder S.R.L. (Gesellschaft).</li>
<li><b>Zona Marítimo Terrestre (ZMT):</b> die ersten 50 m ab Hochwasserlinie sind öffentlich, die nächsten 150 m nur <b>Konzessionsland</b> (Pacht von der Gemeinde). Ausländer mit weniger als 5 Jahren Residenz dürfen dort nur Minderheitsbeteiligungen halten.</li>
<li><b>Prüfen vor Kauf:</b> Registro Nacional (Folio Real, Belastungen, Hypotheken), <i>plano catastrado</i> (Vermessung), <i>uso de suelo</i> (Bebauungsplan der Municipalidad), Zufahrt (öffentliche Straße oder eingetragene <i>servidumbre</i>), Schutzgebiete/Waldflächen (Bäume fällen ist streng geregelt), Flussabstände (10–50 m).</li>
<li><b>Wasser!</b> „Carta de disponibilidad de agua“ von AyA oder der lokalen ASADA einholen – ohne Wasserzusage gibt es keine Baugenehmigung. In Guanacaste ein Kernproblem.</li>
<li><b>Kaufnebenkosten:</b> ca. 3,5–4,5 % (Grunderwerbsteuer 1,5 %, Registergebühren, Notar). Grundsteuer ca. 0,25 % pro Jahr vom deklarierten Wert. Für hochwertige Häuser zusätzlich „impuesto solidario“ (Luxussteuer).</li>
<li><b>Baukosten:</b> einfach ca. 700–1.000 USD/m², Standard 1.000–1.500 USD/m², gehoben 1.500–2.500+ USD/m². Planung durch beim <b>CFIA</b> registrierte Architekten/Ingenieure (erdbebensicher!), Genehmigung über die Gemeinde (APC-Portal).</li>
<li>Kein Makler-Monopol, keine Pflicht-Lizenz → Makler-Angaben immer selbst prüfen; <b>eigenen</b> Anwalt beauftragen, Kaufpreis über Treuhand (Escrow).</li>
<li>Tipp: erst 6–12 Monate in der Wunschregion <b>mieten</b> (Regenzeit erleben!), dann kaufen.</li>
</ul>`,
    },
    {
      titel: "Sicherheit",
      text: `
<p>Costa Rica ist politisch sehr stabil (keine Armee seit 1948, lange Demokratie). Die <b>Gewaltkriminalität ist aber seit 2022 stark gestiegen</b>: ca. 880–900 Morde/Jahr, ca. 16–17 pro 100.000 Einwohner (Deutschland ~0,9). Der allergrößte Teil betrifft Konflikte zwischen Drogenbanden in bestimmten Vierteln.</p>
<p><b>Grob nach Provinz</b> (Mordrate): Limón am höchsten (ein Mehrfaches des Schnitts), dann Puntarenas und San José; Guanacaste und Alajuela mittel; Heredia und vor allem Cartago am niedrigsten.</p>
<p><b>Was Ausländer realistisch trifft:</b> Einbruch in Häuser (besonders leerstehende Ferienhäuser), Autoaufbrüche an Stränden und Aussichtspunkten, Taschendiebstahl in Bussen/San José, Betrug bei Immobilien.</p>
<ul>
<li>Nie etwas sichtbar im Auto lassen, auch nicht im Kofferraum am Strand.</li>
<li>Nachts nicht über Land fahren (Dunkelheit ab ca. 18 Uhr, Schlaglöcher, Fußgänger, Tiere).</li>
<li>Haus: Gitter, Alarm, Hund, Nachbarschafts-WhatsApp-Gruppe, evtl. Condominio mit Wachdienst.</li>
<li>Aktuelle Zahlen: OIJ (Organismo de Investigación Judicial) veröffentlicht eine Kriminalitätsstatistik nach Kanton.</li>
</ul>`,
    },
    {
      titel: "Straßen & Autofahren",
      text: `
<ul>
<li><b>Waze</b> ist in CR das Navi Nr. 1 (Staus, Sperrungen, Polizei). Für Offline: Organic Maps oder Google-Offline-Karten zusätzlich laden.</li>
<li>Adressen funktionieren über Beschreibungen („200 m norte de la iglesia“) – Koordinaten/Pins teilen.</li>
<li>Hauptachsen asphaltiert, aber Schlaglöcher, enge Brücken („Ceda el paso“), Erdrutsche in der Regenzeit. Für Nicoya-Strände, Osa, Bergland und Meerblick-Grundstücke: <b>4x4</b> mit Bodenfreiheit.</li>
<li>Faustregel Durchschnitt: <b>40–50 km/h</b>. 100 km Luftlinie ≈ 2,5–3,5 h Fahrt.</li>
<li>Ausländischer Führerschein gilt während des Touristenstatus; als Resident nach Ablauf auf CR-Führerschein umschreiben.</li>
<li>Jährliche Kfz-Steuer/Haftpflicht „Marchamo“ (Dezember), technische Prüfung „RITEVE“. Autos sind wegen hoher Importsteuern teuer, Gebrauchtwagen halten ihren Wert.</li>
<li>Mautstraßen: Ruta 27 (San José–Caldera), Ruta 1 und 32 teils mit Maut. Bezahlung bar (Colones/USD) oder Quick Pass.</li>
</ul>`,
    },
    {
      titel: "Klima & Reisezeit",
      text: `
<ul>
<li><b>Pazifikseite & Valle Central:</b> Trockenzeit („verano“) Dezember–April, Regenzeit („invierno“) Mai–November, kurze Pause im Juli („veranillo de San Juan“). September/Oktober am nassesten.</li>
<li><b>Karibik & Zona Norte:</b> ganzjährig feucht, aber <b>September/Oktober</b> und Februar/März meist trockener – ideal, wenn es am Pazifik regnet.</li>
<li><b>Höhe bestimmt Temperatur:</b> ca. –0,6 °C pro 100 m. Meer 27 °C, 1.000 m ~22 °C, 2.000 m ~16 °C, 3.000 m ~10 °C.</li>
<li>Sonnenaufgang/-untergang ganzjährig ~5:30 / ~17:45 Uhr.</li>
<li>Für eine Auswanderungs-Entscheidung <b>unbedingt beide Jahreszeiten</b> erleben – die Regenzeit verändert Straßen, Feuchtigkeit (Schimmel!) und Lebensgefühl stark.</li>
</ul>`,
    },
    {
      titel: "Lebenshaltung & Geld",
      text: `
<ul>
<li>Währung: Colón (CRC), US-Dollar weit verbreitet. Kurs ca. 500–520 CRC pro USD (2025).</li>
<li>Richtwert Paar mit Mietwohnung/-haus: <b>2.000–3.500 USD/Monat</b> (Valle Central/Süden günstiger, Guanacaste-Strände/Santa Teresa teurer).</li>
<li>Miete: einfaches Haus 600–1.200 USD, gut ausgestattet mit Pool/Blick 1.500–3.500 USD.</li>
<li>Teuer: importierte Lebensmittel, Elektronik, Autos, Strom bei Klimaanlage. Günstig: lokales Obst/Gemüse (Feria), Busse, öffentliche Gesundheitsversorgung.</li>
<li>Konto eröffnen ist bürokratisch (Herkunftsnachweise). Wichtige Banken: BCR, Banco Nacional, BAC. SINPE Móvil für Zahlungen per Handy.</li>
<li>Steuern: CR besteuert grundsätzlich nur Einkommen aus Quellen in Costa Rica (Territorialprinzip). Doppelbesteuerung/Wohnsitz im Heimatland mit Steuerberater klären.</li>
</ul>`,
    },
    {
      titel: "Gesundheit",
      text: `
<ul>
<li><b>CCSS (Caja):</b> staatliches System, Pflicht für Residenten, Beitrag einkommensabhängig (ca. 7–11 % des angegebenen Einkommens). Gut bei Ernstem, aber lange Wartezeiten für planbare Eingriffe.</li>
<li><b>Privat:</b> CIMA, Clínica Bíblica, Hospital Metropolitano, La Católica – hohe Qualität, deutlich günstiger als in Europa/USA. Viele Ärzte sprechen Englisch.</li>
<li>Internationale Krankenversicherung oder lokale INS-Versicherung zusätzlich sinnvoll.</li>
<li>Dengue (Tiefland, Regenzeit) – Mückenschutz. Leitungswasser in den meisten Städten trinkbar.</li>
<li>Apotheken („farmacias“) überall, viele Medikamente rezeptfrei.</li>
</ul>`,
    },
    {
      titel: "Erkundungsreise – Routenvorschlag (3–4 Wochen)",
      text: `
<ol>
<li><b>Valle Central (4–5 Tage):</b> Atenas, Grecia, San Ramón, Heredia-Berge, Orosi – Klima & Versorgung vergleichen.</li>
<li><b>Arenal / La Fortuna (2–3 Tage):</b> Zona Norte, Nuevo Arenal (deutschsprachige Community).</li>
<li><b>Guanacaste (4–5 Tage):</b> Liberia, Playas del Coco, Tamarindo, Nosara, Sámara.</li>
<li><b>Nicoya-Spitze (optional, 2 Tage):</b> Santa Teresa/Montezuma, Fähre Paquera–Puntarenas.</li>
<li><b>Pacífico Central (2–3 Tage):</b> Jacó/Herradura, Manuel Antonio.</li>
<li><b>Costa Ballena (4–5 Tage):</b> Dominical, Uvita, Ojochal – Hügelgrundstücke anschauen.</li>
<li><b>Pérez Zeledón (2 Tage):</b> San Isidro, dann über den Cerro de la Muerte zurück.</li>
<li><b>Karibik (3–4 Tage, optional):</b> Cahuita, Puerto Viejo, Punta Uva.</li>
</ol>
<p>Tipps: In jedem Ort Supermarkt, Krankenhaus/Clínica, Baumarkt und Internet testen. Mit Expats UND Ticos reden, lokale Facebook-Gruppen vorher beitreten. In der Karte die Funktion <b>„Notiz“</b> nutzen, um Eindrücke mit Bewertung festzuhalten.</p>`,
    },
    {
      titel: "Notfall & wichtige Nummern",
      text: `
<ul>
<li><b>911</b> – Notruf (Polizei, Feuerwehr, Rettung)</li>
<li><b>1128</b> – Rotes Kreuz (Cruz Roja) direkt</li>
<li>OIJ (Kriminalpolizei) – Anzeigen erstatten</li>
<li>Deutsche Botschaft, Schweizer Botschaft und österreichisches Honorarkonsulat befinden sich in San José – aktuelle Adressen vor der Reise notieren.</li>
<li>Erdbeben: Ruhe bewahren, unter stabilen Tisch, nicht ins Freie rennen solange es wackelt.</li>
<li>Strände: Rip-Strömungen sind die häufigste Todesursache bei Touristen – nur an bewachten Stränden schwimmen, parallel zum Strand rausschwimmen.</li>
</ul>`,
    },
  ],
};
