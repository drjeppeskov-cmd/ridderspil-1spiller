// 2D-udgaven: ridderen og hesten klippes direkte ud af tegning.
// Papiret omkring dem gøres gennemsigtigt, og ridderen deles i overkrop, sværd og to ben,
// så han kan gå og slå. Alle mål nedenfor er pixels i billeder/ridder-og-hest.jpg.
//
// På tegningen kigger ridderen mod VENSTRE (ansigtet), og sværdet holdes bagved ham (til højre).
// Så "fremad" i tegningen er -x.

export const FARVER = [
  { navn: 'røde', css: '#ff5a3c', moerk: '#b02a14', hue: 6 },
  { navn: 'blå', css: '#4fb0ff', moerk: '#1f5f9a', hue: null }, // tegningen er allerede blå
];

// Ridderen på tegningen: fødderne står ved y = 795, fra fod til fjer er han ca. 740 px
const FOD = { x: 1105, y: 795 };
export const RIDDER_HOEJDE = 740;

const DELE = {
  overkrop: { x: 945, y: 50, w: 460, h: 515, led: { x: 1108, y: 548 } },
  benBag:   { x: 985, y: 540, w: 122, h: 262, led: { x: 1055, y: 556 } },
  benFor:   { x: 1100, y: 540, w: 105, h: 262, led: { x: 1135, y: 556 } },
};
// Sværdet med hænderne klippes ud for sig, så det kan svinges over hovedet
const SVAERD_OMRAADE = [[1262, 90], [1405, 90], [1405, 490], [1196, 490], [1196, 372], [1186, 372], [1186, 318], [1262, 248]];
const SVAERD_DEL = { x: 1186, y: 90, w: 219, h: 400, led: { x: 1262, y: 400 } };
const SVAERD = { greb: { x: 1268, y: 392 }, spids: { x: 1372, y: 122 } };

const HEST = { x: 38, y: 22, w: 810, h: 730, fod: 748, sadel: { x: 520, y: 262 } };
// Hestens ben klippes fri, så de kan svinge, når den løber (to forben og to bagben sammen).
// snit: hvor benet skæres fra kroppen; led: hvor benet drejer (lidt over snittet, inde under kroppen).
const HESTE_BEN = {
  foran: { x0: 268, x1: 412, snit: 492, led: { x: 342, y: 470 } },
  bagved: { x0: 636, x1: 775, snit: 545, led: { x: 705, y: 520 } },
};
// Rytteren sidder så meget højere end en ridder, der står på jorden
const RYTTER_LOEFT = -(HEST.fod - HEST.sadel.y) - (DELE.overkrop.led.y - FOD.y) + 10;
export const HEST_HOEJDE = -RYTTER_LOEFT;

function hentBillede(src) {
  return new Promise((ok, fejl) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fejl;
    img.src = src;
  });
}

