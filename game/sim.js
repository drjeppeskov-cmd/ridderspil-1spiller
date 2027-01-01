// Kampens regler. Kører kun på PC'en (serveren), så begge iPads ser præcis den samme kamp.
// iPads sender kun "hvad trykker jeg på"; serveren afgør, hvad der sker.
//
// Tal markeret (STANDARD) er ikke besluttet af børnene endnu – se SPILLEREGLER.md.

export const REGLER = {
  arenaRadius: 11,          // hvor langt ud man kan gå (meter)
  borgX: 15,                // borgene står i x = -15 og x = +15
  fart: 4,                  // meter pr. sekund
  hopFart: 4.5,             // hop: kun lidt (~0,7 m højt)
  tyngde: 14,
  slagPause: 1.0,           // Ønske: højst ét slag i sekundet
  slagVarighed: 0.4,        // 3D
  slagRammer: 0.18,         // hvornår i slaget sværdet rammer (3D)
  // 2D: slagene varer lige så længe som i videoer, og sværdet rammer der, hvor man ser det (SVAERD_BANE)
  dybde: 0.3,               // så langt (meter) skal sværdet ind på kroppen for at gøre skade – ellers er det et strejf
  krop2d: { foran: 0.35, bagved: 0.4, bund: 0.3, top: 2.95 },   // ridderens krop i 2D, uden hans sværd (målt på tegningerne)
  hop2d: 1.53,              // så meget højere sidder kroppen på skærmen for hver meter, han hopper
  klingVent: 0.25,          // svinger den anden også, og kommer hans sværd frem inden for så lang tid, mødes sværdene
  klingSkub: 4,             // når sværdene klinger mod hinanden, skubbes begge lidt tilbage
  langsomUnder: 10,         // Ønske: har ridderen under så mange liv, går han en lille smule langsommere …
  langsomFart: 0.8,         // … (80 % af farten)
  heleUnder: 13,            // Ønske: har ridderen under så mange liv, heler han …
  heleTid: 3,               // … 1 liv, hver gang der er gået så mange sekunder
  svaerdSpids: 2.2,         // hvor langt foran ridderen sværdspidsen når (målt i videoen)
  kropHalv: 0.45,           // halvdelen af en ridders krop – sværdet skal ind på kroppen for at gøre skade
  strejf: 0.35,             // rammer kun de yderste 35 cm af sværdet kroppen, er det et strejf: ingen skade
  skade: 6,                 // det normale sværd: 8 slag = død
  skadeSvaerd: 8,           // det opgraderede sværd: 6 slag = død
  blodVed: 0.5,             // har ridderen højst så stor en del af sine liv tilbage, kommer der blod, når han bliver ramt
  splatVed: 15,             // under så mange liv kommer der også et splat, når han bliver ramt (børnene)
  saaretVed: 8,             // med så få liv ser han hårdt såret ud. Ingen slag skader mere end 8, så man når altid at se det
  undvigVarighed: 0.35,     // (STANDARD) hurtigt sidespring, kan ikke rammes imens
  undvigFart: 10,
  undvigPause: 1.5,
  maxLiv: 45,
  maxLivRustning: 60,       // med rustning (1/3 flere liv)
  // 2D: de 45 liv er delt i ridderens eget liv og livet på hans udstyr. Sværdet tager udstyret først.
  // Udstyret heler aldrig. Ham selv heler, men først når udstyret er væk.
  egetLiv2d: 13,
  udstyr2d: 32,
  udstyrRustning2d: 15,     // så meget mere udstyr giver opgraderingen "Rustning"
  skytteLiv: 14,            // Ønske: pilskytten har 14 liv og intet udstyr …
  skytteRustning: 5,        // … men opgraderingen "Rustning" giver ham lidt (1/3 mere, ligesom ridderne)
  runderForSejr: 3,         // (STANDARD) først til 3 vundne runder
  versusTid: 3,
  udgangTid: 2.5,           // ridderne går ud af borgen
  portTid2d: 1.0,           // 2D: først går porten op (vindebroen falder ned) …
  udgangTid2d: 1.7,         // … så går ridderne lige ud af porten (i alt 1,7 s), og derfra styrer man selv
  kampStart2d: 13.6,        // 2D: her er han lige kommet ud af porten (den står ved 15,6)
  baneKant2d: 18,           // 2D: man kan gå helt tilbage til lidt forbi porten (porten står ved 15,6)
  kaempTid: 3,              // 2D: video "KÆMP!" – ingen kan gå eller slå, mens den kører
  rundeSlutTid: 2.5,
  afstand: 0.9,             // ridderne kan gå rundt om hinanden, men ikke ind i hinanden
};

