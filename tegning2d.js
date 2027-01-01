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
  overkrop: { x: 945, y: 50, w: 460, h: 550, led: { x: 1108, y: 548 } },
};
// Benene klippes ud i lår, underben og fod med led i hofte, knæ og ankel, så ridderen kan bøje knæene.
// Klippet følger stregen rundt om hver del – så følger hele foden med sit eget ben.
// forrest = benet til venstre på tegningen, bagest = benet til højre. saal = punkter under foden.
// baekken = det øverste af bukserne, der bliver siddende på overkroppen, når benene svinger.
export const BEN = {
  bund: 791, talje: 557, loeft: 34,
  baekken: [[1084, 553], [1168, 553], [1164, 572], [1154, 588], [1140, 594], [1118, 590], [1100, 584], [1089, 572]],
  forrest: {
    hofte: { x: 1106, y: 566 }, knae: { x: 1036, y: 633 }, ankel: { x: 1058, y: 752 }, tyk: 17,
    saal: [[998, 787], [1030, 791], [1084, 780]],
    laar: [[1084, 553], [1106, 550], [1122, 562], [1122, 584], [1104, 592], [1088, 606], [1064, 636], [1060, 650], [1056, 662], [1012, 664], [1005, 640], [1010, 618], [1025, 604], [1045, 598], [1070, 578], [1082, 562]],
    skinne: [[1024, 609], [1038, 604], [1056, 602], [1061, 608], [1062, 660], [1064, 690], [1076, 730], [1080, 752], [1038, 754], [1032, 730], [1018, 690], [1018, 664], [1008, 655], [1008, 630]],
    fod: [[1036, 750], [1060, 749], [1080, 746], [1086, 765], [1089, 777], [1084, 784], [1050, 795], [1000, 795], [992, 786], [1000, 768], [1016, 754]],
  },
  bagest: {
    hofte: { x: 1146, y: 566 }, knae: { x: 1134, y: 643 }, ankel: { x: 1162, y: 748 }, tyk: 20,
    saal: [[1094, 787], [1130, 790], [1194, 775]],
    laar: [[1120, 550], [1172, 548], [1171, 590], [1164, 625], [1162, 660], [1150, 673], [1112, 671], [1105, 650], [1112, 630], [1120, 612], [1124, 592], [1118, 586]],
    skinne: [[1114, 628], [1128, 616], [1145, 614], [1156, 624], [1161, 645], [1160, 680], [1168, 700], [1182, 725], [1189, 747], [1139, 750], [1125, 725], [1113, 700], [1110, 670], [1106, 650]],
    fod: [[1137, 747], [1160, 744], [1188, 744], [1192, 760], [1199, 775], [1190, 781], [1140, 794], [1098, 792], [1090, 785], [1097, 768], [1110, 755]],
  },
};
// Sværdet med hænderne klippes ud for sig, så det kan svinges over hovedet
const SVAERD_OMRAADE = [[1262, 90], [1405, 90], [1405, 490], [1196, 490], [1196, 372], [1186, 372], [1186, 318], [1262, 248]];
const SVAERD_DEL = { x: 1186, y: 90, w: 219, h: 400, led: { x: 1262, y: 400 } };
const SVAERD = { greb: { x: 1268, y: 392 }, spids: { x: 1372, y: 122 } };

const HEST = { x: 38, y: 22, w: 810, h: 730, fod: 748, sadel: { x: 520, y: 262 } };
// Hestens ben klippes fri, så de kan svinge, når den løber (to forben og to bagben sammen).
// bredere: forneden (fra y = fra) er benet bredere, så hele hoven kommer med.
// snit: hvor benet skæres fra kroppen; led: hvor benet drejer (lidt over snittet, inde under kroppen).
const HESTE_BEN = {
  foran: { x0: 268, x1: 412, snit: 492, led: { x: 342, y: 470 }, bredere: { x1: 422, fra: 600 } },
  bagved: { x0: 636, x1: 775, snit: 545, led: { x: 705, y: 520 }, bredere: { x1: 783, fra: 626 } },
};
// Hestens hvide sokker ligner papir og blev klippet væk, så hoven hang løst. De steder beholdes.
const HVIDE_SOKKER = [
  [[719, 683], [742, 690], [741, 698], [728, 712], [726, 725], [703, 725], [692, 718], [707, 699], [714, 688]],
  [[758, 686], [772, 683], [769, 700], [758, 695]],
];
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
  for (const sok of HVIDE_SOKKER) {
    g.save();
    polygonSti(g, sok, 0, 0);
    g.clip();
    g.drawImage(img, 0, 0);
    g.restore();
  }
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
// ---------- video "KÆMP!", der kommer efter "Runde 1" ----------
// Klippet ud af det grønne. Hvert billede ligger i arket som [x, y, b, h] og skal stå på [x, y, b, h] i videoen.
export async function hentKaemp() {
  const [data, info] = await Promise.all([
    fetch('billeder/kaemp-ark.webp').then((r) => r.blob()),
    fetch('billeder/kaemp-ark.json').then((r) => r.json()),
  ]);
  let nr = 0;
  const kaemp = {
    info, ark: null,
    klang: info.klang / info.fps,          // her rammer sværdene hinanden (sekunder)
    // Arket fylder meget, når det er pakket ud. Det bliver gjort klar, mens porten går op, så videoen
    // ikke hakker, og smidt væk igen, når videoen er færdig.
    async goerKlar() {
      const min = ++nr;
      const ark = await (window.createImageBitmap ? createImageBitmap(data) : hentBillede(URL.createObjectURL(data)));
      if (min === nr && !kaemp.ark) kaemp.ark = ark; else if (ark.close) ark.close();
    },
    slip() { nr++; if (kaemp.ark && kaemp.ark.close) kaemp.ark.close(); kaemp.ark = null; },
  };
  return kaemp;
}
export function tegnKaemp(ctx, kaemp, t, W, H) {
  const { ark, info } = kaemp;
  const nr = info.billeder[Math.floor(t * info.fps)];
  if (!ark || nr === undefined || nr < 0) return;
  // fylder hele skærmen, men aldrig så meget, at bogstaverne ryger ud over kanten
  const s = Math.min(Math.max(W / info.w, H / info.h), W / (info.w * 0.8));
  const [sx, sy, sb, sh, x, y, b, h] = info.felter[nr];
  const x0 = (W - info.w * s) / 2, y0 = info.h * s >= H ? (H - info.h * s) / 2 : H - info.h * s;
  ctx.drawImage(ark, sx, sy, sb, sh, x0 + x * s, y0 + y * s, b * s, h * s);
}