function lavLaerred(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Fjern papiret: fyld udefra og ind, så længe farven ligner papir.
// Hvide ting inde i tegningen (øjne, tænder) bliver, fordi de har sort streg om sig.
function fjernPapir(img) {
  const c = lavLaerred(img.width, img.height);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  const p = data.data, W = c.width, H = c.height;
  const papir = (i) => {
    const r = p[i], gg = p[i + 1], b = p[i + 2];
    const lys = (r + gg + b) / 3;
    const maet = Math.max(r, gg, b) - Math.min(r, gg, b);
    return lys > 205 && maet < 28;
  };
  const set = new Uint8Array(W * H);
  const koe = [];
  for (let x = 0; x < W; x++) { koe.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { koe.push(y * W, y * W + W - 1); }
  while (koe.length) {
    const k = koe.pop();
    if (set[k]) continue;
    if (!papir(k * 4)) continue;
    set[k] = 1;
    p[k * 4 + 3] = 0;
    const x = k % W, y = (k / W) | 0;
    if (x > 0) koe.push(k - 1);
    if (x < W - 1) koe.push(k + 1);
    if (y > 0) koe.push(k - W);
    if (y < H - 1) koe.push(k + W);
  }
  // blød kant: lyse pixels lige op ad det gennemsigtige bliver halvt gennemsigtige
  for (let k = 0; k < W * H; k++) {
    if (set[k]) continue;
    const x = k % W, y = (k / W) | 0;
    const nabo = (x > 0 && set[k - 1]) || (x < W - 1 && set[k + 1]) || (y > 0 && set[k - W]) || (y < H - 1 && set[k + W]);
    if (nabo) {
      const i = k * 4;
      const lys = (p[i] + p[i + 1] + p[i + 2]) / 3;
      if (lys > 170) p[i + 3] = 110;
    }
  }
  g.putImageData(data, 0, 0);
  return c;
}

// Den røde ridder: farv fjeren og halstørklædet røde (kun de steder, så øjnene forbliver blå)
const FARVE_OMRAADER = [
  { x: 1095, y: 50, w: 140, h: 115 },   // fjer
  { x: 1035, y: 295, w: 120, h: 180 },  // halstørklæde
];
function farvOm(kilde, hue, omraader = FARVE_OMRAADER) {
  const c = lavLaerred(kilde.width, kilde.height);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(kilde, 0, 0);
  for (const o of omraader) {
    const data = g.getImageData(o.x, o.y, o.w, o.h);
    const p = data.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255;
      const max = Math.max(r, gg, b), min = Math.min(r, gg, b);
      if (max - min < 0.12 || b < r || b < gg) continue; // kun blålige pixels
      const l = (max + min) / 2;
      const s = (max - min) / (1 - Math.abs(2 * l - 1) || 1);
      const [nr, ng, nb] = hslTilRgb(hue / 360, Math.min(1, s * 1.1), l);
      p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
    }
    g.putImageData(data, o.x, o.y);
  }
  return c;
}
function hslTilRgb(h, s, l) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

function klip(kilde, d) {
  const c = lavLaerred(d.w, d.h);
  c.getContext('2d').drawImage(kilde, d.x, d.y, d.w, d.h, 0, 0, d.w, d.h);
  return c;
}
function roedTone(kilde) {
  const c = lavLaerred(kilde.width, kilde.height);
  const g = c.getContext('2d');
  g.drawImage(kilde, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(255,40,20,0.55)';
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Klip en del ud langs en polygon (i tegningens koordinater), eller fjern den fra en del
function polygonSti(g, punkter, dx, dy) {
  g.beginPath();
  punkter.forEach(([x, y], i) => (i ? g.lineTo(x - dx, y - dy) : g.moveTo(x - dx, y - dy)));
  g.closePath();
}
function klipPolygon(kilde, d, punkter) {
  const c = lavLaerred(d.w, d.h);
  const g = c.getContext('2d');
  polygonSti(g, punkter, d.x, d.y);
  g.clip();
  g.drawImage(kilde, d.x, d.y, d.w, d.h, 0, 0, d.w, d.h);
  return c;
}
function fjernPolygon(lae, d, punkter) {
  const g = lae.getContext('2d');
  g.save();
  polygonSti(g, punkter, d.x, d.y);
  g.globalCompositeOperation = 'destination-out';
  g.fill();
  g.restore();
  return lae;
}

// Indlæs tegningerne og lav alle dele (én gang)
export async function lavFigurer() {
  const [tegning, skarp, baggrundArk, baggrundInfo, angrebArk, angrebInfo, doedArk, doedInfo, nyBillede, nyInfo, nySlagArk, nySlagInfo, nyDoedArk, nyDoedInfo, nyDoedFjer, blodArk, blodInfo] = await Promise.all([
    hentBillede('billeder/ridder-og-hest.jpg'),
    // skarpe billede af borgene med træerne – bruges, når portens video er færdig
    hentBillede('billeder/IMG_3575.JPG'),
    // Baggrunden er video af borgene med træerne (Video.mov), hvor porten går op.
    // Hvert billede i videoen ligger i et ark; det sidste er porten, der står åben.
    hentBillede('billeder/borgport-ark.jpg'),
    fetch('billeder/borgport-ark.json').then((r) => r.json()),
    // video "ridderangreb", klippet ud til 28 billeder med gennemsigtig baggrund
    hentBillede('billeder/ridderangreb-ark.png'),
    fetch('billeder/ridderangreb-ark.json').then((r) => r.json()),
    // video af ridderen, der dør (Video_1.mov), klippet ud til 34 billeder
    hentBillede('billeder/ridderdoed-ark.png'),
    fetch('billeder/ridderdoed-ark.json').then((r) => r.json()),
    // nye ridder (IMG_3578) og hans video, hvor ridderen svinger sværdet (swing.mp4)
    hentBillede('billeder/ridder-ny.png'),
    fetch('billeder/ridder-ny.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-slag.png'),
    fetch('billeder/ridder-ny-slag.json').then((r) => r.json()),
    // video af den nye ridder, der dør ("lyd red"): hovedet ryger af, og han falder om
    hentBillede('billeder/ridder-ny-doed.png'),
    fetch('billeder/ridder-ny-doed.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-doed-fjer.png'),   // hvor fjeren på hjelmen er i hvert billede
    // video af blodet ("Blod"): det sprøjter ud, falder og bliver liggende på jorden
    hentBillede('billeder/blod-ark.png'),
    fetch('billeder/blod-ark.json').then((r) => r.json()),
  ]);
  const uden = fjernPapir(tegning);
  const riddere = FARVER.map((f) => {
    const kilde = f.hue === null ? uden : farvOm(uden, f.hue);
    const lav = (d, normal) => ({ ...d, normal, ramt: roedTone(normal) });
    const helt = (a) => [{ x: 0, y: 0, w: a.width, h: a.height }];
    const ark = f.hue === null ? angrebArk : farvOm(angrebArk, f.hue, helt(angrebArk));
    const doed = f.hue === null ? doedArk : farvOm(doedArk, f.hue, helt(doedArk));
    return {
      overkrop: lav(DELE.overkrop, fjernPolygon(klip(kilde, DELE.overkrop), DELE.overkrop, SVAERD_OMRAADE)),
      svaerd: lav(SVAERD_DEL, klipPolygon(kilde, SVAERD_DEL, SVAERD_OMRAADE)),
      benBag: lav(DELE.benBag, klip(kilde, DELE.benBag)),
      benFor: lav(DELE.benFor, klip(kilde, DELE.benFor)),
      angreb: { normal: ark, ramt: roedTone(ark) },
      doed,
    };
  });
  const hest = lavHest(klip(uden, HEST));
  // udstyret under slaget: hvor kroppen er i hvert billede, og klingen farvet guld
  angrebInfo.udstyr = lavAngrebUdstyr(angrebArk, angrebInfo);
  const baggrund = { ark: baggrundArk, info: baggrundInfo, skarp };
  baggrund.porte = PORT_MASKER.map((m) => lavAabenPort(baggrund, m));
  const ny = lavNyRidder(nyBillede, nyInfo, nySlagArk, nySlagInfo);
  // På blåt hold bliver fjeren på hjelmen blå. Blodet skal være rødt på begge hold.
  ny.doed = { ark: FARVER.map((f, i) => (i === 0 ? nyDoedArk : farvMedMaske(nyDoedArk, BLAA_HUE, nyDoedFjer))), info: nyDoedInfo };
  return { riddere, hest, baggrund, angrebInfo, doedInfo, ny, blod: { ark: blodArk, info: blodInfo }, skygge: lavSkygge(skarp) };
}

// ---------- tegn én ridder ----------
// ctx står i tegningens pixels med origo ved ridderens fødder, og fremad er -x (som på tegningen).
// spil2d.js spejler, så ridderen kigger mod modstanderen.

function tegnDel(ctx, del, ramt, vinkel) {
  ctx.save();
  ctx.translate(del.led.x - FOD.x, del.led.y - FOD.y);
  ctx.rotate(vinkel);
  ctx.drawImage(ramt ? del.ramt : del.normal, del.x - del.led.x, del.y - del.led.y);
  ctx.restore();
}

// Hesten i tre dele: kroppen (uden ben), forbenene og bagbenene
function lavHest(hel) {
  const krop = lavLaerred(hel.width, hel.height);
  const kg = krop.getContext('2d');
  kg.drawImage(hel, 0, 0);
  const ben = {};
  for (const [navn, b] of Object.entries(HESTE_BEN)) {
    const x = b.x0 - HEST.x, top = b.led.y - 25 - HEST.y;   // benet går lidt op under kroppen
    const w = b.x1 - b.x0, h = HEST.y + HEST.h - (b.led.y - 25);
    const c = lavLaerred(w, h);
    c.getContext('2d').drawImage(hel, x, top, w, h, 0, 0, w, h);
    ben[navn] = { billede: c, x: b.x0, y: b.led.y - 25, led: b.led };
    kg.clearRect(x, b.snit - HEST.y, w, HEST.y + HEST.h - b.snit);
  }
  return { hel, krop, ben };
}

// Hesten: galoppe, når den løber, og forbenene trækkes op, når den hopper.
// ctx har origo i sadlen på jorden-niveau (som ridderens fødder).
function tegnHest(ctx, hest, tid, gaa, iLuften) {
  const p = tid * 11;                                  // galop-takt
  const ox = -(HEST.sadel.x - HEST.x), oy = -(HEST.fod - HEST.y);
  let foran = Math.sin(p) * 0.55 * gaa;                // + = benet frem (mod venstre)
  let bagved = Math.sin(p + 2.6) * 0.5 * gaa;
  if (iLuften) { foran = 0.95; bagved = -0.75; }       // spring: forben op, bagben strakt bagud
  for (const [navn, vinkel] of [['bagved', bagved], ['foran', foran]]) {
    const b = hest.ben[navn];
    ctx.save();
    ctx.translate(ox + b.led.x - HEST.x, oy + b.led.y - HEST.y);
    ctx.rotate(vinkel);
    ctx.drawImage(b.billede, b.x - b.led.x, b.y - b.led.y);
    ctx.restore();
  }
  ctx.drawImage(hest.krop, ox, oy);
}

function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }

// Slaget: sværdet bagved trækkes lidt længere tilbage, svinges over hovedet og ned foran, og tilbage igen.
// (positiv vinkel = bagud, negativ = fremad)
function slagKrop(t) {
  if (t < 0) return 0;
  if (t < 0.12) return lerp(0, 0.12, t / 0.12);
  if (t < 0.2) return lerp(0.12, -0.35, (t - 0.12) / 0.08);
  return lerp(-0.35, 0, (t - 0.2) / 0.2);
}
function slagSvaerd(t) {
  if (t < 0) return 0;
  if (t < 0.12) return lerp(0, 0.45, t / 0.12);
  if (t < 0.2) return lerp(0.45, -2.3, (t - 0.12) / 0.08);
  return lerp(-2.3, 0, (t - 0.2) / 0.2);
}

export function tegnRidder(ctx, figurer, s, v, farve) {
  if (s.ridder === 'ny' && figurer.ny) { tegnNyRidder(ctx, figurer, s, v, farve); return; }
  const dele = figurer.riddere[s.slot];
  const har = (id) => s.opgraderinger.includes(id);
  const ramt = s.ramtT < 0.18;
  const tid = v.gangTid;
  const gaa = v.gaarMaengde;
  const iLuften = s.y > 0.02;

  // Død: video – og så bliver han liggende, indtil næste runde starter
  if (v.ko > 0 && figurer.doedInfo) {
    const info = figurer.doedInfo;
    tegnArkBillede(ctx, dele.doed, info, Math.floor(v.ko * info.fps));
    return;
  }

  ctx.save();
  // KO uden video: fald bagover
  if (v.ko > 0) ctx.rotate(Math.min(1, v.ko / 0.5) * 1.45);
  // undvig: kolbøtte i den retning man springer (v.undvigRetning: +1 = fremad)
  if (s.undvigT >= 0) {
    const a = Math.min(1, s.undvigT / 0.35);
    const midt = RIDDER_HOEJDE * 0.45;
    ctx.translate(0, -midt);
    ctx.rotate(-v.undvigRetning * a * Math.PI * 2);
    ctx.translate(0, midt - Math.sin(a * Math.PI) * 0.15 * RIDDER_HOEJDE);
  }

  const svaj = Math.sin(tid * 9) * gaa;
  const op = -Math.abs(Math.sin(tid * 9)) * 14 * gaa;

  if (har('hest')) {
    // hesten kigger også mod venstre på tegningen, ligesom ridderen.
    // Den galopperer: gynger op og ned og vipper frem og tilbage, og rytteren følger med.
    const p = tid * 11;
    const hop = -Math.abs(Math.sin(p)) * 30 * gaa;
    const vip = iLuften ? 0.12 : Math.sin(p + 1.2) * 0.07 * gaa;   // + = næsen op
    ctx.save();
    ctx.translate(0, hop);
    ctx.translate(0, RYTTER_LOEFT * 0.5);   // vip omkring midten af hesten
    ctx.rotate(vip);
    ctx.translate(0, -RYTTER_LOEFT * 0.5);
    tegnHest(ctx, figurer.hest, tid, gaa, iLuften);
    // rytteren sidder i sadlen med benet fremad
    ctx.translate(0, RYTTER_LOEFT);
    tegnDel(ctx, dele.benFor, ramt, 1.15);
    tegnRustningBen(ctx, har('rustning'), 1.15);
    tegnOverkrop(ctx, dele, ramt, s.slagT, har, farve);
    ctx.restore();
  } else if (s.slagT >= 0 && figurer.angrebInfo) {
    // Slaget: billederne fra video
    // Udstyret bliver på: guldsværd, rustning og skjold følger ridderen i videoen
    const info = figurer.angrebInfo;
    const nr = Math.max(0, Math.min(info.antal - 1, Math.floor(s.slagT / (s.slagVarighed || 0.75) * info.antal)));
    tegnAngreb(ctx, dele.angreb, info, s.slagT / (s.slagVarighed || 0.75), ramt);
    if (har('svaerd')) tegnArkBillede(ctx, info.udstyr.guld, info, nr);
    const krop = info.udstyr.krop[nr];
    ctx.save();
    ctx.translate(-FOD.x + krop.dx, -FOD.y + krop.dy);
    if (har('rustning')) tegnRustning(ctx, farve);
    if (har('skjold')) tegnSkjold(ctx, farve);
    ctx.restore();
  } else {
    const benVinkel = iLuften ? 0.55 : svaj * 0.45;
    tegnDel(ctx, dele.benBag, ramt, iLuften ? 0.5 : -benVinkel);
    tegnDel(ctx, dele.benFor, ramt, iLuften ? -0.6 : benVinkel);
    tegnRustningBen(ctx, har('rustning'), iLuften ? -0.6 : benVinkel);
    ctx.save();
    ctx.translate(0, op);
    tegnOverkrop(ctx, dele, ramt, s.slagT, har, farve);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- nye ridder ----------
// billeder/ridder-ny.png er IMG_3578 spejlet (så han kigger mod venstre ligesom den gamle) og beskåret.
// Alle mål herunder er pixels i det billede. Han er rød; på det blå hold farves fjeren og trøjen blå.
const NY = {
  benBag: [[150, 412], [228, 412], [232, 605], [140, 605], [150, 470]],     // det bagerste ben (til højre)
  benFor: [[95, 412], [168, 412], [162, 470], [150, 520], [150, 605], [40, 605], [75, 520]],
  ledBag: { x: 190, y: 428 }, ledFor: { x: 140, y: 428 },
  hofte: 432,                                         // overkroppen er alt over denne linje
  fjer: { x: 205, y: 0, w: 115, h: 95 },
  troeje: { x: 55, y: 222, w: 170, h: 215 },
  skjold: { x: 100, y: 345, s: 0.52 },
  rustning: {
    skulder: [[122, 262, 34], [210, 260, 32]],
    baelte: { x: 100, y: 402, w: 122, h: 30, r: 8 }, maerke: { x: 150, y: 406, w: 22, h: 22 }, streg: 3,
  },
};
const BLAA_HUE = 212;
// røde pixels (fjer og trøje) farves om. Hud og ansigt er meget lysere/gulere, så de bliver.
function farvRoedOm(kilde, hue, omraader) {
  const c = lavLaerred(kilde.width, kilde.height);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(kilde, 0, 0);
  for (const o of omraader) {
    const data = g.getImageData(o.x, o.y, o.w, o.h);
    const p = data.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gg = p[i + 1], b = p[i + 2];
      if (p[i + 3] === 0 || r < 50 || gg > r * 0.62 || b > r * 0.62) continue;   // kun tydeligt røde pixels
      const l = (r + Math.min(gg, b)) / 2 / 255;
      const sat = Math.min(1, (r - Math.min(gg, b)) / 255 / (1 - Math.abs(2 * l - 1) || 1));
      const [nr, ng, nb] = hslTilRgb(hue / 360, sat, Math.min(0.8, l * 1.12));
      p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
    }
    g.putImageData(data, o.x, o.y);
  }
  return c;
}
// farver de røde pixels om, men kun dér hvor masken er (fjeren i dødsvideoen)
function farvMedMaske(kilde, hue, maske) {
  const helt = [{ x: 0, y: 0, w: kilde.width, h: kilde.height }];
  const kun = lavLaerred(kilde.width, kilde.height), kg = kun.getContext('2d');
  kg.drawImage(farvRoedOm(kilde, hue, helt), 0, 0);
  kg.globalCompositeOperation = 'destination-in';
  kg.drawImage(maske, 0, 0);
  const c = lavLaerred(kilde.width, kilde.height), g = c.getContext('2d');
  g.drawImage(kilde, 0, 0);
  g.drawImage(kun, 0, 0);
  return c;
}
function lavNyRidder(billede, info, slagArk, slagInfo) {
  const W = billede.width, H = billede.height;
  const klipFra = (kilde, punkter) => klipPolygon(kilde, { x: 0, y: 0, w: W, h: H }, punkter);
  const overkropAf = (kilde) => { const c = lavLaerred(W, NY.hofte); c.getContext('2d').drawImage(kilde, 0, 0); return c; };
  const helt = (a) => [{ x: 0, y: 0, w: a.width, h: a.height }];
  // udstyret i videoen og guldklingen på billedet regnes ud fra den røde ridder
  const slagUdstyr = lavAngrebUdstyr(slagArk, slagInfo, roedTroeje);
  const staaUdstyr = lavAngrebUdstyr(billede, { antal: 1, kolonner: 1, cw: W, ch: H, fod: info.fod, hoejde: info.hoejde }, roedTroeje);
  const farver = FARVER.map((f, i) => {
    const kilde = i === 0 ? billede : farvRoedOm(billede, BLAA_HUE, [NY.fjer, NY.troeje]);
    const lav = (c) => ({ normal: c, ramt: roedTone(c) });
    return {
      overkrop: lav(overkropAf(kilde)),
      benBag: lav(klipFra(kilde, NY.benBag)),
      benFor: lav(klipFra(kilde, NY.benFor)),
      slag: i === 0 ? slagArk : farvRoedOm(slagArk, BLAA_HUE, helt(slagArk)),
    };
  });
  return { info, slagInfo, farver, k: RIDDER_HOEJDE / info.hoejde, guld: staaUdstyr.guld, slagGuld: slagUdstyr.guld,
    krop: slagUdstyr.krop.map((m) => ({ dx: m.dx * info.hoejde / RIDDER_HOEJDE, dy: m.dy * info.hoejde / RIDDER_HOEJDE })) };
}
// et ben, der drejer om hoften (koordinater i billedet)
function tegnNyDel(ctx, billede, led, vinkel) {
  ctx.save();
  ctx.translate(led.x, led.y);
  ctx.rotate(vinkel);
  ctx.drawImage(billede, -led.x, -led.y);
  ctx.restore();
}
// I slaget lægger han sig forover, så den forreste skulderplade ville hænge i luften – den udelades der
const NY_RUSTNING_SLAG = { ...NY.rustning, skulder: NY.rustning.skulder.slice(1) };
function tegnNyUdstyr(ctx, har, farve, slag = false) {
  if (har('rustning')) tegnRustning(ctx, farve, slag ? NY_RUSTNING_SLAG : NY.rustning);
  if (har('skjold')) tegnSkjold(ctx, farve, NY.skjold);
}
function tegnNyRidder(ctx, figurer, s, v, farve) {
  const ny = figurer.ny, f = ny.farver[s.slot], fod = ny.info.fod;
  const har = (id) => s.opgraderinger.includes(id);
  const ramt = s.ramtT < 0.18;
  const hent = (del) => (ramt ? del.ramt : del.normal);
  const tid = v.gangTid, gaa = v.gaarMaengde, iLuften = s.y > 0.02;
  const hoften = (fod.y - NY.hofte) * ny.k;   // hoftens højde over fødderne i tegningens pixels

  // Død: video af den nye ridder – og så bliver han liggende, indtil næste runde starter
  if (v.ko > 0 && ny.doed) {
    tegnArkBillede(ctx, ny.doed.ark[s.slot], ny.doed.info, Math.floor(v.ko * ny.doed.info.fps));
    return;
  }
  ctx.save();
  if (v.ko > 0) ctx.rotate(Math.min(1, v.ko / 0.5) * 1.45);   // (hvis videoen mangler: fald bagover)
  if (s.undvigT >= 0) {
    const a = Math.min(1, s.undvigT / 0.35);
    const midt = RIDDER_HOEJDE * 0.45;
    ctx.translate(0, -midt);
    ctx.rotate(-v.undvigRetning * a * Math.PI * 2);
    ctx.translate(0, midt - Math.sin(a * Math.PI) * 0.15 * RIDDER_HOEJDE);
  }
  const svaj = Math.sin(tid * 9) * gaa;
  const op = -Math.abs(Math.sin(tid * 9)) * 14 * gaa;

  // i billedets koordinater med fødderne i origo
  const iBilledet = () => { ctx.scale(ny.k, ny.k); ctx.translate(-fod.x, -fod.y); };
  const overkrop = (vinkel) => {
    ctx.save();
    ctx.translate(fod.x, NY.hofte); ctx.rotate(vinkel); ctx.translate(-fod.x, -NY.hofte);
    ctx.drawImage(hent(f.overkrop), 0, 0);
    if (har('svaerd')) ctx.drawImage(ny.guld, 0, 0, ny.guld.width, NY.hofte, 0, 0, ny.guld.width, NY.hofte);   // guldklinge
    tegnNyUdstyr(ctx, har, farve);
    ctx.restore();
  };

  if (har('hest')) {
    const p = tid * 11;
    const hop = -Math.abs(Math.sin(p)) * 30 * gaa;
    const vip = iLuften ? 0.12 : Math.sin(p + 1.2) * 0.07 * gaa;
    ctx.save();
    ctx.translate(0, hop);
    ctx.translate(0, RYTTER_LOEFT * 0.5);
    ctx.rotate(vip);
    ctx.translate(0, -RYTTER_LOEFT * 0.5);
    tegnHest(ctx, figurer.hest, tid, gaa, iLuften);
    // rytteren: hans hofte i sadlen
    ctx.translate(0, -(HEST.fod - HEST.sadel.y) + hoften - 10);
    iBilledet();
    tegnNyDel(ctx, hent(f.benFor), NY.ledFor, 1.15);
    overkrop(slagKrop(s.slagT) * 1.4);
    ctx.restore();
  } else if (s.slagT >= 0) {
    // Slaget: video af den nye ridder, der svinger sværdet
    const info = ny.slagInfo;
    const andel = s.slagT / (s.slagVarighed || 0.75);
    const nr = Math.max(0, Math.min(info.antal - 1, Math.floor(andel * info.antal)));
    tegnArkBillede(ctx, f.slag, info, nr, ramt);
    if (har('svaerd')) tegnArkBillede(ctx, ny.slagGuld, info, nr);
    const krop = ny.krop[info.billeder ? info.billeder[nr] : nr] || { dx: 0, dy: 0 };
    ctx.save();
    iBilledet();
    ctx.translate(krop.dx, krop.dy);
    tegnNyUdstyr(ctx, har, farve, true);
    ctx.restore();
  } else {
    const benVinkel = iLuften ? 0.55 : svaj * 0.4;
    iBilledet();
    tegnNyDel(ctx, hent(f.benBag), NY.ledBag, iLuften ? 0.5 : -benVinkel);
    tegnNyDel(ctx, hent(f.benFor), NY.ledFor, iLuften ? -0.6 : benVinkel);
    ctx.translate(0, op / ny.k);
    overkrop(0);
  }
  ctx.restore();
}

// Udstyret i slag-videoen (beregnes én gang ud fra billederne):
//  krop: hvor meget kroppen har flyttet sig i hvert billede i forhold til det første (som passer med tegningen)
//        – findes ud fra ridderens blå trøje. Måles i tegningens pixels, så rustning og skjold kan følge med.
//  guld: et lag med kun klingen, farvet guld (til det bedre sværd)
const blaaTroeje = (p, i) => p[i + 3] > 200 && p[i + 2] > 150 && p[i + 2] > p[i] + 50 && p[i + 2] > p[i + 1] + 15;
const roedTroeje = (p, i) => p[i + 3] > 200 && p[i] > 70 && p[i] > p[i + 1] * 1.8 && p[i] > p[i + 2] * 1.8;
// antal forskellige billeder i et ark (nogle videoer viser hvert billede to gange – det gemmes kun én gang)
const arkAntal = (info) => (info.billeder ? Math.max(...info.billeder) + 1 : info.antal);
function lavAngrebUdstyr(ark, info, erTroeje = blaaTroeje) {
  const W = ark.width, H = ark.height;
  const g = lavLaerred(W, H).getContext('2d', { willReadFrequently: true });
  g.drawImage(ark, 0, 0);
  const alt = g.getImageData(0, 0, W, H), p = alt.data;
  const guld = lavLaerred(W, H);
  const gg = guld.getContext('2d');
  const gd = gg.createImageData(W, H);
  const k = RIDDER_HOEJDE / info.hoejde;
  const krop = [];
  const { cw, ch } = info;
  const lys = (i) => (p[i] + p[i + 1] + p[i + 2]) / 3;
  for (let f = 0; f < arkAntal(info); f++) {
    const ox = (f % info.kolonner) * cw, oy = Math.floor(f / info.kolonner) * ch;
    // trøjen: lyseblå (den gamle ridder) eller mørkerød (den nye) mellem hovedet og benene
    const xs = []; let top = Infinity, bund = -Infinity;
    for (let y = Math.round(info.fod.y - 0.72 * info.hoejde); y < info.fod.y - 0.2 * info.hoejde; y++) {
      let n = 0;
      for (let x = 0; x < cw; x++) {
        const i = ((oy + y) * W + ox + x) * 4;
        if (erTroeje(p, i)) { xs.push(x); n++; }
      }
      if (n >= 3) { top = Math.min(top, y); bund = Math.max(bund, y); }
    }
    xs.sort((a, b) => a - b);
    krop.push({ x: xs.length ? xs[xs.length >> 1] : 0, y: isFinite(top) ? (top + bund) / 2 : 0 });
    // klingen: helt neutral grå og lys (rød = grøn = blå – hud og ansigt er varmere), lang og smal, over fødderne
    const glat = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = ((oy + y) * W + ox + x) * 4;
      if (p[i + 3] > 200 && lys(i) >= 120 && Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) <= 6) glat[y * cw + x] = 1;
    }
    const set = new Uint8Array(cw * ch); let bedst = null, bedstLaengde = 0;
    for (let s0 = 0; s0 < cw * ch; s0++) {
      if (!glat[s0] || set[s0]) continue;
      const px = [], stak = [s0]; set[s0] = 1; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
      while (stak.length) {
        const q = stak.pop(); px.push(q); const x = q % cw, y = (q / cw) | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const n of [q - 1, q + 1, q - cw, q + cw]) if (n >= 0 && n < cw * ch && glat[n] && !set[n]) { set[n] = 1; stak.push(n); }
      }
      const laengde = Math.hypot(x1 - x0, y1 - y0);
      const midtY = (y0 + y1) / 2;
      if (px.length >= 40 && laengde >= 0.18 * info.hoejde && laengde * laengde / px.length >= 4 && midtY < info.fod.y - 0.2 * info.hoejde && laengde > bedstLaengde) { bedst = px; bedstLaengde = laengde; }
    }
    if (bedst) {
      // klingen + dens lyse kant lige udenom
      const med = new Uint8Array(cw * ch);
      for (const q of bedst) med[q] = 1;
      for (const q of bedst) for (const n of [q - 1, q + 1, q - cw, q + cw, q - cw - 1, q - cw + 1, q + cw - 1, q + cw + 1]) {
        if (n < 0 || n >= cw * ch || med[n]) continue;
        const i = ((oy + ((n / cw) | 0)) * W + ox + (n % cw)) * 4;
        if (p[i + 3] > 120 && lys(i) > 95 && Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) < 35) med[n] = 2;
      }
      for (let q = 0; q < cw * ch; q++) {
        if (!med[q]) continue;
        const i = ((oy + ((q / cw) | 0)) * W + ox + (q % cw)) * 4, l = lys(i);
        gd.data[i] = Math.min(255, 70 + l * 0.85);
        gd.data[i + 1] = Math.min(255, 40 + l * 0.72);
        gd.data[i + 2] = Math.min(255, l * 0.25);
        gd.data[i + 3] = p[i + 3];
      }
    }
  }
  gg.putImageData(gd, 0, 0);
  const forst = krop[0];
  return { guld, krop: krop.map((m) => ({ dx: (m.x - forst.x) * k, dy: (m.y - forst.y) * k })) };
}