// (STANDARD) Opgraderinger – man vælger én mellem hver runde.
export const OPGRADERINGER = {
  skjold:   { navn: 'Skjold',       tekst: 'Tager 1/3 mindre skade' },
  svaerd:   { navn: 'Bedre sværd',  tekst: 'Slår hårdere og længere' },
  rustning: { navn: 'Rustning',     tekst: 'Flere liv' },
  hest:     { navn: 'Hest',         tekst: 'Meget hurtigere' },
};

// Hvor klingen er foran ridderen i de billeder af slag-videoerne, hvor den er svunget frem (målt i billederne, i meter):
// [fra billede, til billede, x ved grebet, y ved grebet, x ved spidsen, y ved spidsen]. x = fremad, y = op fra jorden.
export const SVAERD_BANE = {
  gammel: { varighed: 28 / 30, klinger: [      // ridderangreb.MP4
    [12, 14, 0.93, 1.21, 2.09, 1.54], [14, 16, 1.01, 1.74, 1.72, 2.54], [16, 18, 0.92, 1.82, 1.55, 2.70],
    [18, 20, 0.84, 1.84, 1.44, 2.74], [20, 22, 0.85, 1.58, 1.52, 2.15], [22, 24, 0.51, 1.17, 1.54, 0.92]] },
  ny: { varighed: 23 / 30, klinger: [          // swing.mp4: han trækker sværdet langt tilbage først
    [18, 19, 0.67, 1.23, 2.02, 1.84], [19, 21, 1.77, 1.65, 2.72, 2.17], [21, 23, 1.00, 1.49, 1.69, 2.31]] },
  hest: { varighed: 0.75, klinger: [[5, 10, 0.67, 2.2, 2.4, 2.2]] },     // til hest svinger han over hestens hoved
};
const LAENGERE = 0.25;       // det bedre sværd når så meget længere

// ---------- pilskytten (kun 2D) ----------
// Tiderne er fra video "skyd" (17 billeder i sekundet): efter 24 billeder er buen spændt, og pilen flyver.
// Pilen flyver i en bue, så afstanden afgør, hvor den rammer. Alt er i meter på tegningen (x frem, y op fra jorden).
export const SKYD = {
  slip: 24 / 17,            // her slipper han pilen
  varighed: 28 / 17,        // så længe varer hele skuddet
  pause: 1.8,               // så længe er der mindst mellem to skud
  fra: { x: 1.31, y: 1.735 },   // pilens spids, når buen er spændt (målt i videoen)
  fart: 16, op: 6.1, tyngde: 18.5,
  opRider: 2.6, opModRytter: 8.5,   // sidder han selv på hest, sigter han lavere – og højere, når kun den anden rider
  // Ønske: hovedet (ansigtet under hjelmen) skader 4 på ham selv, hjelmen 3 på udstyret, knæ og albuer 2 på udstyret.
  // Rammer pilen et andet sted på kroppen, tæller det som knæ og albuer.
  skade: { hoved: 4, hjelm: 3, krop: 2 },
  bedre: 1,                 // så meget mere skader hver pil med opgraderingen "Bedre bue"
  hjelmFra: 2.6, hovedFra: 1.82, top: 3.03,   // højderne på riddernes tegninger (de er næsten ens)
  rytter: 0.95,             // så meget højere sidder man på hesten
  skub: 2,                  // en pil skubber mindre end et sværd
};
export const RIDDERE = ['gammel', 'ny', 'skytte'];
const erSkytte = (s) => s.ridder === 'skytte';

function nySpiller(slot, todi) {
  return {
    slot,
    todi,
    navn: slot === 0 ? 'Rød ridder' : 'Blå ridder',
    forbundet: false,
    klar: false,
    ridder: 'gammel',        // hvem man styrer: 'gammel', 'ny' (nye ridder) eller 'skytte' (pilskytten, kun 2D)
    opgraderinger: [],
    sejre: 0,
    ...nulstilKrop(slot),
  };
}

// Ridderne starter inde i borgporten og går selv ud på banen
const START_X = REGLER.borgX + 0.6;
const KAMP_X = 4;

function nulstilKrop(slot) {
  const side = slot === 0 ? -1 : 1;
  return {
    x: side * START_X, y: 0, z: 0,
    vx: 0, vz: 0, vy: 0,
    kx: 0, kz: 0,            // tilbageslag efter at være ramt
    yaw: 0,
    liv: REGLER.maxLiv,
    udstyr: 0,               // 2D: livet på hans udstyr (3D har kun ét slags liv)
    bevaeg: { x: 0, z: 0 },  // joystick (allerede omregnet til verden af iPad'en)
    slagT: -1,               // sekunder siden slaget startede, -1 = slår ikke
    slagRamt: false,         // slaget er afgjort (ramt, klinget eller forbi)
    slagStrejf: false,       // sværdet har rørt kroppen, men ikke ordentligt
    heleT: 0,                // sekunder siden han sidst helede
    saaret: false,           // hårdt såret: sårene bliver der resten af runden, også når han heler
    slagKlar: 0,             // sekunder til man må slå igen
    undvigT: -1,
    undvigRetning: { x: 0, z: 0 },
    undvigKlar: 0,
    ramtT: 99,               // sekunder siden man sidst blev ramt
  };
}

