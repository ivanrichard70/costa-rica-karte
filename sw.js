// Service Worker: macht die Karte offline-fähig.
// - App-Dateien (HTML, JS, Kartendaten) werden beim Installieren komplett gespeichert.
// - Hintergrund-Kacheln werden beim Ansehen gespeichert (begrenzte Anzahl).

const APP_VERSION = "cr-app-v5";
const KACHEL_CACHE = "cr-kacheln";
const MAX_KACHELN = 6000;

const APP_DATEIEN = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.webmanifest",
  "daten/geodaten.js",
  "daten/inhalte.js",
  "daten/wandern.js",
  "lib/leaflet.js",
  "lib/leaflet.css",
  "lib/images/marker-icon.png",
  "lib/images/marker-icon-2x.png",
  "lib/images/marker-shadow.png",
  "lib/images/layers.png",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (ereignis) => {
  ereignis.waitUntil(caches.open(APP_VERSION).then((cache) => cache.addAll(APP_DATEIEN)));
  self.skipWaiting();
});

self.addEventListener("activate", (ereignis) => {
  // Alte App-Versionen aufräumen (Kachel-Cache bleibt erhalten)
  ereignis.waitUntil(
    caches.keys().then((namen) => Promise.all(
      namen.filter((n) => n !== APP_VERSION && n !== KACHEL_CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()));
});

function istKachel(url) {
  return url.hostname.endsWith("tile.openstreetmap.org") || url.hostname.endsWith("tile.opentopomap.org");
}

async function kachelAntwort(anfrage) {
  const cache = await caches.open(KACHEL_CACHE);
  // Subdomains (a/b/c) vereinheitlichen, damit eine Kachel nur einmal gespeichert wird
  const schluessel = anfrage.url.replace(/\/\/[abc]\.tile\./, "//tile.");
  const gespeichert = await cache.match(schluessel);
  if (gespeichert) return gespeichert;
  try {
    const antwort = await fetch(anfrage);
    if (antwort.ok) {
      await cache.put(schluessel, antwort.clone());
      begrenzeKachelCache(cache);
    }
    return antwort;
  } catch (fehler) {
    // Offline und nicht gespeichert: leere Antwort, die Karte zeigt dann die Offline-Daten
    return new Response("", { status: 504, statusText: "offline" });
  }
}

let aufraeumenLaeuft = false;
async function begrenzeKachelCache(cache) {
  if (aufraeumenLaeuft) return;
  aufraeumenLaeuft = true;
  try {
    const schluessel = await cache.keys();
    const zuViele = schluessel.length - MAX_KACHELN;
    for (let i = 0; i < zuViele; i++) await cache.delete(schluessel[i]);
  } finally {
    aufraeumenLaeuft = false;
  }
}

async function appAntwort(anfrage) {
  // Erst Netz (damit Updates ankommen), bei Fehler aus dem Speicher
  const cache = await caches.open(APP_VERSION);
  try {
    const antwort = await fetch(anfrage);
    if (antwort.ok) cache.put(anfrage, antwort.clone());
    return antwort;
  } catch (fehler) {
    const gespeichert = await cache.match(anfrage, { ignoreSearch: true });
    return gespeichert || cache.match("index.html");
  }
}

self.addEventListener("fetch", (ereignis) => {
  if (ereignis.request.method !== "GET") return;
  const url = new URL(ereignis.request.url);
  if (istKachel(url)) ereignis.respondWith(kachelAntwort(ereignis.request));
  else if (url.origin === self.location.origin) ereignis.respondWith(appAntwort(ereignis.request));
});
