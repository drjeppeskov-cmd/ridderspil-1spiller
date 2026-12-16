// Baggrundsmusik: "Heavy Celtic Knight Loop" af eBunny (Pixabay, gratis at bruge) – billeder/riddermusik.mp3.
// Starter forfra, når en bane går i gang, kører i ring, og stopper blødt, når nogen har vundet.
// Spilles med samme lyd-motor som lydene (lyd.js), så iPad'en kun skal låses op én gang.
import { kontekst } from './lyd.js';

const FIL = 'billeder/riddermusik.mp3';
const STYRKE = 0.22;              // filen er kraftig – musikken skal ikke drukne sværdlydene

let ctx = null, lyd = null, henter = null;
let kilde = null, ud = null;
let taendt = localStorage.getItem('musik') !== 'fra';

// Hent og pak mp3'en ud (én gang). Den lille stilhed i starten og slutningen springes over,
// så løkken ikke hakker.
function hent(c) {
  if (ctx !== c) { ctx = c; lyd = null; henter = null; }
  if (!henter) {
    henter = fetch(FIL).then((r) => r.arrayBuffer())
      .then((data) => new Promise((ok, fejl) => ctx.decodeAudioData(data, ok, fejl)))
      .then((b) => {
        const L = b.getChannelData(0);
        let forst = 0, sidst = L.length - 1;
        while (forst < L.length && Math.abs(L[forst]) < 0.002) forst++;
        while (sidst > forst && Math.abs(L[sidst]) < 0.002) sidst--;
        lyd = { buffer: b, fra: forst / b.sampleRate, til: (sidst + 1) / b.sampleRate };
      })
      .catch(() => { henter = null; });   // prøv igen næste gang
  }
  return henter;
}

// Start forfra (når en bane går i gang)
export function start() {
  const c = kontekst();
  if (!c) return false;
  stop(0.3);
  const mig = {};                         // hvis stop() kommer, før filen er hentet, starter den ikke
  kilde = mig;
  hent(c).then(() => {
    if (kilde !== mig || !lyd) return;
    ud = ctx.createGain();
    ud.gain.value = taendt ? STYRKE : 0;
    ud.connect(ctx.destination);
    const s = ctx.createBufferSource();
    s.buffer = lyd.buffer;
    s.loop = true;
    s.loopStart = lyd.fra;
    s.loopEnd = lyd.til;
    s.connect(ud);
    s.start(ctx.currentTime + 0.05, lyd.fra);
    kilde = s;
  });
  return true;
}

// Stop blødt (når nogen har vundet)
export function stop(fade = 1.5) {
  if (!kilde) return;
  const s = kilde, g = ud;
  kilde = null; ud = null;
  if (!s.stop || !g) return;              // filen var ikke hentet endnu
  const nu = ctx.currentTime;
  g.gain.cancelScheduledValues(nu);
  g.gain.setValueAtTime(g.gain.value, nu);
  g.gain.linearRampToValueAtTime(0, nu + Math.max(fade, 0.05));
  s.stop(nu + fade + 0.1);
}

export function spillerNu() { return !!kilde; }
export function erTaendt() { return taendt; }
export function saetTaendt(til) {
  taendt = til;
  localStorage.setItem('musik', til ? 'til' : 'fra');
  if (ud) {
    const nu = ctx.currentTime;
    ud.gain.cancelScheduledValues(nu);
    ud.gain.setValueAtTime(ud.gain.value, nu);
    ud.gain.linearRampToValueAtTime(til ? STYRKE : 0, nu + 0.3);
  }
}