// todi = 2D-udgaven: alle står på én linje (z = 0) og kan gå lige igennem hinanden.
export function nytSpil({ todi = false } = {}) {
  return {
    todi,
    fase: 'lobby',           // lobby → versus → udgang → (2D: kaemp) → kamp → rundeSlut → opgrader → … → slut
    faseTid: 0,
    runde: 1,
    rundeVinder: -1,
    vinder: -1,
    opgivet: -1,
    spillere: [nySpiller(0, todi), nySpiller(1, todi)],
    pile: [],                // pile i luften (2D): { slot, x, y, vx, vy, t }
    haendelser: [],          // lyde/effekter til iPads: { type, slot }
  };
}

// Ridderens eget liv og livet på udstyret (i 3D er det hele ét liv)
export function maxUdstyr(s) {
  if (!s.todi) return 0;
  const rustning = s.opgraderinger.includes('rustning');
  return erSkytte(s) ? (rustning ? REGLER.skytteRustning : 0) : REGLER.udstyr2d + (rustning ? REGLER.udstyrRustning2d : 0);
}
export function maxLiv(s) {
  if (s.todi) return erSkytte(s) ? REGLER.skytteLiv : REGLER.egetLiv2d;
  return s.opgraderinger.includes('rustning') ? REGLER.maxLivRustning : REGLER.maxLiv;
}
function fart(s) {
  return REGLER.fart * (s.opgraderinger.includes('hest') ? 1.6 : 1) * (s.liv < REGLER.langsomUnder ? REGLER.langsomFart : 1);
}
function skade(s) {
  return s.opgraderinger.includes('svaerd') ? REGLER.skadeSvaerd : REGLER.skade;
}
// Hvor langt foran ridderen sværdspidsen når
export function svaerdSpids(s) {
  return REGLER.svaerdSpids + (s.opgraderinger.includes('svaerd') ? 0.5 : 0) + (s.opgraderinger.includes('hest') ? 0.3 : 0);
}

function skiftFase(spil, fase) {
  spil.fase = fase;
  spil.faseTid = 0;
  // Når kampen stopper, står ridderne stille (ellers bliver vinderen ved med at gå på stedet)
  if (fase !== 'kamp' && fase !== 'udgang') {
    for (const s of spil.spillere) { s.ganger = false; s.bevaeg = { x: 0, z: 0 }; }
  }
  spil.haendelser.push({ type: 'fase', fase });
}

function nyRunde(spil) {
  for (const s of spil.spillere) {
    Object.assign(s, nulstilKrop(s.slot));
    s.liv = maxLiv(s);
    s.udstyr = maxUdstyr(s);
    s.klar = false;
  }
  spil.pile = [];
  spil.rundeVinder = -1;
  spil.opgivet = -1;
  skiftFase(spil, 'udgang');
}

export function nyKamp(spil) {
  for (const s of spil.spillere) {
    s.opgraderinger = [];
    s.sejre = 0;
    s.klar = false;
  }
  spil.runde = 1;
  spil.vinder = -1;
  skiftFase(spil, 'versus');
}

// ---------- beskeder fra en iPad ----------