export async function lavFigurer() {
  const [tegning, skarp, baggrundArk, baggrundInfo, angrebArk, angrebInfo, doedArk, doedInfo, nyBillede, nyInfo, nySlagArk, nySlagInfo, nyDoedArk, nyDoedInfo, nyDoedFjer, blodArk, blodInfo, aandeArk, aandeInfo, nyAandeArk, nyAandeInfo,
    avArk, avInfo, nyAvArk, nyAvInfo, splatArk, splatInfo, saaretBillede, nySaaretBillede, hovedSpor,
    slagSaar, avSaar, nySlagSaar, nyAvSaar, skBillede, skInfo, skSkydArk, skSkydInfo, skDoedArk, skDoedInfo, skPil] = await Promise.all([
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
    // video af den gamle ridder, der dør ("blå død")
    hentBillede('billeder/ridder-fald.png'),
    fetch('billeder/ridder-fald.json').then((r) => r.json()),
    // nye ridder (IMG_3578) og hans video, hvor ridderen svinger sværdet (swing.mp4)
    hentBillede('billeder/ridder-ny.png'),
    fetch('billeder/ridder-ny.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-slag.png'),
    fetch('billeder/ridder-ny-slag.json').then((r) => r.json()),
    // video af den nye ridder, der dør ("rød død"): hovedet ryger af, og han falder om
    hentBillede('billeder/ridder-ny-fald.png'),
    fetch('billeder/ridder-ny-fald.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-fald-fjer.png'),   // hvor fjeren og trøjen er i hvert billede
    // video af blodet ("Blod"): det sprøjter ud, falder og bliver liggende på jorden
    hentBillede('billeder/blod-ark.png'),
    fetch('billeder/blod-ark.json').then((r) => r.json()),
    // to videoer af ridderne, der trækker vejret, når de står stille
    hentBillede('billeder/ridder-aander.png'),
    fetch('billeder/ridder-aander.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-aander.png'),
    fetch('billeder/ridder-ny-aander.json').then((r) => r.json()),
    // to videoer "av": ridderne tager skade
    hentBillede('billeder/ridder-av.png'),
    fetch('billeder/ridder-av.json').then((r) => r.json()),
    hentBillede('billeder/ridder-ny-av.png'),
    fetch('billeder/ridder-ny-av.json').then((r) => r.json()),
    // video "splat": mere blod, når ridderen har under 15 liv
    hentBillede('billeder/splat-ark.png'),
    fetch('billeder/splat-ark.json').then((r) => r.json()),
    // sådan ser de ud, når de er hårdt såret: billede af den gamle (gammel-saaret.jpeg)
    // og det første billede i den nye ridders dødsvideo
    hentBillede('billeder/ridder-saaret.png'),
    hentBillede('billeder/ridder-ny-saaret.png'),
    fetch('billeder/saaret-hoved.json').then((r) => r.json()),
    // sårene på bryst og arme, lagt til rette for hvert billede i slagene og i skaden
    hentBillede('billeder/ridderangreb-saaret.png'),
    hentBillede('billeder/ridder-av-saaret.png'),
    hentBillede('billeder/ridder-ny-slag-saaret.png'),
    hentBillede('billeder/ridder-ny-av-saaret.png'),
    // pilskytte: tegningen og videoerne "skyd" og "skyderens død"
    hentBillede('billeder/skytte.png'),
    fetch('billeder/skytte.json').then((r) => r.json()),
    hentBillede('billeder/skytte-skyd.png'),
    fetch('billeder/skytte-skyd.json').then((r) => r.json()),
    hentBillede('billeder/skytte-fald.png'),
    fetch('billeder/skytte-fald.json').then((r) => r.json()),
    hentBillede('billeder/skytte-pil.png'),
  ]);
  const uden = fjernPapir(tegning);
  const helt = (a) => [{ x: 0, y: 0, w: a.width, h: a.height }];
  const lav = (d, normal) => ({ ...d, normal });
  const lavDele = (kilde) => ({
    overkrop: lav(DELE.overkrop, kunBaekken(fjernPolygon(klip(kilde, DELE.overkrop), DELE.overkrop, SVAERD_OMRAADE), DELE.overkrop, BEN)),
    svaerd: lav(SVAERD_DEL, klipPolygon(kilde, SVAERD_DEL, SVAERD_OMRAADE)),
    ben: lavBen(kilde, BEN),
  });
  const riddere = FARVER.map((f) => {
    const kilde = f.hue === null ? uden : farvOm(uden, f.hue);
    const ark = f.hue === null ? angrebArk : farvOm(angrebArk, f.hue, helt(angrebArk));
    const doed = f.hue === null ? doedArk : farvOm(doedArk, f.hue, helt(doedArk));
    return {
      ...lavDele(kilde),
      angreb: ark,
      doed,
    };
  });
  const hest = lavHest(klip(uden, HEST));
  // udstyret under slaget: hvor kroppen er i hvert billede, og klingen farvet guld
  angrebInfo.udstyr = lavAngrebUdstyr(angrebArk, angrebInfo);
  const baggrund = { ark: baggrundArk, info: baggrundInfo, skarp };
  baggrund.porte = PORT_MASKER.map((m) => lavAabenPort(baggrund, m));
  const ny = lavNyRidder(nyBillede, nyInfo, nySlagArk, nySlagInfo);
  // Hårdt såret: de samme dele klippet ud af det sårede billede, så han også kan gå og slå
  const saaretHel = lavLaerred(uden.width, uden.height);
  saaretHel.getContext('2d').drawImage(saaretBillede, SAARET.gammel.x, SAARET.gammel.y);
  const saaret = FARVER.map((f) => {
    const kilde = f.hue === null ? saaretHel : farvOm(saaretHel, f.hue);
    const saar = (a) => (f.hue === null ? a : farvOm(a, f.hue, helt(a)));
    return { ...lavDele(kilde), hoved: lavSaaretHoved(kilde, SAARET.gammel.kant), slagSaar: saar(slagSaar), avSaar: saar(avSaar) };
  });
  ny.saaret = FARVER.map((f, i) => {
    // på blåt hold bliver fjeren og resterne af trøjen blå – blodet er stadig rødt
    const kilde = i === 0 ? nySaaretBillede : farvMedMaske(nySaaretBillede, BLAA_HUE, lavMaske(nySaaretBillede, SAARET.ny.farves));
    return { ...lavNyDele(kilde), hoved: lavSaaretHoved(kilde, SAARET.ny.kant), slagSaar: nySlagSaar, avSaar: nyAvSaar };
  });
  // skaden ("av") på begge hold: [rød, blå]
  const lavAv = (ark, info, spor, erTroeje, farvet) => ({ info, spor, ark: FARVER.map((f, i) => (farvet[i] ? farvet[i](ark) : ark)), ...lavAngrebUdstyr(ark, info, erTroeje) });
  const av = lavAv(avArk, avInfo, hovedSpor.gammelAv, blaaTroeje, FARVER.map((f) => (f.hue === null ? null : (a) => farvOm(a, f.hue, helt(a)))));
  ny.av = lavAv(nyAvArk, nyAvInfo, hovedSpor.nyAv, roedTroeje, [null, (a) => farvRoedOm(a, BLAA_HUE, helt(a))]);
  // På blåt hold bliver fjeren på hjelmen og trøjen blå. Blodet skal være rødt på begge hold.
  ny.doed = { ark: FARVER.map((f, i) => (i === 0 ? nyDoedArk : farvMedMaske(nyDoedArk, BLAA_HUE, nyDoedFjer))), info: nyDoedInfo };
  // vejrtrækningen på begge hold: [rød, blå]
  ny.aande = { info: nyAandeInfo, ark: FARVER.map((f, i) => (i === 0 ? nyAandeArk
    : farvRoedOm(nyAandeArk, BLAA_HUE, iHvertBillede(nyAandeInfo, [NY.fjer, NY.troeje], nyInfo.fod, nyInfo.hoejde)))) };
  const aande = { info: aandeInfo, ark: FARVER.map((f) => (f.hue === null ? aandeArk
    : farvOm(aandeArk, f.hue, iHvertBillede(aandeInfo, FARVE_OMRAADER, FOD, RIDDER_HOEJDE)))) };
  const skytte = lavSkytte(skBillede, skInfo, { ark: skSkydArk, info: skSkydInfo }, { ark: skDoedArk, info: skDoedInfo }, skPil);
  return { riddere, saaret, av, hovedSpor, hest, aande, baggrund, angrebInfo, doedInfo, ny, skytte,
    blod: { ark: blodArk, info: blodInfo }, splat: { ark: splatArk, info: splatInfo }, skygge: lavSkygge(skarp) };
}

// Områder på tegningen (fjer, trøje …) omregnet til hvert billede i et ark
function iHvertBillede(info, omraader, fod, hoejde) {
  const k = info.hoejde / hoejde, ud = [], LUFT = 8;
  for (let i = 0; i < arkAntal(info); i++) {
    const ox = (i % info.kolonner) * info.cw, oy = Math.floor(i / info.kolonner) * info.ch;
    for (const o of omraader) {
      const x0 = Math.max(0, Math.floor(info.fod.x + (o.x - fod.x) * k - LUFT)), y0 = Math.max(0, Math.floor(info.fod.y + (o.y - fod.y) * k - LUFT));
      const x1 = Math.min(info.cw, Math.ceil(info.fod.x + (o.x + o.w - fod.x) * k + LUFT)), y1 = Math.min(info.ch, Math.ceil(info.fod.y + (o.y + o.h - fod.y) * k + LUFT));
      ud.push({ x: ox + x0, y: oy + y0, w: x1 - x0, h: y1 - y0 });
    }
  }
  return ud;
}

