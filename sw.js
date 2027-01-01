// Gemmer spillet på iPad'en, så det virker uden internet. Lavet af bygg-1spiller.mjs.
const VERSION = 'ridderspil-23e1919ce7ff';
const FILER = [
  "./",
  "spil2d.js",
  "tegning2d.js",
  "lyd.js",
  "musik.js",
  "lokalt-spil.js",
  "style.css",
  "game/sim.js",
  "game/robot.js",
  "billeder/ridder-og-hest.jpg",
  "billeder/IMG_3575.JPG",
  "billeder/borgport-ark.jpg",
  "billeder/borgport-ark.json",
  "billeder/ridderangreb-ark.png",
  "billeder/ridderangreb-ark.json",
  "billeder/ridder-fald.png",
  "billeder/ridder-fald.json",
  "billeder/ridder-ny.png",
  "billeder/ridder-ny.json",
  "billeder/ridder-ny-slag.png",
  "billeder/ridder-ny-slag.json",
  "billeder/ridder-ny-fald.png",
  "billeder/ridder-ny-fald.json",
  "billeder/ridder-ny-fald-fjer.png",
  "billeder/ridder-av.png",
  "billeder/ridder-av.json",
  "billeder/ridder-ny-av.png",
  "billeder/ridder-ny-av.json",
  "billeder/splat-ark.png",
  "billeder/splat-ark.json",
  "billeder/ridder-saaret.png",
  "billeder/ridder-ny-saaret.png",
  "billeder/saaret-hoved.json",
  "billeder/ridderangreb-saaret.png",
  "billeder/ridder-av-saaret.png",
  "billeder/ridder-ny-slag-saaret.png",
  "billeder/ridder-ny-av-saaret.png",
  "billeder/blod-ark.png",
  "billeder/blod-ark.json",
  "billeder/ridder-aander.png",
  "billeder/ridder-aander.json",
  "billeder/ridder-ny-aander.png",
  "billeder/ridder-ny-aander.json",
  "billeder/riddermusik.mp3",
  "billeder/doedslyd-ny.wav",
  "billeder/doedslyd-gammel.wav",
  "billeder/blodlyd-1.mp3",
  "billeder/blodlyd-2.mp3",
  "billeder/blodlyd-3.mp3",
  "billeder/svaerdklang.wav",
  "billeder/kaempbrag.wav",
  "billeder/svaerdsving.wav",
  "billeder/rustningslyd.wav",
  "billeder/kaemp-ark.webp",
  "billeder/skytte.png",
  "billeder/skytte.json",
  "billeder/skytte-skyd.png",
  "billeder/skytte-skyd.json",
  "billeder/skytte-fald.png",
  "billeder/skytte-fald.json",
  "billeder/skytte-pil.png",
  "billeder/doedslyd-skytte.wav",
  "billeder/kaemp-ark.json",
  "billeder/ikon-1spiller.png",
  "index.html",
  "manifest.json"
];
self.addEventListener('install', (e) => {
  // cache: 'reload' = forbi browserens egen mellemlagring, så det altid er de nye filer, der gemmes
  e.waitUntil(caches.open(VERSION)
    .then((c) => Promise.all(FILER.map((f) => fetch(new Request(f, { cache: 'reload' })).then((svar) => {
      if (!svar.ok) throw new Error(f);
      return c.put(f, svar);
    }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((navne) => Promise.all(navne.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
// Med internet: den nyeste udgave fra nettet (og den gemmes). Uden internet, eller hvis nettet er
// for langsomt (3 sekunder): den gemte udgave.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then((c) => {
    const gemt = () => c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then((svar) => {
      if (svar.ok && !svar.redirected) c.put(e.request, svar.clone());
      return svar;
    });
    const forLangsomt = new Promise((ok) => setTimeout(ok, 3000)).then(gemt);
    return Promise.race([net.catch(gemt), forLangsomt.then((s) => s || net)]).then((s) => s || net);
  }));
});