export function haandter(spil, slot, besked) {
  const s = spil.spillere[slot];
  const modstander = spil.spillere[1 - slot];
  switch (besked.t) {
    case 'bevaeg': {
      const x = Number(besked.x) || 0, z = spil.todi ? 0 : Number(besked.z) || 0;
      const l = Math.hypot(x, z);
      s.bevaeg = l > 1 ? { x: x / l, z: z / l } : { x, z };
      break;
    }
    case 'ridder':
      // vælg ridder: kun før kampen (eller mellem kampe)
      if (spil.fase === 'lobby' || spil.fase === 'slut') {
        s.ridder = RIDDERE.includes(besked.ridder) && (spil.todi || besked.ridder !== 'skytte') ? besked.ridder : 'gammel';
      }
      break;
    case 'slaa':
      if (spil.fase === 'kamp' && s.slagKlar <= 0 && s.undvigT < 0) {
        s.slagT = 0;
        s.slagRamt = false;
        s.slagStrejf = false;
        s.slagKlar = slagPause(s);
        spil.haendelser.push({ type: 'slag', slot });
      }
      break;
    case 'hop':
      if (spil.fase === 'kamp' && s.y <= 0.001) {
        s.vy = REGLER.hopFart;
        spil.haendelser.push({ type: 'hop', slot });
      }
      break;
    case 'undvig':
      if (spil.fase === 'kamp' && s.undvigKlar <= 0 && s.undvigT < 0) {
        let x = Number(besked.x) || 0, z = spil.todi ? 0 : Number(besked.z) || 0;
        let l = Math.hypot(x, z);
        if (spil.todi && l < 0.1) {
          // 2D uden joystick: spring væk fra modstanderen
          x = modstander.x >= s.x ? -1 : 1; l = 1;
        } else if (l < 0.1) {
          // Intet joystick: spring til siden (vinkelret på modstanderen)
          const dx = modstander.x - s.x, dz = modstander.z - s.z;
          const d = Math.hypot(dx, dz) || 1;
          x = -dz / d; z = dx / d; l = 1;
        }
        s.undvigRetning = { x: x / l, z: z / l };
        s.undvigT = 0;
        s.undvigKlar = REGLER.undvigPause;
        s.slagT = -1;
        spil.haendelser.push({ type: 'undvig', slot });
      }
      break;
    case 'givOp':
      // (STANDARD) Giv op = man taber runden
      if (spil.fase === 'kamp' || spil.fase === 'udgang') {
        spil.opgivet = slot;
        afslutRunde(spil, 1 - slot);
      }
      break;
    case 'opgrader':
      if (spil.fase === 'opgrader' && OPGRADERINGER[besked.id] && !s.opgraderinger.includes(besked.id) && !s.klar) {
        s.opgraderinger.push(besked.id);
        s.klar = true;
        if (modstander.klar || !flereOpgraderinger(modstander)) startNaesteRunde(spil);
      }
      break;
    case 'klar':
      // lobby: klar til kamp. slut: ny kamp.
      if (spil.fase === 'lobby' || spil.fase === 'slut') {
        s.klar = true;
        if (modstander.klar && modstander.forbundet) nyKamp(spil);
      } else if (spil.fase === 'opgrader' && !flereOpgraderinger(s)) {
        s.klar = true;
        if (modstander.klar || !flereOpgraderinger(modstander)) startNaesteRunde(spil);
      }
      break;
  }
}

function flereOpgraderinger(s) {
  return Object.keys(OPGRADERINGER).some((id) => !s.opgraderinger.includes(id));
}

function startNaesteRunde(spil) {
  spil.runde += 1;
  nyRunde(spil);
}

function afslutRunde(spil, vinderSlot) {
  if (spil.fase !== 'kamp' && spil.fase !== 'udgang') return;
  spil.rundeVinder = vinderSlot;
  spil.spillere[vinderSlot].sejre += 1;
  spil.haendelser.push({ type: 'ko', slot: 1 - vinderSlot });
  skiftFase(spil, 'rundeSlut');
}

// ---------- tiden går ----------

export function trin(spil, dt) {
  spil.faseTid += dt;
  const [a, b] = spil.spillere;
  const bådeForbundet = a.forbundet && b.forbundet;

  switch (spil.fase) {
    case 'lobby':
      return;
    case 'versus':
      if (spil.faseTid >= REGLER.versusTid) nyRunde(spil);
      return;
    case 'udgang': {
      // 3D: ridderne går selv ud af borgporten hen til startstedet.
      // 2D: porten går op, ridderne går lige ud af den, og så styrer man selv, om man vil frem eller tilbage.
      const { port, i_alt } = udgangTider(spil);
      const slutX = spil.todi ? REGLER.kampStart2d : KAMP_X;
      const andel = Math.max(0, Math.min(1, (spil.faseTid - port) / (i_alt - port)));
      for (const s of spil.spillere) {
        const side = s.slot === 0 ? -1 : 1;
        s.x = side * (START_X - andel * (START_X - slutX));
        s.z = 0;
        s.yaw = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        s.ganger = spil.faseTid >= port && andel < 1;
      }
      if (spil.faseTid >= i_alt) {
        for (const s of spil.spillere) s.ganger = false;
        skiftFase(spil, spil.todi ? 'kaemp' : 'kamp');
      }
      return;
    }
    case 'kaemp':
      if (spil.faseTid >= REGLER.kaempTid) skiftFase(spil, 'kamp');
      return;
    case 'opgrader':
    case 'slut':
      for (const s of spil.spillere) faldNed(s, dt);
      return;
    case 'kamp':
      if (!bådeForbundet) return; // pause, hvis en iPad mister forbindelsen
      kampTrin(spil, dt);
      return;
    case 'rundeSlut':
      flytPile(spil, dt, false);   // pile i luften flyver videre, men gør ikke skade
      // Et slag, der var i gang, når runden slutter, bliver gjort færdigt (uden at ramme)
      // – ellers fryser sværdet midt i luften og hakker frem og tilbage
      for (const s of spil.spillere) {
        // Var han oppe i et hop, falder han ned på jorden (han svæver ikke i luften)
        faldNed(s, dt);
        if (s.slagT < 0) continue;
        s.slagT += dt;
        if (s.slagT >= slagTider(spil, s).varighed) s.slagT = -1;
      }
      if (spil.faseTid >= REGLER.rundeSlutTid) {
        const v = spil.spillere[spil.rundeVinder];
        if (v.sejre >= REGLER.runderForSejr) {
          spil.vinder = v.slot;
          for (const s of spil.spillere) s.klar = false;
          skiftFase(spil, 'slut');
        } else {
          for (const s of spil.spillere) s.klar = !flereOpgraderinger(s);
          if (spil.spillere.every((s) => s.klar)) startNaesteRunde(spil);
          else skiftFase(spil, 'opgrader');
        }
      }
      return;
    default:
      return;
  }
}