// ---------- vejrtrækning og blink ----------
// Står ridderen helt stille, vises videoen, hvor han trækker vejret. v.stille = sekunder, han har stået stille
// (videoen starter og slutter i samme stilling som tegningen). -1 = han står ikke stille.
function aandeBillede(info, v) {
  return v.stille > 0 ? Math.floor(v.stille * info.fps) % info.antal : -1;
}
// ---------- skade og hårdt såret ----------
// Når ridderen lige er blevet ramt, vises video "av". Er han selv i gang med et slag, vises hele slaget.
// -1 = han er ikke lige blevet ramt.
function avBillede(info, s) {
  const nr = Math.floor(s.ramtT * info.fps);
  if (nr >= info.antal || s.undvigT >= 0 || s.slagT >= 0) return -1;
  return info.billeder ? info.billeder[nr] : nr;
}
// Hårdt såret. x, y: hvor billedet ligger på tegningen. kant: hovedet.
// flyt: så meget sidder det sårede hoved anderledes end det raske.
const SAARET = {
  gammel: {
    x: 930, y: 20, flyt: { x: 0, y: 0 },
    kant: [[951, 94], [971, 80], [1076, 62], [1128, 54], [1216, 96], [1216, 131], [1181, 156], [1184, 171], [1182, 211], [1166, 261], [1142, 261],
      [1136, 292], [1122, 320], [1106, 341], [1086, 360], [1066, 368], [1041, 368], [1016, 360], [991, 341], [978, 311], [956, 286], [948, 206]],
  },
  ny: {
    flyt: { x: 0, y: 0 },
    kant: [[105, 36], [130, 20], [225, 3], [318, 48], [318, 78], [285, 82], [302, 100], [302, 130], [287, 192], [266, 192], [256, 224], [238, 244],
      [206, 256], [172, 258], [140, 250], [114, 224], [103, 172], [103, 110]],
    farves: [   // fjeren og det, der er tilbage af trøjen
      [[205, 0], [320, 0], [320, 95], [262, 95], [205, 40]],
      [[134, 254], [206, 254], [200, 268], [190, 285], [184, 304], [178, 292], [172, 270], [165, 262], [150, 262], [146, 286], [140, 280], [133, 284]],
      [[221, 300], [235, 286], [235, 302], [222, 328], [216, 328]],
      [[106, 366], [128, 372], [165, 375], [198, 378], [178, 413], [138, 413], [120, 402]],
    ],
  },
};
function lavMaske(billede, polygoner) {
  const c = lavLaerred(billede.width, billede.height), g = c.getContext('2d');
  for (const p of polygoner) { polygonSti(g, p, 0, 0); g.fill(); }
  return c;
}
function lavSaaretHoved(kilde, kant) {
  const xs = kant.map((p) => p[0]), ys = kant.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys);
  const normal = klipPolygon(kilde, { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }, kant);
  return { x, y, normal };
}
// Det sårede hoved lægges oven på det raske i en video. spor: [x, y, grader] for billedet (fra saaret-hoved.json).
// Origo er ved ridderens fødder. fod og k: ridderens fødder på tegningen, og hvor meget tegningen skal forstørres.
function tegnSaaretHoved(ctx, hoved, midt, spor, fod, k, flyt) {
  ctx.save();
  ctx.translate(midt[0] + spor[0], midt[1] + spor[1]);
  ctx.rotate(spor[2] * Math.PI / 180);
  ctx.translate(-midt[0], -midt[1]);
  ctx.scale(k, k);
  ctx.drawImage(hoved.normal, hoved.x - fod.x + flyt.x, hoved.y - fod.y + flyt.y);
  ctx.restore();
}
// Hårdt såret og stille: kroppen hæver og sænker sig om hoften i samme takt som i videoen, hvor han trækker vejret
function traekVejret(ctx, info, v, hofteY, hoejde) {
  const nr = aandeBillede(info, v);
  if (nr < 0) return;
  ctx.translate(0, hofteY); ctx.scale(1, 1 - info.hoved[nr] * 1.5 / hoejde); ctx.translate(0, -hofteY);
}

// Øjnene på tegningen: et øjenlåg glider ned over dem. lukket: 0 = åbent, 1 = helt lukket
const OEJNE = {
  farve: ['#a58a73', '#f1cfb0'], streg: 4,
  kanter: [
    [[972, 171], [985, 169], [1000, 172], [1012, 180], [1014, 186], [1008, 190], [997, 191], [985, 188], [976, 180]],
    [[1053, 183], [1062, 176], [1075, 171], [1090, 169], [1104, 170], [1102, 178], [1094, 185], [1082, 189], [1068, 189], [1058, 187]],
  ],
};
function tegnBlink(ctx, oejne, lukket) {
  if (!(lukket > 0)) return;
  for (const kant of oejne.kanter) {
    const xs = kant.map((p) => p[0]), ys = kant.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), h = Math.max(...ys) - y0;
    ctx.save();
    polygonSti(ctx, kant, 0, 0);
    ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, oejne.farve[0]); g.addColorStop(0.6, oejne.farve[1]);
    ctx.fillStyle = g; ctx.strokeStyle = '#1a1512'; ctx.lineWidth = oejne.streg;
    const y = y0 + h * lukket;
    ctx.beginPath();
    ctx.moveTo(x0 - 5, y0 - 5); ctx.lineTo(x1 + 5, y0 - 5); ctx.lineTo(x1 + 5, y - h * 0.15);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + h * 0.15, x0 - 5, y - h * 0.15);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

