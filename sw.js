// Gemmer spillet på iPad'en, så det virker uden internet. Lavet af bygg-1spiller.mjs.
const VERSION = 'ridderspil-23c784110e47';
const FILER = [
  "./",
  "billeder/IMG_3575.JPG",
  "billeder/borgport-ark.jpg",
  "billeder/borgport-ark.json",
  "billeder/doedslyd-gammel.wav",
  "billeder/doedslyd-ny.wav",
  "billeder/ikon-1spiller.png",
  "billeder/ridder-ny-doed-fjer.png",
  "billeder/ridder-ny-doed.json",
  "billeder/ridder-ny-doed.png",
  "billeder/ridder-ny-slag.json",
  "billeder/ridder-ny-slag.png",
  "billeder/ridder-ny.json",
  "billeder/ridder-ny.png",
  "billeder/ridder-og-hest.jpg",
  "billeder/ridderangreb-ark.json",
  "billeder/ridderangreb-ark.png",
  "billeder/ridderdoed-ark.json",
  "billeder/ridderdoed-ark.png",
  "billeder/riddermusik.mp3",
  "game/robot.js",
  "game/sim.js",
  "index.html",
  "lokalt-spil.js",
  "lyd.js",
  "manifest.json",
  "musik.js",
  "spil2d.js",
  "style.css",
  "tegning2d.js"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((navne) => Promise.all(navne.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
// gemt først (virker uden internet); ellers fra nettet
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true }).then((svar) => svar || fetch(e.request))));
});