// Tyngdekraften: op i et hop, og ned igen til jorden
function faldNed(s, dt) {
  if (s.y <= 0 && s.vy <= 0) { s.y = 0; s.vy = 0; return; }
  s.vy -= REGLER.tyngde * dt;
  s.y += s.vy * dt;
  if (s.y <= 0) { s.y = 0; s.vy = 0; }
}

function kampTrin(spil, dt) {
  const R = REGLER;
  for (const s of spil.spillere) {
    const m = spil.spillere[1 - s.slot];

    // nedtællinger
    s.slagKlar = Math.max(0, s.slagKlar - dt);
    s.undvigKlar = Math.max(0, s.undvigKlar - dt);
    s.ramtT += dt;

    if (s.liv <= R.saaretVed) s.saaret = true;

    // er han kommet under 13 liv, heler han langsomt – men kun ham selv, og først når udstyret er væk
    if (s.udstyr <= 0 && s.liv < R.heleUnder) {
      s.heleT += dt;
      if (s.heleT >= R.heleTid) { s.heleT -= R.heleTid; s.liv += 1; }
    } else s.heleT = 0;

    // bevægelse
    let vx, vz;
    if (s.undvigT >= 0) {
      s.undvigT += dt;
      vx = s.undvigRetning.x * R.undvigFart;
      vz = s.undvigRetning.z * R.undvigFart;
      if (s.undvigT >= R.undvigVarighed) s.undvigT = -1;
    } else {
      const f = s.slagT >= 0 ? fart(s) * 0.4 : fart(s); // langsommere mens man slår
      vx = s.bevaeg.x * f;
      vz = s.bevaeg.z * f;
    }
    s.vx = vx; s.vz = vz;
    s.x += (vx + s.kx) * dt;
    s.z += (vz + s.kz) * dt;
    const daemp = Math.exp(-8 * dt);
    s.kx *= daemp; s.kz *= daemp;

    // hop
    faldNed(s, dt);

    // hold dig inde på banen
    if (spil.todi) s.z = 0;
    const r = Math.hypot(s.x, s.z);
    const kant = spil.todi ? R.baneKant2d : R.arenaRadius;
    if (r > kant) { s.x *= kant / r; s.z *= kant / r; }

    // Ønske: de kigger altid på hinanden (står de oven i hinanden, kigger de samme vej som før)
    if (Math.hypot(m.x - s.x, m.z - s.z) > 0.05) s.yaw = Math.atan2(m.x - s.x, m.z - s.z);
    s.ganger = Math.hypot(vx, vz) > 0.3;
  }

  // 3D: de kan gå rundt om hinanden, men ikke stå inde i hinanden. 2D: de går lige igennem.
  if (!spil.todi) skilAd(spil);
  if (spil.todi) slag2d(spil, dt);
  else slag(spil, dt);
}

function skilAd(spil) {
  const R = REGLER;
  const [a, b] = spil.spillere;
  let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  if (d < R.afstand) {
    if (d < 1e-4) { dx = 1; dz = 0; d = 1; }
    const skub = (R.afstand - d) / 2;
    a.x -= (dx / d) * skub; a.z -= (dz / d) * skub;
    b.x += (dx / d) * skub; b.z += (dz / d) * skub;
  }
}

export function udgangTider(spil) {
  return spil.todi
    ? { port: REGLER.portTid2d, i_alt: REGLER.udgangTid2d }
    : { port: 0, i_alt: REGLER.udgangTid };
}

function slagPause(s) { return erSkytte(s) ? SKYD.pause : REGLER.slagPause; }