// ---------- benene: hofte, knæ og ankel ----------
// Overkroppen uden ben: under taljen bliver kun bækkenet tilbage
function kunBaekken(lae, d, m) {
  const hel = lavLaerred(lae.width, lae.height);
  hel.getContext('2d').drawImage(lae, 0, 0);
  const g = lae.getContext('2d');
  g.clearRect(0, m.talje - d.y, lae.width, lae.height);
  g.save();
  polygonSti(g, m.baekken, d.x, d.y);
  g.clip();
  g.drawImage(hel, 0, 0);
  g.restore();
  return lae;
}
function lavBen(kilde, m) {
  const ud = {};
  for (const navn of ['forrest', 'bagest']) {
    ud[navn] = {};
    for (const del of ['laar', 'skinne', 'fod']) {
      const xs = m[navn][del].map((p) => p[0]), ys = m[navn][del].map((p) => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      const normal = klipPolygon(kilde, { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }, m[navn][del]);
      ud[navn][del] = { x, y, normal };
    }
  }
  return ud;
}

// Vinkler: 0 = lige ned, + = fremad (mod venstre på tegningen). Foden: + = tåen op, - = tåen ned.
// Ét gangskridt (to trin) går fra 0 til 1. Ved 0 sættes hælen i jorden foran, derefter går benet bagud
// under kroppen, og til sidst bøjes knæet, mens benet svinges frem igen.
const grader = (liste) => liste.map(([t, v]) => [t, v * Math.PI / 180]);
const GANG = {
  laar: grader([[0, 25], [0.12, 17], [0.3, 1], [0.5, -17], [0.62, -8], [0.75, 17], [0.88, 28]]),
  knae: grader([[0, 5], [0.12, 14], [0.3, 6], [0.5, 16], [0.62, 44], [0.75, 56], [0.88, 24]]),
  fod: grader([[0, 14], [0.12, 0], [0.3, 0], [0.5, -20], [0.62, -40], [0.75, -18], [0.88, 8]]),
};
const LOEB = {
  laar: grader([[0, 34], [0.12, 18], [0.24, -4], [0.36, -25], [0.5, -14], [0.65, 20], [0.8, 50], [0.92, 45]]),
  knae: grader([[0, 16], [0.12, 34], [0.24, 24], [0.36, 14], [0.5, 66], [0.65, 98], [0.8, 74], [0.92, 30]]),
  fod: grader([[0, 8], [0.12, 0], [0.24, -4], [0.36, -34], [0.5, -66], [0.65, -62], [0.8, -20], [0.92, 6]]),
};
// oppe i et hop: det ene knæ trukket op foran, det andet ben bagud
const HOP = {
  forrest: { laar: 1.05, skinne: -0.25, fod: -0.2 },
  bagest: { laar: 0.1, skinne: -1.0, fod: -0.9 },
};
const RIDE = { laar: 1.2, skinne: 0.05, fod: 0.1 };      // til hest: knæet bøjet, foden nedad

// blød kurve gennem punkterne, der går i ring
function kurve(punkter, t) {
  const n = punkter.length;
  t -= Math.floor(t);
  let i = n - 1;
  while (i > 0 && punkter[i][0] > t) i--;
  const p = (j) => punkter[((j % n) + n) % n][1];
  const t0 = punkter[i][0], t1 = i + 1 < n ? punkter[i + 1][0] : 1;
  const u = (t - t0) / (t1 - t0), a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}
const bland = (a, b, t) => a + (b - a) * t;
function blandVinkler(a, b, t) {
  return { laar: bland(a.laar, b.laar, t), skinne: bland(a.skinne, b.skinne, t), fod: bland(a.fod, b.fod, t) };
}
function skridt(fase, loeb) {
  const v = (del) => bland(kurve(GANG[del], fase), kurve(LOEB[del], fase), loeb);
  const laar = v('laar');
  return { laar, skinne: laar - v('knae'), fod: v('fod') };
}
const haeldning = (a, b) => Math.atan2(a.x - b.x, b.y - a.y);
function drejet(om, fra, p, v) {
  const x = p.x - fra.x, y = p.y - fra.y, c = Math.cos(v), s = Math.sin(v);
  return { x: om.x + x * c - y * s, y: om.y + x * s + y * c };
}
// hvor leddene er, når benet står i de vinkler
function benLed(b, v) {
  const dLaar = v.laar - haeldning(b.hofte, b.knae), dSkinne = v.skinne - haeldning(b.knae, b.ankel);
  const knae = drejet(b.hofte, b.hofte, b.knae, dLaar);
  const ankel = drejet(knae, b.knae, b.ankel, dSkinne);
  const lavest = Math.max(...b.saal.map(([x, y]) => drejet(ankel, b.ankel, { x, y }, v.fod).y));
  return { dLaar, dSkinne, dFod: v.fod, knae, ankel, lavest };
}
// Foden sættes helt ned på græsset, og knæet bøjer, så det passer (som et rigtigt ben).
// ned: hvor meget kroppen er nede. staar: 1 = han står på benet, 0 = det svinges frem. loeft: så højt skal foden mindst være.
function paaJorden(b, led, bund, ned, staar, loeft) {
  const over = bund - ned - led.lavest;                  // så højt er foden over jorden
  const flyt = over - Math.max(0, loeft, over * (1 - staar));   // så meget skal den ned
  if (Math.abs(flyt) < 0.01) return led;
  const L1 = Math.hypot(b.knae.x - b.hofte.x, b.knae.y - b.hofte.y), L2 = Math.hypot(b.ankel.x - b.knae.x, b.ankel.y - b.knae.y);
  const R = L1 + L2 - 0.5, dy = Math.min(R, led.ankel.y + flyt - b.hofte.y), xMaks = Math.sqrt(R * R - dy * dy);
  const dx = Math.max(-xMaks, Math.min(xMaks, led.ankel.x - b.hofte.x));
  const d = Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(dx, dy)), ret = Math.atan2(-dx, dy);
  const laar = ret + Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));   // knæet bøjer fremad
  const knae = { x: b.hofte.x - Math.sin(laar) * L1, y: b.hofte.y + Math.cos(laar) * L1 };
  const ankel = { x: b.hofte.x + dx, y: b.hofte.y + dy };
  return { ...led, knae, ankel, dLaar: laar - haeldning(b.hofte, b.knae), dSkinne: haeldning(knae, ankel) - haeldning(b.knae, b.ankel),
    lavest: led.lavest + ankel.y - led.ankel.y };
}
// hvor meget han står på benet i skridtet (0-1): fra hælen sættes i, til tåen slipper. Kortere, når han løber
function staarPaa(fase, loeb) {
  const t = fase - Math.floor(fase), slip = bland(0.52, 0.47, loeb), blid = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  return Math.max(1 - blid((t - slip) / 0.08), blid((t - 0.9) / 0.08));
}
// foden løftes i en bue, mens benet svinges frem (0-1)
function svinger(fase, loeb) {
  const t = fase - Math.floor(fase), fra = bland(0.54, 0.49, loeb), u = (t - fra) / (0.96 - fra);
  return u > 0 && u < 1 ? Math.sin(u * Math.PI) ** 2 : 0;
}
// Hvor langt kroppen skal ned i hvert øjeblik af skridtet, så benet kan nå jorden.
// Regnes ud én gang og gøres blød, så hovedet gynger roligt.
const TRIN = 48;
function lavGynge(m, loeb) {
  if (m.gynge) return m.gynge[loeb];
  m.gynge = [0, 1].map((l) => {
    const raa = Array.from({ length: TRIN }, (_, i) => {
      const ben = [[m.forrest, i / TRIN], [m.bagest, i / TRIN + 0.5]].map(([b, p]) => ({ b, led: benLed(b, skridt(p, l)), staar: staarPaa(p, l) }));
      const naar = ben.filter((x) => x.staar > 0.5).map(({ b, led }) => {     // så langt ned skal hoften, for at benet kan nå
        const R = Math.hypot(b.knae.x - b.hofte.x, b.knae.y - b.hofte.y) + Math.hypot(b.ankel.x - b.knae.x, b.ankel.y - b.knae.y) - 2;
        return led.ankel.y + m.bund - led.lavest - b.hofte.y - Math.sqrt(R * R - (led.ankel.x - b.hofte.x) ** 2);
      });
      return Math.max(m.bund - Math.max(ben[0].led.lavest, ben[1].led.lavest), ...naar);
    });
    const nabo = (liste, f) => liste.map((_, i) => f([-3, -2, -1, 0, 1, 2, 3].map((d) => liste[(i + d + TRIN) % TRIN])));
    return nabo(nabo(raa, (x) => Math.max(...x)), (x) => x.reduce((a, b) => a + b) / x.length);
  });
  return m.gynge[loeb];
}
function gynge(m, fase, loeb) {
  const t = (fase - Math.floor(fase)) * TRIN, i = Math.floor(t) % TRIN, u = t - Math.floor(t);
  const slaaOp = (l) => bland(l[i], l[(i + 1) % TRIN], u);
  return bland(slaaOp(lavGynge(m, 0)), slaaOp(lavGynge(m, 1)), loeb);
}
// Ridderens stilling lige nu: vinkler for begge ben, hvor meget kroppen er nede, og hvor meget den læner sig.
// v (fra spil2d.js): gangFase = hvor i skridtet, gaarMaengde 0-1, loeb 0 = går, 1 = løber, luft 0-1 = i et hop
export function stilling(m, v) {
  const fase = v.gangFase || 0, gaa = v.gaarMaengde || 0, loeb = v.loeb || 0, luft = v.luft || 0;
  const ben = {};
  for (const [navn, forskudt] of [['forrest', 0], ['bagest', 0.5]]) {
    const b = m[navn];
    const staar = { laar: haeldning(b.hofte, b.knae), skinne: haeldning(b.knae, b.ankel), fod: 0 };
    ben[navn] = benLed(b, blandVinkler(blandVinkler(staar, skridt(fase + forskudt, loeb), gaa), HOP[navn], luft));
  }
  const ned = gynge(m, fase, loeb) * gaa * (1 - luft);
  for (const [navn, forskudt] of [['forrest', 0], ['bagest', 0.5]]) {
    const p = fase + forskudt, u = gaa * (1 - luft);
    if (u > 0.01) ben[navn] = paaJorden(m[navn], ben[navn], m.bund, ned, staarPaa(p, loeb) * u, svinger(p, loeb) * m.loeft * (1 + loeb) * u);
  }
  const frem = (v.fart || 0) >= 0 ? 1 : 0;
  return {
    ben, ned,
    laen: (-(0.02 + 0.09 * loeb) * frem + Math.sin(fase * Math.PI * 4) * 0.012) * gaa * (1 - luft),
  };
}
// ét ben i tegningens koordinater
function tegnBen(ctx, billeder, b, led) {
  const del = (d, fra, til, vinkel) => {
    ctx.save();
    ctx.translate(til.x, til.y);
    ctx.rotate(vinkel);
    ctx.drawImage(d.normal, d.x - fra.x, d.y - fra.y);
    ctx.restore();
  };
  del(billeder.laar, b.hofte, b.hofte, led.dLaar);
  // lidt stof bag anklen, så der ikke kommer et hul, når foden vipper
  ctx.fillStyle = '#55555a';
  ctx.beginPath(); ctx.arc(led.ankel.x, led.ankel.y, b.tyk, 0, Math.PI * 2); ctx.fill();
  del(billeder.skinne, b.knae, led.knae, led.dSkinne);
  del(billeder.fod, b.ankel, led.ankel, led.dFod);
}

// ---------- tegn én ridder ----------
// ctx står i tegningens pixels med origo ved ridderens fødder, og fremad er -x (som på tegningen).
// spil2d.js spejler, så ridderen kigger mod modstanderen.

