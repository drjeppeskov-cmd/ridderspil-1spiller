// Små lyde lavet direkte i browseren – og et par lydfiler fra videoer (dødslydene).
// iPad kræver et tryk på skærmen, før der må komme lyd – lås op() kaldes ved første tryk.
let ctx = null;

export function laasOp() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // iPad: spil lyden, også når lydløs-knappen er slået til (ligesom et spil eller en video)
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* ældre iPad */ }
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  for (const url of FILER) hentFil(url);
}

// Lydfiler: hentes og pakkes ud én gang, så de er klar, når de skal bruges
// Lydene, når der kommer blod. I den første fil er der tre klask efter hinanden (med stilhed imellem),
// så der spilles kun ét af dem ad gangen: [starter, varer] i sekunder.
const BLOD = [
  { url: 'billeder/blodlyd-1.mp3', klask: [[0, 0.6], [2.74, 0.65], [5.59, 0.58]] },
  { url: 'billeder/blodlyd-2.mp3' },
  { url: 'billeder/blodlyd-3.mp3' },
];
// To sværd, der rammer hinanden (fundet af børnene på Pixabay). Klippet, så klangen kommer med det samme.
const KLANG = 'billeder/svaerdklang.wav';
// Braget, når "KÆMP!" kommer frem (også fundet af børnene på Pixabay)
const BRAG = 'billeder/kaempbrag.wav';
// Sværdet, der svinges, og sværdet, der rammer rustningen (også lyde fra Pixabay). Kun i 2D.
const SVING = 'billeder/svaerdsving.wav', RUSTNING = 'billeder/rustningslyd.wav';
export const SVING_FOER = 0.05;   // susen er kraftigst så længe efter, at lyden begynder
const FILER = [KLANG, BRAG, SVING, RUSTNING, 'billeder/doedslyd-ny.wav', 'billeder/doedslyd-gammel.wav', 'billeder/doedslyd-skytte.wav', ...BLOD.map((b) => b.url)];
const hentede = new Map();
function hentFil(url) {
  if (!hentede.has(url)) {
    hentede.set(url, fetch(url).then((r) => r.arrayBuffer())
      .then((b) => new Promise((ok, fejl) => ctx.decodeAudioData(b, ok, fejl)))
      .catch(() => { hentede.delete(url); return null; }));
  }
  return hentede.get(url);
}
export function spilFil(url, styrke = 1, stykke = null) {
  if (!ctx || ctx.state !== 'running') return;
  hentFil(url).then((buf) => {
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = styrke;
    src.connect(g).connect(ctx.destination);
    if (stykke) src.start(0, stykke[0], stykke[1]); else src.start();
  });
}

// Når der kommer blod: en tilfældig af de tre lyde (det må gerne være den samme to gange i træk)
const tilfaeldig = (liste) => liste[Math.floor(Math.random() * liste.length)];
export function spilBlod() {
  const b = tilfaeldig(BLOD);
  spilFil(b.url, 1, b.klask ? tilfaeldig(b.klask) : null);
}

// Musikken (musik.js) bruger samme lyd-motor
export function kontekst() { return ctx && ctx.state === 'running' ? ctx : null; }

function stoej(varighed) {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * varighed), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

function kurve(param, punkter) {
  const t0 = ctx.currentTime;
  param.setValueAtTime(punkter[0][1], t0);
  for (const [t, v] of punkter.slice(1)) param.exponentialRampToValueAtTime(Math.max(v, 0.0001), t0 + t);
}

function sus(fra, til, varighed, styrke) {
  const s = stoej(varighed);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.Q.value = 1.2;
  kurve(f.frequency, [[0, fra], [varighed, til]]);
  const g = ctx.createGain();
  kurve(g.gain, [[0, 0.001], [varighed * 0.3, styrke], [varighed, 0.001]]);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start();
}

function tone(type, fra, til, varighed, styrke, forsink = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  const g = ctx.createGain();
  const t0 = ctx.currentTime + forsink;
  o.frequency.setValueAtTime(fra, t0);
  o.frequency.exponentialRampToValueAtTime(til, t0 + varighed);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(styrke, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + varighed);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + varighed + 0.05);
}

export function spil(navn) {
  if (!ctx || ctx.state !== 'running') return;
  switch (navn) {
    case 'slag':   sus(600, 2500, 0.22, 0.5); break;
    case 'undvig': sus(300, 1200, 0.25, 0.35); break;
    case 'hop':    tone('sine', 220, 440, 0.15, 0.2); break;
    case 'ramt':   // metal-klang
      for (const [f, s] of [[520, 0.25], [1310, 0.15], [2250, 0.08]]) tone('triangle', f, f * 0.97, 0.5, s);
      sus(2000, 4000, 0.08, 0.4);
      break;
    case 'sving':    spilFil(SVING); break;
    case 'rustning': spilFil(RUSTNING); break;
    case 'kaemp':  spilFil(BRAG); break;    // "KÆMP!"
    case 'klang':  spilFil(KLANG); break;   // to sværd, der rammer hinanden
    case 'skud':     // buestrengen, og pilen, der suser af sted
      tone('triangle', 190, 90, 0.16, 0.5);
      tone('sawtooth', 380, 150, 0.07, 0.12);
      sus(1800, 700, 0.28, 0.45);
      break;
    case 'pilJord':  // pilen sætter sig i græsset
      tone('sine', 170, 70, 0.09, 0.35);
      break;
    case 'strejf': // kun spidsen: et lille, lyst klink uden skade
      tone('triangle', 2600, 2500, 0.18, 0.08);
      tone('triangle', 3900, 3800, 0.12, 0.04);
      break;
    case 'ko':     tone('sine', 140, 40, 0.6, 0.6); break;
    case 'trompet': // når kampen starter
      tone('sawtooth', 392, 392, 0.18, 0.12);
      tone('sawtooth', 523, 523, 0.18, 0.12, 0.2);
      tone('sawtooth', 659, 659, 0.45, 0.12, 0.4);
      break;
    case 'tromme':
      tone('sine', 110, 50, 0.3, 0.6);
      break;
    case 'klik':   tone('square', 880, 880, 0.05, 0.08); break;
  }
}