export function slagTider(spil, s) {
  if (erSkytte(s)) return { varighed: SKYD.varighed, rammer: SKYD.slip };
  if (!spil.todi) return { varighed: REGLER.slagVarighed, rammer: REGLER.slagRammer };
  const bane = svaerdBane(s);
  return { varighed: bane.varighed, rammer: bane.klinger[0][0] / 30 };
}

// ---------- slag i 2D: sværdet rammer der, hvor man ser det i videoen ----------
function svaerdBane(s) {
  return s.opgraderinger.includes('hest') ? SVAERD_BANE.hest : SVAERD_BANE[s.ridder] || SVAERD_BANE.gammel;
}
// Klingen lige nu [x0, y0, x1, y1] set fra ridderen selv, eller null, hvis den ikke er svunget frem
export function klinge(s) {
  if (s.slagT < 0 || erSkytte(s)) return null;
  const billede = Math.floor(s.slagT * 30 + 1e-6);
  const k = svaerdBane(s).klinger.find(([fra, til]) => billede >= fra && billede < til);
  if (!k) return null;
  const [, , x0, y0, x1, y1] = k, mere = s.opgraderinger.includes('svaerd') ? LAENGERE : 0;
  return [x0, y0, x1 + mere, y1];
}
// Så langt væk kan modstanderen stå og stadig blive ramt ordentligt (robotten bruger det)
export function raekkevidde(s) {
  if (erSkytte(s)) return s.opgraderinger.includes('hest') ? 11 : 14;
  const bane = svaerdBane(s), mere = s.opgraderinger.includes('svaerd') ? LAENGERE : 0;
  return Math.max(...bane.klinger.map((k) => k[4])) + mere - REGLER.dybde + REGLER.krop2d.foran;
}
// Hvor meget af linjen fra a til b er inde i kassen?
function indeI(ax, ay, bx, by, x0, x1, y0, y1) {
  let fra = 0, til = 1;
  for (const [p, d, lav, hoej] of [[ax, bx - ax, x0, x1], [ay, by - ay, y0, y1]]) {
    if (Math.abs(d) < 1e-9) { if (p < lav || p > hoej) return 0; continue; }
    const a = (lav - p) / d, b = (hoej - p) / d;
    fra = Math.max(fra, Math.min(a, b)); til = Math.min(til, Math.max(a, b));
  }
  return til > fra ? (til - fra) * Math.hypot(bx - ax, by - ay) : 0;
}
// Hvor langt er sværdet inde på modstanderens krop (meter)? Hans sværd tæller ikke med.
export function dybdePaaKroppen(s, m) {
  const k = klinge(s);
  if (!k || m.undvigT >= 0) return 0;
  const K = REGLER.krop2d, afst = Math.abs(m.x - s.x), op = (m.y - s.y) * REGLER.hop2d;
  let bund = K.bund + op, top = K.top + op;
  if (s.opgraderinger.includes('hest')) bund = Math.min(bund, op);
  if (m.opgraderinger.includes('hest')) top += 1;                       // rytteren sidder højere
  const kasse = [afst - K.foran, afst + K.bagved, bund, top];
  // også fæstet og hænderne lige foran ham selv, hvis de står helt tæt
  return indeI(k[0], k[1], k[2], k[3], ...kasse) + indeI(0.2, k[1], k[0], k[1], ...kasse);
}
// Er begge sværd svunget frem på samme tid, og kan de nå hinanden?
function svaerdeneMoedes(a, b) {
  const ka = klinge(a), kb = klinge(b);
  return !!ka && !!kb && Math.abs(a.y - b.y) < 1 && ka[2] + kb[2] >= Math.abs(a.x - b.x);
}
// Svinger han også, og er hans sværd lige ved at komme frem?
function svaerdPaaVej(m) {
  if (m.slagT < 0 || m.slagRamt || erSkytte(m)) return false;
  const om = svaerdBane(m).klinger[0][0] / 30 - m.slagT;
  return om > 0 && om <= REGLER.klingVent;
}

