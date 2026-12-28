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
  slagVarighed2d: 0.75,     // 2D: video "ridderangreb" (28 billeder, lidt hurtigere end i videoen)
  slagRammer2d: 0.33,       // 2D: det øjeblik i videoen, hvor sværdet hugger fremad
  slagRammer2dNy: 0.6,      // 2D, den nye ridder (swing.mp4): han trækker sværdet langt tilbage først –
                            // det kommer frem i billede 19 af 23 (0,62 s)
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
  runderForSejr: 3,         // (STANDARD) først til 3 vundne runder
  versusTid: 3,
  udgangTid: 2.5,           // ridderne går ud af borgen
  portTid2d: 1.0,           // 2D: først går porten op (vindebroen falder ned) …
  udgangTid2d: 1.7,         // … så går ridderne lige ud af porten (i alt 1,7 s), og derfra styrer man selv
  kampStart2d: 13.6,        // 2D: her er han lige kommet ud af porten (den står ved 15,6)
  baneKant2d: 18,           // 2D: man kan gå helt tilbage til lidt forbi porten (porten står ved 15,6)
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

function nySpiller(slot) {
  return {
    slot,
    navn: slot === 0 ? 'Rød ridder' : 'Blå ridder',
    forbundet: false,
    klar: false,
    ridder: 'gammel',        // hvilken ridder man styrer: 'gammel' eller 'ny' (nye ridder) – kun udseendet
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
    bevaeg: { x: 0, z: 0 },  // joystick (allerede omregnet til verden af iPad'en)
    slagT: -1,               // sekunder siden slaget startede, -1 = slår ikke
    slagRamt: false,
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
    fase: 'lobby',           // lobby → versus → udgang → kamp → rundeSlut → opgrader → … → slut
    faseTid: 0,
    runde: 1,
    rundeVinder: -1,
    vinder: -1,
    opgivet: -1,
    spillere: [nySpiller(0), nySpiller(1)],
    haendelser: [],          // lyde/effekter til iPads: { type, slot }
  };
}

export function maxLiv(s) {
  return s.opgraderinger.includes('rustning') ? REGLER.maxLivRustning : REGLER.maxLiv;
}
function fart(s) {
  return REGLER.fart * (s.opgraderinger.includes('hest') ? 1.6 : 1);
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
    s.klar = false;
  }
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
      if (spil.fase === 'lobby' || spil.fase === 'slut') s.ridder = besked.ridder === 'ny' ? 'ny' : 'gammel';
      break;
    case 'slaa':
      if (spil.fase === 'kamp' && s.slagKlar <= 0 && s.undvigT < 0) {
        s.slagT = 0;
        s.slagRamt = false;
        s.slagKlar = REGLER.slagPause;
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
        skiftFase(spil, 'kamp');
      }
      return;
    }
    case 'opgrader':
    case 'slut':
      for (const s of spil.spillere) faldNed(s, dt);
      return;
    case 'kamp':
      if (!bådeForbundet) return; // pause, hvis en iPad mister forbindelsen
      kampTrin(spil, dt);
      return;
    case 'rundeSlut':
      // Et slag, der var i gang, når runden slutter, bliver gjort færdigt (uden at ramme)
      // – ellers fryser sværdet midt i luften og hakker frem og tilbage
      for (const s of spil.spillere) {
        // Var han oppe i et hop, falder han ned på jorden (han svæver ikke i luften)
        faldNed(s, dt);
        if (s.slagT < 0) continue;
        s.slagT += dt;
        if (s.slagT >= slagTider(spil).varighed) s.slagT = -1;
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
  slag(spil, dt);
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

export function slagTider(spil, s) {
  return spil.todi
    ? { varighed: REGLER.slagVarighed2d, rammer: s && s.ridder === 'ny' ? REGLER.slagRammer2dNy : REGLER.slagRammer2d }
    : { varighed: REGLER.slagVarighed, rammer: REGLER.slagRammer };
}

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
      const afst = Math.hypot(m.x - s.x, m.z - s.z);
      const udfald = traeffer(s, m);
      if (udfald === 'strejf') spil.haendelser.push({ type: 'strejf', slot: m.slot });
      if (udfald === 'ramt') {
        let dmg = skade(s);
        if (m.opgraderinger.includes('skjold')) dmg = Math.round(dmg * 2 / 3);
        m.liv = Math.max(0, m.liv - dmg);
        m.ramtT = 0;
        const d2 = afst || 1;
        m.kx = ((m.x - s.x) / d2) * 6;
        m.kz = ((m.z - s.z) / d2) * 6;
        spil.haendelser.push({ type: 'ramt', slot: m.slot, skade: dmg, blod: m.liv <= maxLiv(m) * REGLER.blodVed, splat: m.liv < REGLER.splatVed });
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
    slagVarighed: slagTider(spil).varighed,
    portTid: udgangTider(spil).port,
    spillere: spil.spillere.map((s) => ({
      slot: s.slot,
      navn: s.navn,
      forbundet: s.forbundet,
      klar: s.klar,
      x: rund(s.x), y: rund(s.y), z: rund(s.z),
      yaw: rund(s.yaw),
      liv: s.liv,
      maxLiv: maxLiv(s),
      sejre: s.sejre,
      opgraderinger: s.opgraderinger,
      slagT: rund(s.slagT),
      slagKlar: rund(s.slagKlar),
      undvigT: rund(s.undvigT),
      undvigKlar: rund(s.undvigKlar),
      ramtT: rund(Math.min(s.ramtT, 9)),
      saaret: s.liv <= REGLER.saaretVed,
      ganger: !!s.ganger,
      robot: !!s.robot,
      ridder: s.ridder,
    })),
  };
}