// Ét billede fra videoen. andel: 0 = starten af slaget, 1 = slutningen.
// Ridderen i videoen er skaleret, så han er lige så høj som den tegnede ridder, og står på samme fødder.
function tegnAngreb(ctx, ark, info, andel, ramt) {
  tegnArkBillede(ctx, ramt ? ark.ramt : ark.normal, info, Math.floor(andel * info.antal));
}

// Ét billede fra et billedark (fra en video): skaleret, så ridderen er lige så høj som den tegnede,
// og med fødderne samme sted
let ramtLaerred = null;
// Blodet fra et slag. t = sekunder siden slaget; til sidst bliver det sidste billede (pletterne på jorden) stående.
// (0, 0) er på jorden under ridderen, og blodet flyver mod højre. loeft = hvor højt oppe han blev ramt (i et hop).
export function blodPaaJorden(figurer, t) { return t * figurer.blod.info.fps >= figurer.blod.info.jord; }
export function tegnBlod(ctx, figurer, t, loeft = 0) {
  const { ark, info } = figurer.blod;
  const i = Math.floor(t * info.fps);
  ctx.save();
  ctx.translate(0, -loeft * Math.max(0, 1 - i / info.jord));
  tegnArkBillede(ctx, ark, info, i);
  ctx.restore();
}