function slag2d(spil, dt) {
  const [a, b] = spil.spillere;
  for (const s of spil.spillere) if (s.slagT >= 0) s.slagT += dt;

  // Ønske: rammer sværdene hinanden, tager ingen skade – de klinger
  if (!a.slagRamt && !b.slagRamt && svaerdeneMoedes(a, b)) {
    a.slagRamt = b.slagRamt = true;
    const ret = Math.sign(b.x - a.x) || 1;
    a.kx = -ret * REGLER.klingSkub; b.kx = ret * REGLER.klingSkub;
    const hoejde = (klinge(a)[3] + klinge(b)[3]) / 2 / REGLER.hop2d + Math.max(a.y, b.y);
    spil.haendelser.push({ type: 'klang', x: (a.x + b.x) / 2, y: hoejde });
  }

  for (const s of spil.spillere) {
    if (s.slagT < 0) continue;
    if (erSkytte(s)) {
      if (!s.slagRamt && s.slagT >= SKYD.slip) { s.slagRamt = true; skydPil(spil, s); }
      if (s.slagT >= SKYD.varighed) s.slagT = -1;
      continue;
    }
    const m = spil.spillere[1 - s.slot], bane = svaerdBane(s);
    if (!s.slagRamt) {
      const dybde = dybdePaaKroppen(s, m);
      if (dybde > 0) s.slagStrejf = true;
      if (dybde >= REGLER.dybde && !svaerdPaaVej(m)) {
        s.slagRamt = true;
        giveSkade(spil, s, m);
        if (m.liv <= 0) { afslutRunde(spil, s.slot); return; }
      } else if (s.slagT * 30 >= bane.klinger[bane.klinger.length - 1][1]) {
        s.slagRamt = true;                                              // sværdet er trukket tilbage uden at ramme
        spil.haendelser.push(s.slagStrejf ? { type: 'strejf', slot: m.slot } : { type: 'forbi', slot: s.slot });
      }
    }
    if (s.slagT >= bane.varighed) s.slagT = -1;
  }
  flytPile(spil, dt, true);
}

// ---------- pile ----------
function skydPil(spil, s) {
  const m = spil.spillere[1 - s.slot], ret = Math.sign(m.x - s.x) || (s.yaw >= 0 ? 1 : -1);
  const hest = s.opgraderinger.includes('hest'), mHest = m.opgraderinger.includes('hest');
  const op = s.y * REGLER.hop2d + (hest ? SKYD.rytter : 0);
  spil.pile.push({
    slot: s.slot, t: 0, bedre: s.opgraderinger.includes('svaerd'),
    fraX: s.x,               // står modstanderen helt tæt på, rammer pilen ham, idet den slippes
    x: s.x + ret * SKYD.fra.x, y: SKYD.fra.y + op, vx: ret * SKYD.fart,
    vy: hest === mHest ? SKYD.op : hest ? SKYD.opRider : SKYD.opModRytter,
  });
  spil.haendelser.push({ type: 'skud', slot: s.slot });
}
// Hvor rammer pilen ham, når den er så højt oppe? null = over hovedet på ham
export function pilRammer(m, y) {
  const hest = m.opgraderinger.includes('hest');
  const h = y - m.y * REGLER.hop2d - (hest ? SKYD.rytter : 0);   // højden over hans fødder
  if (h > SKYD.top || h < (hest ? -SKYD.rytter : 0)) return null;
  return h >= SKYD.hjelmFra ? 'hjelm' : h >= SKYD.hovedFra ? 'hoved' : 'krop';
}
function flytPile(spil, dt, kanRamme) {
  const K = REGLER.krop2d;
  spil.pile = spil.pile.filter((p) => {
    const x0 = p.fraX ?? p.x, y0 = p.y, ret = Math.sign(p.vx);
    p.fraX = undefined;
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt - SKYD.tyngde * dt * dt / 2;
    p.vy -= SKYD.tyngde * dt;
    const m = spil.spillere[1 - p.slot];
    if (kanRamme && spil.fase === 'kamp' && m.undvigT < 0) {
      const a = (x0 - m.x) * ret, b = (p.x - m.x) * ret;         // pilespidsen før og nu, set fra ham
      if (b >= -K.foran && a <= K.bagved) {
        const andel = Math.max(0, Math.min(1, (-K.foran - a) / (b - a)));
        const hvor = pilRammer(m, y0 + (p.y - y0) * andel);
        if (hvor) {
          tagSkade(spil, m, SKYD.skade[hvor] + (p.bedre ? SKYD.bedre : 0), { hvor, kunEget: hvor === 'hoved' });
          m.kx = ret * SKYD.skub;
          if (m.liv <= 0) afslutRunde(spil, p.slot);
          return false;
        }
      }
    }
    if (p.y > 0) return true;
    spil.haendelser.push({ type: 'pilJord', slot: p.slot, x: p.x, ret, bedre: p.bedre });   // forbi: den sidder i græsset
    return false;
  });
}

// Han mister liv. hvor: 'svaerd', eller hvor pilen ramte. Udstyret tager skaden først (kunEget: kun hans eget liv).
function tagSkade(spil, m, dmg, { hvor = 'svaerd', kunEget = false } = {}) {
  if (m.opgraderinger.includes('skjold')) dmg = Math.round(dmg * 2 / 3);
  const paaUdstyr = kunEget ? 0 : Math.min(m.udstyr, dmg), paaHam = Math.min(m.liv, dmg - paaUdstyr);
  m.udstyr -= paaUdstyr;
  m.liv -= paaHam;
  m.ramtT = 0;
  const liv = m.liv + m.udstyr, halvt = (maxLiv(m) + maxUdstyr(m)) * REGLER.blodVed;
  spil.haendelser.push({
    type: 'ramt', slot: m.slot, skade: dmg, hvor,
    jern: !erSkytte(m) && hvor !== 'hoved',                       // pilskytten har ikke jern på, så der klinger det ikke
    blod: liv <= halvt || erSkytte(m) || (spil.todi && paaHam > 0),
    splat: liv < REGLER.splatVed || (spil.todi && m.liv <= REGLER.saaretVed),
  });
}