// Hesten i tre dele: kroppen (uden ben), forbenene og bagbenene
function lavHest(hel) {
  const krop = lavLaerred(hel.width, hel.height);
  const kg = krop.getContext('2d');
  kg.drawImage(hel, 0, 0);
  const ben = {};
  for (const [navn, b] of Object.entries(HESTE_BEN)) {
    const x = b.x0 - HEST.x, top = b.led.y - 25 - HEST.y;   // benet går lidt op under kroppen
    const w = (b.bredere ? b.bredere.x1 : b.x1) - b.x0, h = HEST.y + HEST.h - (b.led.y - 25);
    const c = lavLaerred(w, h);
    c.getContext('2d').drawImage(hel, x, top, w, h, 0, 0, w, h);
    ben[navn] = { billede: c, x: b.x0, y: b.led.y - 25, led: b.led };
    kg.clearRect(x, b.snit - HEST.y, b.x1 - b.x0, HEST.y + HEST.h - b.snit);
    if (b.bredere) {
      c.getContext('2d').clearRect(b.x1 - b.x0, 0, w, b.bredere.fra - top - HEST.y);
      kg.clearRect(b.x1 - HEST.x, b.bredere.fra - HEST.y, b.bredere.x1 - b.x1, HEST.h);
    }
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
  if (s.ridder === 'skytte') { tegnSkytte(ctx, figurer, s, v, farve); return; }
  const rask = figurer.riddere[s.slot], dele = s.saaret ? figurer.saaret[s.slot] : rask;
  const har = (id) => s.opgraderinger.includes(id);
  const tid = v.gangTid;
  const gaa = v.gaarMaengde;
  const iLuften = s.y > 0.02;
  const avNr = avBillede(figurer.av.info, s);      // lige blevet ramt
  const blink = v.blink;
  const saaretHoved = (spor) => {
    if (s.saaret) tegnSaaretHoved(ctx, dele.hoved, figurer.hovedSpor.midt.gammel, spor, FOD, 1, SAARET.gammel.flyt);
  };

  // Død: video – og så bliver han liggende, indtil næste runde starter
  if (v.ko > 0 && figurer.doedInfo) {
    const info = figurer.doedInfo;
    tegnArkBillede(ctx, rask.doed, info, Math.floor(v.ko * info.fps));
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
    const led = benLed(BEN.bagest, RIDE);
    ctx.save();
    ctx.translate(-FOD.x, -FOD.y);
    tegnBen(ctx, dele.ben.bagest, BEN.bagest, led);
    tegnRustningBen(ctx, har('rustning'), led);
    ctx.restore();
    const nr = aandeBillede(figurer.aande.info, v);       // også på hesten trækker han vejret
    if (nr >= 0) ctx.translate(0, figurer.aande.info.hoved[nr]);
    const av = avNr >= 0 ? figurer.av.spor[avNr][2] * Math.PI / 180 : 0;    // ramt: han vipper bagud i sadlen
    tegnOverkrop(ctx, dele, s.slagT, har, farve, av, av > 0.1 ? 1 : blink);
    ctx.restore();
  } else if (avNr >= 0) {
    // Lige blevet ramt: video "av". Udstyret følger med.
    const { info, ark, guld, krop } = figurer.av;
    tegnArkBillede(ctx, ark[s.slot], { ...info, billeder: null }, avNr);
    if (s.saaret) tegnArkBillede(ctx, dele.avSaar, { ...info, billeder: null }, avNr);
    saaretHoved(figurer.av.spor[avNr]);
    if (har('svaerd')) tegnArkBillede(ctx, guld, { ...info, billeder: null }, avNr);
    ctx.save();
    ctx.translate(-FOD.x + krop[avNr].dx, -FOD.y + krop[avNr].dy);
    if (har('rustning')) tegnRustning(ctx, farve);
    if (har('skjold')) tegnSkjold(ctx, farve);
    ctx.restore();
  } else if (s.slagT >= 0 && figurer.angrebInfo) {
    // Slaget: billederne fra video
    // Udstyret bliver på: guldsværd, rustning og skjold følger ridderen i videoen
    const info = figurer.angrebInfo;
    const nr = Math.max(0, Math.min(info.antal - 1, Math.floor(s.slagT / (s.slagVarighed || 0.75) * info.antal)));
    tegnAngreb(ctx, rask.angreb, info, s.slagT / (s.slagVarighed || 0.75));
    if (s.saaret) tegnArkBillede(ctx, dele.slagSaar, info, nr >> 1);    // to og to billeder i videoen er ens
    saaretHoved(figurer.hovedSpor.gammelSlag[nr]);
    if (har('svaerd')) tegnArkBillede(ctx, info.udstyr.guld, info, nr);
    const krop = info.udstyr.krop[nr];
    ctx.save();
    ctx.translate(-FOD.x + krop.dx, -FOD.y + krop.dy);
    if (har('rustning')) tegnRustning(ctx, farve);
    if (har('skjold')) tegnSkjold(ctx, farve);
    ctx.restore();
  } else if (v.stille > 0 && !s.saaret) {
    // Han står stille og trækker vejret. Udstyret følger med kroppen.
    const { info, ark } = figurer.aande, nr = aandeBillede(info, v);
    const med = (dy, tegn) => { ctx.save(); ctx.translate(-FOD.x, -FOD.y + dy); tegn(); ctx.restore(); };
    if (har('svaerd')) med(info.svaerd[nr], () => tegnBedreSvaerd(ctx));
    tegnArkBillede(ctx, ark[s.slot], info, nr);
    if (har('svaerd')) med(info.svaerd[nr], () => tegnGuldParer(ctx));
    med(info.hoved[nr], () => tegnBlink(ctx, OEJNE, blink));
    if (har('rustning')) {
      med(0, () => tegnRustningBen(ctx, true, stilling(BEN, {}).ben.bagest));
      med(info.krop[nr], () => tegnRustning(ctx, farve));
    }
    if (har('skjold')) med(info.krop[nr], () => tegnSkjold(ctx, farve));
  } else {
    const st = stilling(BEN, v);
    ctx.translate(0, st.ned);
    ctx.save();
    ctx.translate(-FOD.x, -FOD.y);
    tegnBen(ctx, dele.ben.forrest, BEN.forrest, st.ben.forrest);
    tegnBen(ctx, dele.ben.bagest, BEN.bagest, st.ben.bagest);
    tegnRustningBen(ctx, har('rustning'), st.ben.bagest);
    ctx.restore();
    if (s.saaret) traekVejret(ctx, figurer.aande.info, v, DELE.overkrop.led.y - FOD.y, 370);
    tegnOverkrop(ctx, dele, s.slagT, har, farve, st.laen, blink);
  }
  ctx.restore();
}

// ---------- nye ridder ----------
// billeder/ridder-ny.png er IMG_3578 spejlet (så han kigger mod venstre ligesom den gamle) og beskåret.
// Alle mål herunder er pixels i det billede. Han er rød; på det blå hold farves fjeren og trøjen blå.
export const NY = {
  hofte: 432,                                         // her læner overkroppen sig
  overkropBund: 452,                                  // overkroppen (med bækkenet) er alt over denne linje
  ben: {
    bund: 595, talje: 415, loeft: 27,
    baekken: [[140, 410], [220, 410], [217, 426], [208, 441], [195, 447], [178, 444], [160, 440], [147, 428]],
    forrest: {
      hofte: { x: 158, y: 424 }, knae: { x: 115, y: 471 }, ankel: { x: 131, y: 563 }, tyk: 13,
      saal: [[81, 592], [108, 595], [152, 586]],
      laar: [[141, 410], [160, 408], [178, 412], [178, 438], [172, 445], [150, 458], [136, 470], [133, 492], [96, 493], [91, 478], [95, 460], [104, 449], [118, 444], [128, 430], [134, 418]],
      skinne: [[100, 454], [112, 446], [126, 445], [133, 450], [133, 500], [136, 525], [143, 550], [148, 565], [116, 567], [112, 545], [103, 510], [101, 490], [92, 480]],
      fod: [[116, 563], [132, 561], [147, 560], [150, 575], [156, 584], [150, 590], [110, 598], [80, 597], [78, 588], [90, 575], [102, 565]],
    },
    bagest: {
      hofte: { x: 199, y: 424 }, knae: { x: 190, y: 478 }, ankel: { x: 214, y: 561 }, tyk: 16,
      saal: [[160, 592], [195, 594], [241, 582]],
      laar: [[178, 409], [223, 409], [222, 440], [216, 465], [214, 500], [176, 502], [169, 485], [173, 468], [180, 455], [180, 445], [177, 440]],
      skinne: [[176, 464], [185, 455], [200, 453], [210, 462], [213, 480], [214, 500], [220, 525], [230, 545], [236, 561], [196, 563], [185, 545], [175, 515], [173, 498], [169, 485]],
      fod: [[190, 561], [214, 557], [235, 556], [240, 570], [244, 582], [236, 588], [195, 597], [160, 596], [157, 588], [165, 574], [178, 564]],
    },
  },
  fjer: { x: 205, y: 0, w: 115, h: 95 },
  troeje: { x: 55, y: 222, w: 192, h: 215 },
  oejne: {
    farve: ['#a87b66', '#f6bd9f'], streg: 3,
    kanter: [
      [[110, 97], [113, 93], [130, 92], [150, 90], [156, 95], [152, 103], [143, 108], [130, 109], [118, 105]],
      [[177, 97], [182, 88], [192, 81], [206, 76], [213, 78], [221, 88], [224, 93], [217, 100], [205, 104], [192, 105], [181, 102]],
    ],
  },
  kind: [[106, 120], [115, 120], [116, 172], [108, 172]],    // her var der et lille hul i kinden på billedet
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
function lavNyDele(kilde) {
  const d = { x: 0, y: 0, w: kilde.width, h: NY.overkropBund }, normal = kunBaekken(klip(kilde, d), d, NY.ben);
  return { overkrop: { normal }, ben: lavBen(kilde, NY.ben) };
}
function lavNyRidder(raat, info, slagArk, slagInfo) {
  const W = raat.width, H = raat.height;
  const billede = lavLaerred(W, H), bg = billede.getContext('2d');
  bg.drawImage(raat, 0, 0);
  bg.globalCompositeOperation = 'destination-over';
  bg.fillStyle = '#fdf3ec';
  polygonSti(bg, NY.kind, 0, 0);
  bg.fill();
  const helt = (a) => [{ x: 0, y: 0, w: a.width, h: a.height }];
  // udstyret i videoen og guldklingen på billedet regnes ud fra den røde ridder
  const slagUdstyr = lavAngrebUdstyr(slagArk, slagInfo, roedTroeje);
  const staaUdstyr = lavAngrebUdstyr(billede, { antal: 1, kolonner: 1, cw: W, ch: H, fod: info.fod, hoejde: info.hoejde }, roedTroeje);
  const farver = FARVER.map((f, i) => {
    const kilde = i === 0 ? billede : farvRoedOm(billede, BLAA_HUE, [NY.fjer, NY.troeje]);
    return {
      ...lavNyDele(kilde),
      slag: i === 0 ? slagArk : farvRoedOm(slagArk, BLAA_HUE, helt(slagArk)),
    };
  });
  return { info, slagInfo, farver, k: RIDDER_HOEJDE / info.hoejde, guld: staaUdstyr.guld, slagGuld: slagUdstyr.guld,
    krop: slagUdstyr.krop.map((m) => ({ dx: m.dx * info.hoejde / RIDDER_HOEJDE, dy: m.dy * info.hoejde / RIDDER_HOEJDE })) };
}
// I slaget lægger han sig forover, så den forreste skulderplade ville hænge i luften – den udelades der
const NY_RUSTNING_SLAG = { ...NY.rustning, skulder: NY.rustning.skulder.slice(1) };
function tegnNyUdstyr(ctx, har, farve, slag = false) {
  if (har('rustning')) tegnRustning(ctx, farve, slag ? NY_RUSTNING_SLAG : NY.rustning);
  if (har('skjold')) tegnSkjold(ctx, farve, NY.skjold);
}
function tegnNyRidder(ctx, figurer, s, v, farve) {
  const ny = figurer.ny, rask = ny.farver[s.slot], f = s.saaret ? ny.saaret[s.slot] : rask, fod = ny.info.fod;
  const har = (id) => s.opgraderinger.includes(id);
  const tid = v.gangTid, gaa = v.gaarMaengde, iLuften = s.y > 0.02;
  const hoften = (fod.y - NY.hofte) * ny.k;   // hoftens højde over fødderne i tegningens pixels
  const avNr = avBillede(ny.av.info, s);      // lige blevet ramt
  const blink = s.saaret ? 0 : v.blink;
  const saaretHoved = (spor) => {
    if (s.saaret) tegnSaaretHoved(ctx, f.hoved, figurer.hovedSpor.midt.ny, spor, fod, ny.k, SAARET.ny.flyt);
  };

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
  // i billedets koordinater med fødderne i origo
  const iBilledet = () => { ctx.scale(ny.k, ny.k); ctx.translate(-fod.x, -fod.y); };
  const guldklinge = () => ctx.drawImage(ny.guld, 0, 0, ny.guld.width, NY.hofte, 0, 0, ny.guld.width, NY.hofte);
  const overkrop = (vinkel, lukkede = blink) => {
    ctx.save();
    ctx.translate(fod.x, NY.hofte); ctx.rotate(vinkel); ctx.translate(-fod.x, -NY.hofte);
    ctx.drawImage(f.overkrop.normal, 0, 0);
    tegnBlink(ctx, NY.oejne, lukkede);
    if (har('svaerd')) guldklinge();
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
    tegnBen(ctx, f.ben.bagest, NY.ben.bagest, benLed(NY.ben.bagest, RIDE));
    const nr = aandeBillede(ny.aande.info, v);
    if (nr >= 0) ctx.translate(0, ny.aande.info.hoved[nr]);
    const av = avNr >= 0 ? ny.av.spor[avNr][2] * Math.PI / 180 : 0;    // ramt: han vipper bagud i sadlen
    overkrop(slagKrop(s.slagT) * 1.4 + av, av > 0.1 && !s.saaret ? 1 : blink);
    ctx.restore();
  } else if (avNr >= 0) {
    // Lige blevet ramt: video "av" af den nye ridder
    const { info, ark, guld, krop } = ny.av;
    tegnArkBillede(ctx, ark[s.slot], info, avNr);
    if (s.saaret) tegnArkBillede(ctx, f.avSaar, info, avNr);
    saaretHoved(ny.av.spor[avNr]);
    if (har('svaerd')) tegnArkBillede(ctx, guld, info, avNr);
    iBilledet();
    ctx.translate(krop[avNr].dx / ny.k, krop[avNr].dy / ny.k);
    tegnNyUdstyr(ctx, har, farve);
  } else if (s.slagT >= 0) {
    // Slaget: video af den nye ridder, der svinger sværdet
    const info = ny.slagInfo;
    const andel = s.slagT / (s.slagVarighed || 0.75);
    const nr = Math.max(0, Math.min(info.antal - 1, Math.floor(andel * info.antal)));
    tegnArkBillede(ctx, rask.slag, info, nr);
    if (s.saaret) tegnArkBillede(ctx, f.slagSaar, info, nr);
    saaretHoved(figurer.hovedSpor.nySlag[info.billeder ? info.billeder[nr] : nr]);
    if (har('svaerd')) tegnArkBillede(ctx, ny.slagGuld, info, nr);
    const krop = ny.krop[info.billeder ? info.billeder[nr] : nr] || { dx: 0, dy: 0 };
    ctx.save();
    iBilledet();
    ctx.translate(krop.dx, krop.dy);
    tegnNyUdstyr(ctx, har, farve, true);
    ctx.restore();
  } else if (v.stille > 0 && !s.saaret) {
    // Han står stille og trækker vejret
    const { info, ark } = ny.aande, nr = aandeBillede(info, v);
    tegnArkBillede(ctx, ark[s.slot], info, nr);
    iBilledet();
    const med = (dy, tegn) => { ctx.save(); ctx.translate(0, dy); tegn(); ctx.restore(); };
    med(info.hoved[nr], () => tegnBlink(ctx, NY.oejne, blink));
    if (har('svaerd')) med(info.svaerd[nr], guldklinge);
    med(info.krop[nr], () => tegnNyUdstyr(ctx, har, farve));
  } else {
    const st = stilling(NY.ben, v);
    iBilledet();
    ctx.translate(0, st.ned);
    tegnBen(ctx, f.ben.forrest, NY.ben.forrest, st.ben.forrest);
    tegnBen(ctx, f.ben.bagest, NY.ben.bagest, st.ben.bagest);
    if (s.saaret) traekVejret(ctx, ny.aande.info, v, NY.hofte, 370);
    overkrop(st.laen);
  }
  ctx.restore();
}

// ---------- pilskytte ----------
// billeder/skytte.png har to felter: det første billede i videoen "skyd" (overkroppen tages herfra) og det sidste,
// hvor buen er løftet, så benene er helt fri. Alle mål er pixels i ét felt. Han er blå; på det røde hold bliver hat og trøje røde.
export const SKYTTE = {
  hofte: 432, baelte: 417,
  ben: {
    bund: 606, talje: 417, loeft: 27,
    baekken: [[127, 412], [197, 412], [194, 432], [185, 444], [170, 449], [154, 446], [136, 441], [127, 428]],
    forrest: {
      hofte: { x: 146, y: 430 }, knae: { x: 90, y: 485 }, ankel: { x: 104, y: 575 }, tyk: 15,
      saal: [[56, 603], [85, 606], [125, 597]],
      laar: [[127, 413], [165, 413], [167, 438], [152, 444], [140, 451], [128, 463], [117, 477], [110, 488], [107, 497], [100, 504], [90, 506], [80, 503], [73, 495], [72, 478], [79, 462], [92, 450], [107, 440], [119, 430], [125, 420]],
      skinne: [[75, 473], [84, 467], [96, 467], [106, 473], [110, 484], [109, 492], [108, 515], [112, 540], [119, 560], [124, 580], [87, 580], [82, 560], [76, 535], [74, 510], [72, 492], [72, 482]],
      fod: [[88, 574], [104, 572], [122, 573], [124, 587], [129, 598], [125, 603], [85, 611], [51, 609], [51, 600], [63, 588], [75, 579]],
    },
    bagest: {
      hofte: { x: 177, y: 430 }, knae: { x: 166, y: 500 }, ankel: { x: 188, y: 570 }, tyk: 18,
      saal: [[134, 602], [170, 606], [213, 594]],
      laar: [[148, 413], [198, 413], [196, 440], [192, 470], [190, 500], [187, 510], [179, 519], [167, 522], [154, 518], [147, 510], [144, 500], [149, 480], [154, 460], [156, 446], [150, 440]],
      skinne: [[148, 488], [157, 480], [173, 479], [184, 485], [190, 497], [188, 515], [194, 535], [203, 555], [210, 575], [169, 577], [158, 555], [150, 535], [146, 515], [144, 498]],
      fod: [[166, 571], [187, 568], [209, 569], [212, 582], [217, 595], [211, 600], [170, 609], [131, 608], [129, 598], [139, 585], [152, 577]],
    },
  },
  // under bæltet hører kun hånden og buen til overkroppen
  haandOgBue: [[0, 416], [0, 455], [88, 452], [98, 436], [104, 441], [110, 446], [112, 453], [116, 456], [118, 464], [124, 466], [126, 471], [129, 477], [137, 480],
    [143, 470], [149, 464], [166, 463], [188, 459], [207, 447], [252, 428], [252, 416]],
  oejne: {
    farve: ['#4a3a34', '#f3d9c4'], streg: 3,
    kanter: [
      [[60, 116], [66, 111], [74, 110], [82, 113], [91, 121], [86, 125], [74, 129], [64, 127], [59, 121]],
      [[125, 121], [132, 112], [142, 109], [152, 112], [164, 120], [155, 125], [143, 127], [132, 127]],
    ],
  },
  skjold: { x: 162, y: 335, s: 0.42 },
  rustning: {
    skulder: [[184, 262, 32]],
    baelte: { x: 124, y: 398, w: 74, h: 26, r: 7 }, maerke: { x: 150, y: 401, w: 20, h: 20 }, streg: 3,
  },
  pil: { k: 740 / 911, spids: { x: 5, y: 22 } },       // skytte-pil.png er i videoens størrelse
};
function lavSkytte(ark, info, skyd, doed, pil) {
  const W = info.w, K = SKYTTE, helt = (a) => [{ x: 0, y: 0, w: a.width, h: a.height }];
  const holdFarve = (a, slot) => (FARVER[slot].hue === null ? a : farvOm(a, FARVER[slot].hue, helt(a)));
  const dele = FARVER.map((_, slot) => {
    const begge = holdFarve(ark, slot);
    const foerst = klip(begge, { x: 0, y: 0, w: W, h: info.h }), sidst = klip(begge, { x: W, y: 0, w: W, h: info.h });
    const krop = lavLaerred(W, info.h), g = krop.getContext('2d');
    g.save(); polygonSti(g, K.ben.baekken, 0, 0); g.clip(); g.drawImage(sidst, 0, 0); g.restore();
    g.drawImage(foerst, 0, 0, W, K.baelte, 0, 0, W, K.baelte);
    g.save(); polygonSti(g, K.haandOgBue, 0, 0); g.clip(); g.drawImage(foerst, 0, 0); g.restore();
    return { overkrop: krop, ben: lavBen(sidst, K.ben) };
  });
  const guldPil = lavLaerred(pil.width, pil.height), pg = guldPil.getContext('2d');
  pg.drawImage(pil, 0, 0); pg.globalCompositeOperation = 'source-atop'; pg.fillStyle = 'rgba(255, 196, 30, 0.55)'; pg.fillRect(0, 0, pil.width, pil.height);
  // De store ark farves først, når der skal bruges en rød pilskytte (se goerSkytteKlar) – det sparer plads på iPad'en
  const gemt = [{}, {}];
  const klar = (slot, navn) => (gemt[slot][navn] ||= navn === 'rytter' ? udenBen(klar(slot, 'skyd'), skyd.info)
    : holdFarve(navn === 'skyd' ? skyd.ark : doed.ark, slot));
  return { info, dele, klar, skyd: skyd.info, doed: doed.info, pil, guldPil, k: RIDDER_HOEJDE / info.hoejde };
}
export function goerSkytteKlar(figurer, s) {
  if (s.ridder !== 'skytte') return;
  for (const navn of ['skyd', 'doed', ...(s.opgraderinger.includes('hest') ? ['rytter'] : [])]) figurer.skytte.klar(s.slot, navn);
}
// Til hest: benene tages ud af skyde-billederne. De står helt stille i videoen, så alt under bæltet,
// der ligner det sidste billede (hvor kun benene er dernede), er ben.
function udenBen(ark, info) {
  const c = lavLaerred(ark.width, ark.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(ark, 0, 0);
  const { cw, ch, kolonner } = info, y0 = Math.round(info.fod.y - (SKYTTE.ben.bund - SKYTTE.baelte) / 601 * info.hoejde), h = ch - y0;
  const felt = (i) => [(i % kolonner) * cw, Math.floor(i / kolonner) * ch + y0];
  const ben = g.getImageData(...felt(21), cw, h).data;
  // her er der ben (med 3 pixels luft omkring)
  const benVed = (x, y) => { for (let yy = Math.max(0, y - 3); yy <= Math.min(h - 1, y + 3); yy += 3) for (let xx = Math.max(0, x - 3); xx <= Math.min(cw - 1, x + 3); xx += 3) if (ben[(yy * cw + xx) * 4 + 3]) return true; return false; };
  const underHaanden = 35 * info.hoejde / 601;       // så langt under bæltet er ærmet slut – alt det grå og sorte længere nede er ben
  for (let i = 0; i < arkAntal(info); i++) {
    const d = g.getImageData(...felt(i), cw, h), p = d.data;
    // forskellen måles over 5 x 5 pixels, så der ikke bliver små prikker tilbage af det ternede stof
    const forskel = new Float32Array(cw * h);
    for (let q = 0, j = 0; q < cw * h; q++, j += 4) {
      forskel[q] = Math.abs(p[j + 3] - ben[j + 3]) + (p[j + 3] && ben[j + 3] ? Math.abs(p[j] - ben[j]) + Math.abs(p[j + 1] - ben[j + 1]) + Math.abs(p[j + 2] - ben[j + 2]) : 0);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < cw; x++) {
      const j = (y * cw + x) * 4;
      if (!p[j + 3] || !benVed(x, y)) continue;
      if (y > underHaanden && Math.max(p[j], p[j + 1], p[j + 2]) - Math.min(p[j], p[j + 1], p[j + 2]) < 22) { p[j + 3] = 0; continue; }
      if (y < 8 && x > info.fod.x + 34 * info.hoejde / 601) continue;     // koggeret hænger lidt ned under bæltet
      let sum = 0, n = 0;
      for (let yy = Math.max(0, y - 2); yy <= Math.min(h - 1, y + 2); yy++) for (let xx = Math.max(0, x - 2); xx <= Math.min(cw - 1, x + 2); xx++) { sum += forskel[yy * cw + xx]; n++; }
      if (sum / n < 110) p[j + 3] = 0;
    }
    g.putImageData(d, ...felt(i));
  }
  return c;
}
const RAMT_TID = 0.45;       // så længe vipper han bagud, når han er blevet ramt
function tegnSkytte(ctx, figurer, s, v, farve) {
  const sk = figurer.skytte, K = SKYTTE, f = sk.dele[s.slot], fod = sk.info.fod;
  const har = (id) => s.opgraderinger.includes(id);
  const tid = v.gangTid, gaa = v.gaarMaengde, iLuften = s.y > 0.02;
  // Død: video – og så bliver han liggende, indtil næste runde starter
  if (v.ko > 0) { tegnArkBillede(ctx, sk.klar(s.slot, 'doed'), sk.doed, Math.floor(v.ko * sk.doed.fps)); return; }
  const skyder = s.slagT >= 0, nr = skyder ? Math.floor(s.slagT * sk.skyd.fps + 1e-3) : -1;
  // lige blevet ramt: overkroppen vipper bagud, og han lukker øjnene
  const ramt = s.ramtT < RAMT_TID && s.undvigT < 0 && !skyder ? Math.sin(s.ramtT / RAMT_TID * Math.PI) * 0.17 : 0;
  const iBilledet = () => { ctx.scale(sk.k, sk.k); ctx.translate(-fod.x, -fod.y); };
  const udstyr = () => {
    if (har('rustning')) tegnRustning(ctx, farve, K.rustning);
    if (har('skjold')) tegnSkjold(ctx, farve, K.skjold);
  };
  const overkrop = (vinkel) => {
    ctx.save();
    ctx.translate(fod.x + 25, K.hofte); ctx.rotate(vinkel + ramt); ctx.translate(-fod.x - 25, -K.hofte);
    ctx.drawImage(f.overkrop, 0, 0);
    tegnBlink(ctx, K.oejne, ramt > 0.03 ? 1 : v.blink);
    udstyr();
    ctx.restore();
  };
  ctx.save();
  if (s.undvigT >= 0) {
    const a = Math.min(1, s.undvigT / 0.35), midt = RIDDER_HOEJDE * 0.45;
    ctx.translate(0, -midt);
    ctx.rotate(-v.undvigRetning * a * Math.PI * 2);
    ctx.translate(0, midt - Math.sin(a * Math.PI) * 0.15 * RIDDER_HOEJDE);
  }
  if (har('hest')) {
    const p = tid * 11;
    ctx.translate(0, -Math.abs(Math.sin(p)) * 30 * gaa);
    ctx.translate(0, RYTTER_LOEFT * 0.5);
    ctx.rotate(iLuften ? 0.12 : Math.sin(p + 1.2) * 0.07 * gaa);
    ctx.translate(0, -RYTTER_LOEFT * 0.5);
    tegnHest(ctx, figurer.hest, tid, gaa, iLuften);
    ctx.translate(0, -(HEST.fod - HEST.sadel.y) + (fod.y - K.hofte) * sk.k - 10);
    ctx.save();
    iBilledet();
    tegnBen(ctx, f.ben.bagest, K.ben.bagest, benLed(K.ben.bagest, RIDE));
    if (!skyder) overkrop(0);
    ctx.restore();
    if (skyder) {
      tegnArkBillede(ctx, sk.klar(s.slot, 'rytter'), sk.skyd, nr);
      iBilledet(); udstyr();
    }
  } else if (skyder) {
    // Han tager en pil, lægger den på buen og skyder: billederne fra video
    tegnArkBillede(ctx, sk.klar(s.slot, 'skyd'), sk.skyd, nr);
    iBilledet(); udstyr();
  } else {
    const st = stilling(K.ben, v);
    iBilledet();
    ctx.translate(0, st.ned);
    tegnBen(ctx, f.ben.forrest, K.ben.forrest, st.ben.forrest);
    tegnBen(ctx, f.ben.bagest, K.ben.bagest, st.ben.bagest);
    traekVejret(ctx, figurer.ny.aande.info, v, K.hofte, 370);
    overkrop(st.laen);
  }
  ctx.restore();
}
// Pilen. Origo er ved spidsen, og den flyver mod venstre (som på tegningen). vinkel: + = spidsen opad
export function tegnPil(ctx, figurer, vinkel, bedre) {
  const { pil, guldPil } = figurer.skytte, { k, spids } = SKYTTE.pil;
  ctx.save();
  ctx.rotate(vinkel);
  ctx.scale(k, k);
  ctx.drawImage(bedre ? guldPil : pil, -spids.x, -spids.y);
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
function tegnAngreb(ctx, ark, info, andel) {
  tegnArkBillede(ctx, ark, info, Math.floor(andel * info.antal));
}

// Ét billede fra et billedark (fra en video): skaleret, så ridderen er lige så høj som den tegnede,
// og med fødderne samme sted
// Blodet fra et slag. t = sekunder siden slaget; til sidst bliver det sidste billede (pletterne på jorden) stående.
// (0, 0) er på jorden under ridderen, og blodet flyver mod højre. loeft = hvor højt oppe han blev ramt (i et hop).
// slags: 'blod', eller 'splat' (når ridderen har under 15 liv)
export function blodPaaJorden(figurer, t, slags = 'blod') { return t * figurer[slags].info.fps >= figurer[slags].info.jord; }
export function tegnBlod(ctx, figurer, t, loeft = 0, slags = 'blod') {
  const { ark, info } = figurer[slags];
  const i = Math.floor(t * info.fps);
  ctx.save();
  ctx.translate(0, -loeft * Math.max(0, 1 - i / info.jord));
  tegnArkBillede(ctx, ark, info, i);
  ctx.restore();
}

function tegnArkBillede(ctx, ark, info, i) {
  i = Math.max(0, Math.min(info.antal - 1, i));
  if (info.billeder) i = info.billeder[i];
  const sx = (i % info.kolonner) * info.cw, sy = Math.floor(i / info.kolonner) * info.ch;
  const k = RIDDER_HOEJDE / info.hoejde;
  ctx.save();
  ctx.scale(k, k);
  ctx.drawImage(ark, sx, sy, info.cw, info.ch, -info.fod.x, -info.fod.y, info.cw, info.ch);
  ctx.restore();
}

function tegnOverkrop(ctx, dele, slagT, har, farve, laen = 0, blink = 0) {
  const o = dele.overkrop;
  ctx.save();
  ctx.translate(o.led.x - FOD.x, o.led.y - FOD.y);
  ctx.rotate(slagKrop(slagT) + laen);
  ctx.translate(-o.led.x, -o.led.y); // herfra: tegningens egne koordinater
  // sværdet med hænderne drejer om grebet. Det tegnes BAG ridderen, så det går bag om hovedet,
  // når han hugger, og kommer frem foran ham.
  const sv = dele.svaerd;
  ctx.save();
  ctx.translate(sv.led.x, sv.led.y);
  ctx.rotate(slagSvaerd(slagT));
  ctx.translate(-sv.led.x, -sv.led.y);
  if (har('svaerd')) tegnBedreSvaerd(ctx);
  ctx.drawImage(sv.normal, sv.x, sv.y);
  if (har('svaerd')) tegnGuldParer(ctx);
  ctx.restore();
  ctx.drawImage(o.normal, o.x, o.y);
  tegnBlink(ctx, OEJNE, blink);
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
function tegnRustningBen(ctx, har, led) {      // skinnebenspladen, i tegningens koordinater
  if (!har) return;
  ctx.save();
  ctx.lineWidth = 4; ctx.strokeStyle = '#222';
  ctx.translate(led.knae.x, led.knae.y);
  ctx.rotate(led.dSkinne);
  const g = ctx.createLinearGradient(-30, 0, 30, 0);
  g.addColorStop(0, '#eef1f4'); g.addColorStop(1, '#7c8690');
  ctx.fillStyle = g;
  afrundetFirkant(ctx, -26, 32, 54, 66, 12);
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