function tegnArkBillede(ctx, ark, info, i, ramt = false) {
  i = Math.max(0, Math.min(info.antal - 1, i));
  if (info.billeder) i = info.billeder[i];
  const sx = (i % info.kolonner) * info.cw, sy = Math.floor(i / info.kolonner) * info.ch;
  const k = RIDDER_HOEJDE / info.hoejde;
  let kilde = ark, kx = sx, ky = sy;
  if (ramt) {
    // rød tone, når han bliver ramt
    if (!ramtLaerred || ramtLaerred.width < info.cw || ramtLaerred.height < info.ch) ramtLaerred = lavLaerred(info.cw, info.ch);
    const g = ramtLaerred.getContext('2d');
    g.globalCompositeOperation = 'copy';
    g.drawImage(ark, sx, sy, info.cw, info.ch, 0, 0, info.cw, info.ch);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,40,20,0.55)';
    g.fillRect(0, 0, info.cw, info.ch);
    kilde = ramtLaerred; kx = 0; ky = 0;
  }
  ctx.save();
  ctx.scale(k, k);
  ctx.drawImage(kilde, kx, ky, info.cw, info.ch, -info.fod.x, -info.fod.y, info.cw, info.ch);
  ctx.restore();
}

function tegnOverkrop(ctx, dele, ramt, slagT, har, farve) {
  const o = dele.overkrop;
  ctx.save();
  ctx.translate(o.led.x - FOD.x, o.led.y - FOD.y);
  ctx.rotate(slagKrop(slagT));
  ctx.translate(-o.led.x, -o.led.y); // herfra: tegningens egne koordinater
  // sværdet med hænderne drejer om grebet. Det tegnes BAG ridderen, så det går bag om hovedet,
  // når han hugger, og kommer frem foran ham.
  const sv = dele.svaerd;
  ctx.save();
  ctx.translate(sv.led.x, sv.led.y);
  ctx.rotate(slagSvaerd(slagT));
  ctx.translate(-sv.led.x, -sv.led.y);
  if (har('svaerd')) tegnBedreSvaerd(ctx);
  ctx.drawImage(ramt ? sv.ramt : sv.normal, sv.x, sv.y);
  if (har('svaerd')) tegnGuldParer(ctx);
  ctx.restore();
  ctx.drawImage(ramt ? o.ramt : o.normal, o.x, o.y);
  if (har('rustning')) tegnRustning(ctx, farve);
  if (har('skjold')) tegnSkjold(ctx, farve);
  ctx.restore();
}