function giveSkade(spil, s, m) {
  tagSkade(spil, m, skade(s));
  const afst = Math.hypot(m.x - s.x, m.z - s.z) || 1;
  m.kx = ((m.x - s.x) / afst) * 6;
  m.kz = ((m.z - s.z) / afst) * 6;
}

// ---------- slag i 3D ----------
// Rammer sværdet? 'ramt' = ind på kroppen (skade), 'strejf' = kun spidsen rører (ingen skade), 'forbi' = rammer ikke
export function traeffer(s, m) {
  const R = REGLER;
  if (Math.abs(m.y - s.y) >= 1.2 || m.undvigT >= 0) return 'forbi';
  // modstanderen skal stå foran (i den retning ridderen kigger)
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
  const frem = (m.x - s.x) * fx + (m.z - s.z) * fz;
  if (frem < -R.kropHalv) return 'forbi';
  const kant = Math.hypot(m.x - s.x, m.z - s.z) - R.kropHalv; // afstand til kroppens forkant
  const spids = svaerdSpids(s);
  if (kant <= spids - R.strejf) return 'ramt';
  if (kant <= spids) return 'strejf';
  return 'forbi';
}

function slag(spil, dt) {
  for (const s of spil.spillere) {
    if (s.slagT < 0) continue;
    const { varighed, rammer } = slagTider(spil, s);
    const forrige = s.slagT;
    s.slagT += dt;
    const m = spil.spillere[1 - s.slot];
    if (!s.slagRamt && forrige < rammer && s.slagT >= rammer) {
      s.slagRamt = true;
      const udfald = traeffer(s, m);
      if (udfald === 'strejf') spil.haendelser.push({ type: 'strejf', slot: m.slot });
      if (udfald === 'ramt') {
        giveSkade(spil, s, m);
        if (m.liv <= 0) { afslutRunde(spil, s.slot); return; }
      } else if (udfald === 'forbi') {
        spil.haendelser.push({ type: 'forbi', slot: s.slot });
      }
    }
    if (s.slagT >= varighed) s.slagT = -1;
  }
}

// Det, der sendes til iPads (små tal, ingen interne felter)
export function tilstand(spil) {
  const rund = (v) => Math.round(v * 100) / 100;
  return {
    t: 'tilstand',
    fase: spil.fase,
    faseTid: rund(spil.faseTid),
    runde: spil.runde,
    rundeVinder: spil.rundeVinder,
    vinder: spil.vinder,
    opgivet: spil.opgivet,
    runderForSejr: REGLER.runderForSejr,
    portTid: udgangTider(spil).port,
    // pilene: højden er i hop-meter ligesom riddernes y, så iPad'en kan tegne dem samme sted
    pile: spil.pile.map((p) => ({ slot: p.slot, x: rund(p.x), y: rund(p.y / REGLER.hop2d), vx: p.vx, vy: rund(p.vy / REGLER.hop2d), t: rund(p.t), bedre: p.bedre })),
    pilTyngde: SKYD.tyngde / REGLER.hop2d,
    spillere: spil.spillere.map((s) => ({
      slot: s.slot,
      navn: s.navn,
      forbundet: s.forbundet,
      klar: s.klar,
      x: rund(s.x), y: rund(s.y), z: rund(s.z),
      yaw: rund(s.yaw),
      liv: s.liv,
      maxLiv: maxLiv(s),
      udstyr: s.udstyr,
      maxUdstyr: maxUdstyr(s),
      sejre: s.sejre,
      opgraderinger: s.opgraderinger,
      slagT: rund(s.slagT),
      slagVarighed: slagTider(spil, s).varighed,
      slagRammer: slagTider(spil, s).rammer,      // her er sværdet svunget frem (sekunder inde i slaget)
      slagKlar: rund(s.slagKlar),
      slagPause: slagPause(s),
      undvigT: rund(s.undvigT),
      undvigKlar: rund(s.undvigKlar),
      ramtT: rund(Math.min(s.ramtT, 9)),
      saaret: s.saaret || s.liv <= REGLER.saaretVed,
      ganger: !!s.ganger,
      robot: !!s.robot,
      ridder: s.ridder,
    })),
  };
}