function svaerdRetning() {
  const { greb, spids } = SVAERD;
  const dx = spids.x - greb.x, dy = spids.y - greb.y;
  const l = Math.hypot(dx, dy);
  return { l, ux: dx / l, uy: dy / l, nx: -dy / l, ny: dx / l };
}

// Bedre sværd: en længere guldklinge bag det tegnede sværd
function tegnBedreSvaerd(ctx) {
  const { greb } = SVAERD;
  const { l, ux, uy, nx, ny } = svaerdRetning();
  const lang = l * 1.35, b = 30;
  ctx.save();
  const grad = ctx.createLinearGradient(greb.x + nx * b, greb.y + ny * b, greb.x - nx * b, greb.y - ny * b);
  grad.addColorStop(0, '#fff6c0'); grad.addColorStop(0.5, '#ffd34d'); grad.addColorStop(1, '#b8860b');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(greb.x + nx * b, greb.y + ny * b);
  ctx.lineTo(greb.x + ux * lang * 0.85 + nx * b * 0.8, greb.y + uy * lang * 0.85 + ny * b * 0.8);
  ctx.lineTo(greb.x + ux * lang, greb.y + uy * lang);
  ctx.lineTo(greb.x + ux * lang * 0.85 - nx * b * 0.8, greb.y + uy * lang * 0.85 - ny * b * 0.8);
  ctx.lineTo(greb.x - nx * b, greb.y - ny * b);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}
function tegnGuldParer(ctx) {
  const { greb } = SVAERD;
  const { nx, ny } = svaerdRetning();
  ctx.save();
  ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(greb.x - 3, greb.y - 38, 80, 18, Math.atan2(ny, nx), 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Skjoldet sidder foran brystet (fremad = venstre på tegningen)
function tegnSkjold(ctx, farve, pos = { x: 1045, y: 445, s: 1 }) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(pos.s, pos.s);
  ctx.beginPath();
  ctx.moveTo(-95, -115);
  ctx.lineTo(95, -115);
  ctx.quadraticCurveTo(100, 40, 0, 135);
  ctx.quadraticCurveTo(-100, 40, -95, -115);
  ctx.closePath();
  ctx.fillStyle = farve.css;
  ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = '#e8b830'; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#3a2a00'; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fillRect(-14, -95, 28, 190);
  ctx.fillRect(-70, -45, 140, 28);
  ctx.restore();
}

function afrundetFirkant(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const RUSTNING_GAMMEL = {
  skulder: [[1062, 322, 52], [1172, 330, 48]],
  baelte: { x: 1040, y: 505, w: 140, h: 48, r: 10 }, maerke: { x: 1095, y: 512, w: 30, h: 34 }, streg: 5,
};
function tegnRustning(ctx, farve, R = RUSTNING_GAMMEL) {
  ctx.save();
  ctx.lineWidth = R.streg; ctx.strokeStyle = '#222';
  const metal = (x0, y0, x1, y1) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#f0f3f6'); g.addColorStop(0.5, '#a9b2bc'); g.addColorStop(1, '#6b7580');
    return g;
  };
  // skulderplader
  for (const [x, y, r] of R.skulder) {
    ctx.fillStyle = metal(x - r, y - r, x + r, y + r);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.23, r * 0.9, r * 0.5, 0, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // bælte med plader
  const b = R.baelte, m = R.maerke;
  ctx.fillStyle = metal(b.x, b.y - 5, b.x + b.w, b.y + b.h + 7);
  afrundetFirkant(ctx, b.x, b.y, b.w, b.h, b.r);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = farve.css;
  ctx.fillRect(m.x, m.y, m.w, m.h);
  ctx.strokeRect(m.x, m.y, m.w, m.h);
  ctx.restore();
}

// skinner på benene
function tegnRustningBen(ctx, har, vinkel) {
  if (!har) return;
  ctx.save();
  ctx.lineWidth = 4; ctx.strokeStyle = '#222';
  const led = DELE.benFor.led;
  ctx.translate(led.x - FOD.x, led.y - FOD.y);
  ctx.rotate(vinkel);
  const g = ctx.createLinearGradient(-30, 0, 30, 0);
  g.addColorStop(0, '#eef1f4'); g.addColorStop(1, '#7c8690');
  ctx.fillStyle = g;
  afrundetFirkant(ctx, -28, 120, 52, 95, 12);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Den hvide bue, når sværdet svinges over hovedet og ned foran.
// Samme koordinater som tegnRidder, men IKKE spejlet: +x = fremad.
export function tegnHug(ctx, t, bedre, hest) {
  if (t < 0.12 || t > 0.32) return;
  const a = (t - 0.12) / 0.2;
  const gx = -(SVAERD_DEL.led.x - FOD.x), gy = SVAERD_DEL.led.y - FOD.y + (hest ? RYTTER_LOEFT : 0);
  const r = svaerdRetning().l * (bedre ? 1.4 : 1.05);
  ctx.save();
  ctx.globalAlpha = (1 - a) * 0.85;
  ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(gx, gy, r, -1.9 + a * 0.5, -1.9 + Math.min(1, a * 2.2) * 2.4);
  ctx.stroke();
  ctx.restore();
}

// ---------- baggrunden ----------
// skarpe billede (IMG_3575.JPG, 1913×1074) og videoen, hvor porten går op (Video.mov, 568×320),
// er den samme tegning. Alle mål er i det skarpe billedes pixels; videoen lægges ovenpå i samme størrelse.
const PORTE_SKARP = [
  { x0: 265, x1: 343, top: 680, bund: 810, side: -1 },   // rød borg
  { x0: 1587, x1: 1665, top: 675, bund: 805, side: 1 },  // blå borg
];
const PORTE_VIDEO = { roed: 87.5, blaa: 484.5, jord: 240 };   // portenes midte og jorden i videoen
const SKALA_VIDEO = (1626 - 304) / (PORTE_VIDEO.blaa - PORTE_VIDEO.roed);
export const BAGGRUND = {
  w: 1913, h: 1074,
  porte: PORTE_SKARP,
  midt: (304 + 1626) / 2,                // midt mellem portene
  pxPrPort: 1626 - 304,                  // afstanden mellem portene
  jord: 808,                             // portenes tærskel
  frem: 45,                              // ridderne kæmper lidt længere fremme: ude på vindebroen
  portHoejde: 130,
  video: { s: SKALA_VIDEO, x: 304 - PORTE_VIDEO.roed * SKALA_VIDEO, y: 808 - PORTE_VIDEO.jord * SKALA_VIDEO },
};

// egen åbne port med vindebroen, taget fra det sidste billede i hans video (Video.mov).
// Den lægges oven på det skarpe billede med bløde kanter, så den lukkede trædør er helt væk.
// Masken er i videoens pixels: buen om porthullet og vindebroen, der ligger på jorden.
const PORT_MASKER = [
  { bue: { midt: 87.5, halv: 13, top: 199, bund: 241 },
    bro: [[74, 238], [105, 238], [122, 268], [121, 286], [86, 286], [83, 262]] },   // rød
  { bue: { midt: 484.5, halv: 13, top: 197, bund: 240 },
    bro: [[472, 238], [506, 238], [494, 262], [491, 286], [454, 286], [452, 268]] }, // blå
];
function lavAabenPort(baggrund, m) {
  const { ark, info } = baggrund, v = BAGGRUND.video, BLOED = 2;    // bløde kanter: 2 video-pixels
  const xs = [m.bue.midt - m.bue.halv, m.bue.midt + m.bue.halv, ...m.bro.map((p) => p[0])];
  const ys = [m.bue.top, m.bue.bund, ...m.bro.map((p) => p[1])];
  const x0 = Math.min(...xs) - BLOED * 2, x1 = Math.max(...xs) + BLOED * 2;
  const y0 = Math.min(...ys) - BLOED * 2, y1 = Math.max(...ys) + BLOED * 2;
  // i det skarpe billedes pixels
  const X = Math.floor(v.x + x0 * v.s), Y = Math.floor(v.y + y0 * v.s);
  const W = Math.ceil((x1 - x0) * v.s), H = Math.ceil((y1 - y0) * v.s);
  const c = lavLaerred(W, H);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  const i = info.antal - 1;
  g.drawImage(ark, (i % info.kolonner) * info.cw + x0, Math.floor(i / info.kolonner) * info.ch + y0, x1 - x0, y1 - y0, 0, 0, W, H);
  // masken
  const mc = lavLaerred(W, H);
  const mg = mc.getContext('2d', { willReadFrequently: true });
  mg.setTransform(v.s, 0, 0, v.s, -x0 * v.s, -y0 * v.s);
  mg.fillStyle = '#fff';
  const r = m.bue.halv;
  mg.beginPath();
  mg.moveTo(m.bue.midt - r, m.bue.bund);
  mg.lineTo(m.bue.midt - r, m.bue.top + r);
  mg.arc(m.bue.midt, m.bue.top + r, r, Math.PI, 0);
  mg.lineTo(m.bue.midt + r, m.bue.bund);
  mg.closePath();
  mg.fill();
  mg.beginPath();
  m.bro.forEach(([x, y], k) => (k ? mg.lineTo(x, y) : mg.moveTo(x, y)));
  mg.closePath();
  mg.fill();
  const maske = sloerAlfa(mg.getImageData(0, 0, W, H), Math.round(BLOED * v.s));
  const d = g.getImageData(0, 0, W, H);
  // ×2: helt dækkende ud til maskens kant (så intet af trædøren kan ses), og blødt udenfor
  for (let k = 3; k < d.data.length; k += 4) d.data[k] = Math.min(255, maske[k >> 2] * 2);
  g.putImageData(d, 0, 0);
  return { billede: c, x: X, y: Y };
}
// Blød kant på masken: boks-slør på alfa, to gange (vandret og lodret, med løbende summer)
function sloerAlfa(data, R) {
  const W = data.width, H = data.height;
  let a = new Float32Array(W * H);
  for (let k = 0; k < W * H; k++) a[k] = data.data[k * 4 + 3];
  const slør = (src, n, m, idx) => {      // n linjer af længde m; idx(linje, pos) → indeks
    const ud = new Float32Array(W * H), sum = new Float32Array(m + 1);
    for (let l = 0; l < n; l++) {
      for (let p = 0; p < m; p++) sum[p + 1] = sum[p] + src[idx(l, p)];
      for (let p = 0; p < m; p++) {
        const fra = Math.max(0, p - R), til = Math.min(m, p + R + 1);
        ud[idx(l, p)] = (sum[til] - sum[fra]) / (2 * R + 1);
      }
    }
    return ud;
  };
  for (let gang = 0; gang < 2; gang++) {
    a = slør(a, H, W, (y, x) => y * W + x);
    a = slør(a, W, H, (x, y) => y * W + x);
  }
  return a;
}

// Tegn baggrunden. ctx står i det skarpe billedes pixels.
// andel: 0 = porten er lukket, under 1 = portens video kører, 1 = videoen er færdig (skarpt billede, åben port)
export function tegnBaggrund(ctx, baggrund, andel) {
  if (andel < 1) {
    const { ark, info } = baggrund;
    const i = Math.max(0, Math.min(info.antal - 1, Math.floor(andel * info.antal)));
    const v = BAGGRUND.video;
    ctx.drawImage(ark, (i % info.kolonner) * info.cw, Math.floor(i / info.kolonner) * info.ch, info.cw, info.ch,
      v.x, v.y, info.cw * v.s, info.ch * v.s);
    return;
  }
  ctx.drawImage(baggrund.skarp, 0, 0);
  for (const p of baggrund.porte) ctx.drawImage(p.billede, p.x, p.y);
}

// ---------- borgenes skygger ----------
// Hvor mørkt er græsset lige under ridderens fødder? Måles én gang på det skarpe billede:
// for hver vandret pixel sammenlignes græsset der, hvor ridderne kæmper, med det lyseste græs.
function lavSkygge(skarp) {
  const W = skarp.width, BAAND = 24, Y = BAGGRUND.jord + BAGGRUND.frem - BAAND / 2;
  const c = lavLaerred(W, BAAND);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(skarp, 0, Y, W, BAAND, 0, 0, W, BAAND);
  const p = g.getImageData(0, 0, W, BAAND).data;
  const lys = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    let sum = 0;
    for (let y = 0; y < BAAND; y++) { const k = (y * W + x) * 4; sum += 0.3 * p[k] + 0.59 * p[k + 1] + 0.11 * p[k + 2]; }
    lys[x] = sum / BAAND;
  }
  // græs i sol = ingen skygge (det lyseste græs, men ikke de allerlyseste pletter)
  const sorteret = Array.from(lys).sort((a, b) => a - b);
  const normal = sorteret[Math.floor(sorteret.length * 0.85)];
  const moerke = new Float32Array(W);
  const R = 12;
  for (let x = 0; x < W; x++) {
    let sum = 0, n = 0;
    for (let d = -R; d <= R; d++) { const xx = x + d; if (xx >= 0 && xx < lys.length) { sum += lys[xx]; n++; } }
    moerke[x] = Math.max(0, Math.min(0.35, ((normal - sum / n) / normal) * 0.8));  // "lidt mørke"
  }
  return moerke;
}
