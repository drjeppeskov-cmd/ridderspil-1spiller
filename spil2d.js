// 2D-udgaven af ridderspillet: egen baggrund og ridder, set helt fra siden.
// Skærme, knapper og forbindelse er de samme som i 3D-udgaven (spil.js) – kun tegningen er anderledes.
// Kører i sit eget "rum" på serveren (/ws2d), så 2D og 3D ikke blander sig.
import { lavFigurer, hentKaemp, tegnKaemp, tegnRidder, tegnHug, tegnBlod, blodPaaJorden, tegnPil, goerSkytteKlar, tegnBaggrund as tegnBaggrundsBillede, FARVER, RIDDER_HOEJDE, HEST_HOEJDE, BAGGRUND } from './tegning2d.js';
import * as lyd from './lyd.js';
import * as musik from './musik.js';
import { lokalForbindelse } from './lokalt-spil.js';

// Uden PC (1-spiller-udgaven, der kan gemmes på iPad'en): kampen mod robotten regnes her på iPad'en
const UDEN_PC = document.documentElement.dataset.udenPc === '1';
if (UDEN_PC) {
  document.body.classList.add('uden-pc');
  // gem spillet på iPad'en, så det også virker uden internet
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  // udgaven står med småt på startskærmen, så man kan se, om iPad'en har fået den nyeste
  const udgave = document.documentElement.dataset.udgave;
  if (udgave) {
    const p = document.createElement('p');
    p.className = 'lille-tekst udgave';
    p.textContent = 'udgave ' + udgave;
    document.getElementById('deltagBoks').appendChild(p);
  }
}
// Fra hjemmeskærmen: iPad'ens egne mål med småt på startskærmen, så en stribe i bunden kan findes
function visMaal() {
  const el = document.querySelector('.udgave');
  if (!el || !FRA_HJEMMESKAERM) return;
  const vv = window.visualViewport, r = maaler.getBoundingClientRect(), cs = getComputedStyle(maaler);
  el.textContent = `udgave ${document.documentElement.dataset.udgave} · skærm ${screen.width}×${screen.height}` +
    ` · vindue ${innerWidth}×${innerHeight} · vv ${vv ? Math.round(vv.height) + '+' + Math.round(vv.offsetTop) : '-'}` +
    ` · lvh ${Math.round(r.top)}/${Math.round(r.height)} · kant ${cs.paddingTop}/${cs.paddingBottom} · spil ${W}×${H}`;
}

const $ = (id) => document.getElementById(id);

const OPGRADERINGER = [
  { id: 'skjold',   ikon: '🛡️', titel: 'Skjold',      tekst: 'Tager 1/3 mindre skade' },
  { id: 'svaerd',   ikon: '🗡️', titel: 'Bedre sværd', tekst: 'Slår hårdere og længere' },
  { id: 'rustning', ikon: '🦺', titel: 'Rustning',    tekst: 'Flere liv' },
  { id: 'hest',     ikon: '🐴', titel: 'Hest',        tekst: 'Meget hurtigere' },
];

// Pilskytten har en bue i stedet for et sværd
const SKYTTE_KORT = {
  svaerd: { ikon: '🏹', titel: 'Bedre bue', tekst: 'Pilene skader 1 mere' },
  rustning: { ikon: '🦺', titel: 'Rustning', tekst: 'Lidt udstyr (5 liv)' },
};
const kortTil = (o, s) => ({ ...o, ...(s && s.ridder === 'skytte' ? SKYTTE_KORT[o.id] : null) });
const RIDDER_NAVN = { gammel: 'den gamle', ny: 'den nye', skytte: 'pilskytten' };

// ---------- lærred ----------
const laerred = $('laerred');
const ctx = laerred.getContext('2d');
let W = 0, H = 0, DPR = 1;
// Spillet fylder den del af siden, man faktisk kan se. Er Safari zoomet ind (fx side-zoom på iPad),
// er det kun et hjørne af siden – så lægges hele spillet (lærred, knapper og joystick) ind i det hjørne.
const FRA_HJEMMESKAERM = navigator.standalone === true ||
  window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
  new URLSearchParams(location.search).has('hjemmeskaerm');   // (til at prøve det af på PC'en)
if (FRA_HJEMMESKAERM) document.documentElement.classList.add('hjemmeskaerm');
// usynlig kasse på hele skærmen (100lvh), som bruges til at måle skærmen fra hjemmeskærmen
const maaler = document.createElement('div');
maaler.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;visibility:hidden;pointer-events:none;' +
  'padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);box-sizing:border-box';
document.documentElement.appendChild(maaler);
function tilpasStoerrelse() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const vv = window.visualViewport;
  W = Math.round(vv ? vv.width : window.innerWidth);
  H = Math.round(vv ? vv.height : window.innerHeight);
  // Startet fra hjemmeskærmen: Safari kan måle skærmen for lav (uden statuslinjen), så der kom en
  // blå stribe i bunden. Der er hverken zoom eller adresselinje, så spillet fylder hele skærmen.
  if (FRA_HJEMMESKAERM) {
    const lang = Math.max(screen.width, screen.height), kort = Math.min(screen.width, screen.height);
    const liggende = window.innerWidth > window.innerHeight;
    const sw = liggende ? lang : kort, sh = liggende ? kort : lang;
    // (kun hvis spillet næsten fylder skærmen – ikke hvis det kører i et mindre vindue ved siden af noget andet)
    if (W > sw * 0.85 && H > sh * 0.8) { W = Math.max(W, sw); H = Math.max(H, sh); }
    const r = maaler.getBoundingClientRect();
    if (r.height > H && r.height <= sh + 2) H = Math.round(r.height);
    if (r.width > W && r.width <= sw + 2) W = Math.round(r.width);
  }
  const rod = document.body.style;
  rod.setProperty('--synlig-b', W + 'px');
  rod.setProperty('--synlig-h', H + 'px');
  // Selve siden skal også være så høj som skærmen, ellers tegner iPad'en ikke det nederste stykke.
  // Knapperne holdes inden for det, iPad'en siger, man kan se (--kant), så de aldrig ligger under kanten.
  if (FRA_HJEMMESKAERM) {
    document.documentElement.style.height = H + 'px';
    rod.setProperty('--kant', Math.max(0, H - window.innerHeight) + 'px');
  }
  rod.setProperty('--synlig-x', (vv ? vv.offsetLeft : 0) + 'px');
  rod.setProperty('--synlig-y', (vv ? vv.offsetTop : 0) + 'px');
  document.body.classList.toggle('lav', H <= 500);
  // kun når målet er ændret – ellers bliver billedet slettet (og kan blinke) hver gang, der måles
  const bw = Math.round(W * DPR), bh = Math.round(H * DPR);
  if (laerred.width !== bw || laerred.height !== bh) { laerred.width = bw; laerred.height = bh; }
  visMaal();
}
window.addEventListener('resize', tilpasStoerrelse);
tilpasStoerrelse();

// iPad: siden skal altid passe til det, man kan se, så styringen kan nås.
// Safari kan efterlade siden rullet op, når tastaturet lukker (efter man har skrevet sit navn),
// eller være zoomet ind. Så flyttes spillet hen, hvor man kigger.
function passTilSkaermen() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return; // mens man skriver
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  tilpasStoerrelse();
}
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', passTilSkaermen);
  window.visualViewport.addEventListener('scroll', passTilSkaermen);
}
window.addEventListener('orientationchange', () => setTimeout(passTilSkaermen, 300));
window.addEventListener('pageshow', passTilSkaermen);
document.addEventListener('focusout', () => setTimeout(passTilSkaermen, 100));
setInterval(passTilSkaermen, 1000);
// dobbelttryk må ikke zoome
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

let figurer = null;
lavFigurer().then((f) => { figurer = f; sendSkaerm('figurer klar'); }, (e) => send({ t: 'skaerm', hvorfor: 'figurer fejlede: ' + e.message }));

let kaemp = null;             // video "KÆMP!"
let kaempKlang = false;       // har sværdene i videoen klinget?
hentKaemp().then((k) => { kaemp = k; }, () => {});

// ---------- forbindelse til PC'en ----------
let ws = null;
let mitSlot = -1;
let tilskuer = false;
let senest = null;            // seneste tilstand fra serveren
let senestTid = 0;
let forrigeFase = '';

function forbind() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = UDEN_PC ? lokalForbindelse() : new WebSocket(`${proto}://${location.host}/ws2d`);
  ws.onopen = () => {
    $('forbindelse').classList.add('skjult');
    sendSkaerm('forbundet');
    // Var vi med før (fx iPad'en gik i dvale), hopper vi ind igen på samme plads
    const gemt = sessionStorage.getItem('slot2d');
    if (gemt !== null) send({ t: 'deltag', navn: sessionStorage.getItem('navn') || '', slot: Number(gemt), robot: sessionStorage.getItem('robot2d') === '1' });
  };
  ws.onmessage = (e) => modtag(JSON.parse(e.data));
  ws.onclose = () => {
    $('forbindelse').classList.remove('skjult');
    setTimeout(forbind, 1500);
  };
}
function send(b) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(b)); }

// Fejlsøgning: skærmens mål, og hvor mange gange siden er indlæst, skrives i serverens log
const indlaesninger = Number(sessionStorage.getItem('indlaesninger') || 0) + 1;
sessionStorage.setItem('indlaesninger', String(indlaesninger));
function sendSkaerm(hvorfor) {
  const vv = window.visualViewport;
  send({ t: 'skaerm', hvorfor, indlaesninger,
    vindue: `${innerWidth}x${innerHeight}`, skaerm: `${screen.width}x${screen.height}`, dpr: devicePixelRatio,
    vv: vv ? `${Math.round(vv.width)}x${Math.round(vv.height)} zoom ${vv.scale.toFixed(2)} @${Math.round(vv.offsetLeft)},${Math.round(vv.offsetTop)}` : '-',
    rul: `${scrollX},${scrollY}`, side: `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}`,
    lærred: `${laerred.width}x${laerred.height}`, figurer: !!figurer, ua: navigator.userAgent.slice(0, 120) });
}
window.addEventListener('error', (e) => send({ t: 'skaerm', hvorfor: 'fejl: ' + e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno }));
window.addEventListener('unhandledrejection', (e) => send({ t: 'skaerm', hvorfor: 'fejl: ' + (e.reason && e.reason.message || e.reason) }));
window.addEventListener('resize', () => setTimeout(() => sendSkaerm('ændret størrelse'), 300));
forbind();

function modtag(b) {
  if (b.t === 'velkommen') {
    mitSlot = b.slot;
    tilskuer = false;
    sessionStorage.setItem('slot2d', String(b.slot));
    // den ridder, man sidst valgte på denne iPad
    const ridder = localStorage.getItem('ridder2d');
    if (ridder) send({ t: 'ridder', ridder });
    return;
  }
  if (b.t === 'fuld') { tilskuer = true; mitSlot = -1; return; }
  if (b.t === 'tilstand') {
    senest = b;
    senestTid = performance.now();
    for (const h of b.haendelser || []) haendelse(h);
    opdaterSkaerme(b);
  }
}

// ---------- lyde og gnister ----------
const gnister = [];
const jordPile = [];          // pile, der ramte forbi og sidder i græsset resten af runden
const blod = [];              // blodet fra slagene i denne runde – det bliver liggende, til en ny runde starter
let rystelse = 0;

function haendelse(h) {
  switch (h.type) {
    case 'slag': visning[h.slot].svingKlar = senest.spillere[h.slot].ridder !== 'skytte'; break;   // lyden kommer, når sværdet svinges frem (i tegn)
    case 'skud': lyd.spil('skud'); break;                   // pilskytten slipper pilen
    case 'pilJord': lyd.spil('pilJord'); jordPile.push(h); break;
    case 'undvig': lyd.spil('undvig'); break;
    case 'hop': lyd.spil('hop'); break;
    case 'strejf': {
      // kun spidsen: få hvide gnister, ingen skade
      lyd.spil('strejf');
      const p = visning[h.slot];
      for (let i = 0; i < 5; i++) gnister.push({ x: p.x, y: 1.3 + p.y, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3, liv: 0.3, hvid: true });
      break;
    }
    case 'klang':
      // sværdene ramte hinanden: de klinger, og gnisterne flyver, men ingen tager skade
      lyd.spil('klang');
      for (let i = 0; i < 22; i++) gnister.push({ x: h.x, y: h.y, vx: (Math.random() - 0.5) * 9, vy: Math.random() * 7 - 1, liv: 0.45, hvid: i % 2 === 0 });
      break;
    case 'ko': break;   // dødslyden kommer, når han falder om (se nedenfor)
    case 'ramt': {
      if (h.jern) lyd.spil('rustning');   // kun når det rammer jern – ikke ansigtet og ikke pilskytten
      const p = visning[h.slot];
      if (h.blod) {
        blod.push({ slot: h.slot, x: p.x, y: p.y, retning: p.retning, t: 0, slags: 'blod' });
        if (h.splat) blod.push({ slot: h.slot, x: p.x, y: p.y, retning: p.retning, t: 0, slags: 'splat' });   // under 15 liv
        lyd.spilBlod();
      } else for (let i = 0; i < 16; i++) {   // har han mange liv, er det bare gnister
        gnister.push({ x: p.x, y: 1.3 + p.y, vx: (Math.random() - 0.5) * 7, vy: Math.random() * 6, liv: 0.5 });
      }
      if (h.slot === mitSlot) rystelse = 0.35;
      break;
    }
    case 'fase':
      if (h.fase === 'versus') lyd.spil('tromme');
      if (figurer && (h.fase === 'versus' || h.fase === 'udgang')) for (const s of senest.spillere) goerSkytteKlar(figurer, s);
      if (kaemp && h.fase === 'udgang') kaemp.goerKlar().catch(() => {});
      else if (kaemp && h.fase !== 'kaemp') kaemp.slip();
      if (h.fase === 'kaemp') { lyd.spil('kaemp'); kaempKlang = false; }
      break;
  }
}

// ---------- skærme, knapper og joystick (samme som i 3D) ----------
let givOpSikker = 0;

function navnPaa(s) { return s.navn; }

function opdaterSkaerme(b) {
  const f = b.fase;
  const [a, c] = b.spillere;
  const mig = mitSlot >= 0 ? b.spillere[mitSlot] : null;
  const anden = mitSlot >= 0 ? b.spillere[1 - mitSlot] : null;

  $('lobby').classList.toggle('skjult', f !== 'lobby');
  $('versus').classList.toggle('skjult', f !== 'versus');
  $('opgrader').classList.toggle('skjult', !(f === 'opgrader' && mig));
  $('slut').classList.toggle('skjult', f !== 'slut');
  const iKamp = f === 'udgang' || f === 'kamp' || f === 'rundeSlut' || (f === 'opgrader' && !mig);
  $('hud').classList.toggle('skjult', !iKamp);
  const styrer = !!(mig && (f === 'kamp' || f === 'udgang'));
  // skjules styringen, mens man holder joysticket (runden slutter), kommer der aldrig et "slip" –
  // så ville ridderen blive ved med at gå af sig selv i næste runde
  if (!styrer) nulstilJoy();
  $('styring').classList.toggle('skjult', !styrer);
  $('givOp').classList.toggle('skjult', !(mig && f === 'kamp'));

  // lobby
  const med = mitSlot >= 0;
  $('deltagBoks').classList.toggle('skjult', med || tilskuer);
  $('ventBoks').classList.toggle('skjult', !med);
  $('fuld').classList.toggle('skjult', !tilskuer);
  $('tilskuerBesked').classList.toggle('skjult', !(tilskuer && f !== 'lobby'));
  if (med) {
    $('duEr').textContent = `Du er den ${FARVER[mitSlot].navn} ridder`;
    $('duEr').style.color = FARVER[mitSlot].css;
    for (const s of b.spillere) {
      const el = $('status' + s.slot);
      el.style.color = FARVER[s.slot].css;
      el.textContent = !s.forbundet
        ? `${s.slot === 0 ? 'Rød' : 'Blå'}: venter på en spiller…`
        : `${s.robot ? '🤖 ' : ''}${s.navn} (${RIDDER_NAVN[s.ridder]}): ${s.klar ? 'klar ✔' : 'gør sig klar…'}`;
    }
    visRidderValg(mig);
    $('bModRobot').classList.toggle('skjult', !(f === 'lobby' && !anden.forbundet));
    $('bKlar').disabled = mig.klar;
    $('bKlar').textContent = mig.klar ? (anden.forbundet ? `Venter på ${anden.navn}…` : 'Venter på den anden spiller…') : 'Klar til kamp!';
  }

  // versus
  if (f === 'versus' && forrigeFase !== 'versus') {
    $('vs0').textContent = a.navn; $('vs1').textContent = c.navn;
    for (const id of ['vs0', 'vs1']) { const el = $(id); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
  }

  // HUD
  for (const s of b.spillere) {
    $('navn' + s.slot).textContent = s.navn + (s.forbundet ? '' : ' (væk)');
    // to bjælker: livet på udstyret (pilskytten har ikke noget) og ridderens eget liv
    $('liv' + s.slot).style.width = `${Math.max(0, (s.liv / s.maxLiv) * 100)}%`;
    $('livTal' + s.slot).textContent = `❤️ ${s.liv}`;
    $('udstyrBar' + s.slot).classList.toggle('skjult', !s.maxUdstyr);
    $('udstyr' + s.slot).style.width = `${s.maxUdstyr ? (s.udstyr / s.maxUdstyr) * 100 : 0}%`;
    $('udstyrTal' + s.slot).textContent = `🛡️ ${s.udstyr}`;
    $('sejre' + s.slot).textContent = '★'.repeat(s.sejre) + '☆'.repeat(Math.max(0, b.runderForSejr - s.sejre));
  }
  $('runde').textContent = `Runde ${b.runde}`;

  // store beskeder midt på skærmen
  let tekst = '', lille = false;
  if (f === 'udgang') tekst = `Runde ${b.runde}`;
  else if (f === 'kamp' && b.spillere.some((s) => !s.forbundet)) {
    tekst = `Venter på ${b.spillere.find((s) => !s.forbundet).navn}…`; lille = true;
  } else if (f === 'rundeSlut') {
    const v = b.spillere[b.rundeVinder];
    tekst = b.opgivet >= 0 ? `${b.spillere[b.opgivet].navn} gav op!` : `${v.navn} vinder runden!`;
    lille = true;
  } else if (f === 'opgrader' && !mig) tekst = 'Opgraderer…';
  $('besked').textContent = tekst;
  $('besked').classList.toggle('lille', lille);
  $('besked').style.color = f === 'rundeSlut' ? FARVER[b.rundeVinder].css : '#fff';

  // pilskytten skyder i stedet for at slå
  const knapTekst = mig && mig.ridder === 'skytte' ? '<span>🏹</span>Skyd' : '<span>⚔️</span>Slå';
  if ($('bSlaa').dataset.tekst !== knapTekst) { $('bSlaa').dataset.tekst = knapTekst; $('bSlaa').innerHTML = knapTekst; }

  // opgraderinger
  if (f === 'opgrader' && mig) {
    if (forrigeFase !== 'opgrader' || $('kort').childElementCount === 0) bygKort(mig);
    for (const k of $('kort').children) {
      const har = mig.opgraderinger.includes(k.dataset.id);
      k.disabled = har || mig.klar;
      k.querySelector('.tekst').textContent = har ? 'Den har du!' : kortTil(OPGRADERINGER.find((o) => o.id === k.dataset.id), mig).tekst;
    }
    $('opgraderVent').textContent = mig.klar ? `Venter på at ${anden.navn} vælger…` : `${mig.navn}, hvad vil du have?`;
  } else {
    $('kort').innerHTML = '';
  }

  // slut
  if (f === 'slut') {
    const v = b.spillere[b.vinder];
    $('slutTekst').textContent = `🏆 ${v.navn} vinder kampen!`;
    $('slutTekst').style.color = FARVER[v.slot].css;
    $('bNyKamp').classList.toggle('skjult', !mig);
    $('bNyKamp').disabled = !!(mig && mig.klar);
    $('slutVent').textContent = mig && mig.klar ? `Venter på ${anden.navn}…` : '';
  }

  if (f !== 'kamp') { givOpSikker = 0; $('givOp').classList.remove('sikker'); $('givOp').textContent = '🏳️ Giv op'; }

  // Riddermusik: starter forfra, når en bane går i gang, kører i ring, og stopper, når nogen har vundet
  const iBane = (x) => x === 'udgang' || x === 'kaemp' || x === 'kamp';
  if (iBane(f) && (!iBane(forrigeFase) || !musik.spillerNu())) musik.start();
  else if (!iBane(f) && musik.spillerNu()) musik.stop();

  forrigeFase = f;
}

function bygKort(mig) {
  $('kort').innerHTML = '';
  for (const o of OPGRADERINGER.map((x) => kortTil(x, mig))) {
    const k = document.createElement('button');
    k.className = 'kort';
    k.dataset.id = o.id;
    k.innerHTML = `<div class="ikon">${o.ikon}</div><div class="titel">${o.titel}</div><div class="tekst"></div>`;
    k.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (k.disabled) return;
      lyd.spil('klik');
      k.classList.add('valgt');
      send({ t: 'opgrader', id: o.id });
    });
    $('kort').appendChild(k);
  }
}

// ---------- knapper ----------
const navnFelt = $('navnFelt');
navnFelt.value = localStorage.getItem('navn') || '';
// robot = true: 1 spiller mod robot-ridderen. false: 2 spillere (hver sin iPad).
function deltag(robot) {
  lyd.laasOp();
  const navn = navnFelt.value.trim() || '';
  localStorage.setItem('navn', navn);
  sessionStorage.setItem('navn', navn);
  sessionStorage.setItem('robot2d', robot ? '1' : '0');
  navnFelt.blur();
  send({ t: 'deltag', navn, robot });
}
$('bDeltag').addEventListener('click', () => deltag(false));
$('bRobot').addEventListener('click', () => deltag(true));
$('bModRobot').addEventListener('click', () => { lyd.spil('klik'); sessionStorage.setItem('robot2d', '1'); send({ t: 'robot' }); });
navnFelt.addEventListener('keydown', (e) => { if (e.key === 'Enter') deltag(false); });
// musik til/fra (huskes på iPad'en)
function visMusikKnap() { $('bMusik').textContent = musik.erTaendt() ? '🎵' : '🔇'; }
$('bMusik').addEventListener('click', () => { lyd.laasOp(); musik.saetTaendt(!musik.erTaendt()); visMusikKnap(); });
visMusikKnap();
// Vælg ridder: den gamle, nye ridder eller hans pilskytte
let tegnetValg = '';
function visRidderValg(mig) {
  for (const knap of document.querySelectorAll('.ridderKnap')) knap.classList.toggle('valgt', knap.dataset.ridder === mig.ridder);
  if (!figurer || tegnetValg === String(mig.slot)) return;
  tegnetValg = String(mig.slot);
  for (const knap of document.querySelectorAll('.ridderKnap')) {
    const c = knap.querySelector('canvas'), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.save();
    g.translate(c.width * 0.55, c.height - 6);
    g.scale(-0.16, 0.16);   // kigger mod højre
    tegnRidder(g, figurer, { slot: mig.slot, ridder: knap.dataset.ridder, opgraderinger: [], ramtT: 9, y: 0, slagT: -1, undvigT: -1 },
      { gangTid: 0, gaarMaengde: 0, ko: 0, undvigRetning: 1 }, FARVER[mig.slot]);
    g.restore();
  }
}
for (const knap of document.querySelectorAll('.ridderKnap')) {
  knap.addEventListener('click', () => {
    lyd.spil('klik');
    localStorage.setItem('ridder2d', knap.dataset.ridder);
    send({ t: 'ridder', ridder: knap.dataset.ridder });
  });
}
$('bKlar').addEventListener('click', () => { lyd.laasOp(); lyd.spil('klik'); send({ t: 'klar' }); });
$('bNyKamp').addEventListener('click', () => { lyd.spil('klik'); send({ t: 'klar' }); });

function knap(id, handling) {
  $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); lyd.laasOp(); handling(); });
}
knap('bSlaa', () => send({ t: 'slaa' }));
knap('bHop', () => send({ t: 'hop' }));
knap('bUndvig', () => send({ t: 'undvig', x: bevaegVerden.x, z: bevaegVerden.z }));
$('givOp').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const nu = performance.now();
  if (givOpSikker && nu - givOpSikker < 2500) {
    send({ t: 'givOp' });
    givOpSikker = 0;
  } else {
    givOpSikker = nu;
    $('givOp').classList.add('sikker');
    $('givOp').textContent = 'Sikker? Tryk igen';
    setTimeout(() => { if (givOpSikker === nu) { givOpSikker = 0; $('givOp').classList.remove('sikker'); $('givOp').textContent = '🏳️ Giv op'; } }, 2500);
  }
});
document.addEventListener('gesturestart', (e) => e.preventDefault());

// ---------- joystick (og tastatur til PC) ----------
const joy = { x: 0, y: 0, id: null, cx: 0, cy: 0 };
const zone = $('joystickZone'), bund = $('joystickBund'), knop = $('joystickKnap');
const JOY_R = 60;

zone.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  lyd.laasOp();
  joy.id = e.pointerId;   // en ny finger på joysticket tager altid over
  zone.setPointerCapture(e.pointerId);
  const r = zone.getBoundingClientRect();
  joy.cx = e.clientX; joy.cy = e.clientY;
  bund.style.left = `${e.clientX - r.left}px`;
  bund.style.top = `${e.clientY - r.top}px`;
  $('joystickHjaelp').style.opacity = 0;
});
zone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
  const l = Math.hypot(dx, dy);
  if (l > JOY_R) { dx *= JOY_R / l; dy *= JOY_R / l; }
  joy.x = dx / JOY_R; joy.y = dy / JOY_R;
  knop.style.transform = `translate(${dx}px, ${dy}px)`;
});
function nulstilJoy() {
  joy.id = null; joy.x = 0; joy.y = 0;
  knop.style.transform = '';
  bund.style.left = ''; bund.style.top = '';   // joysticket tilbage på sin plads
}
function slipJoy(e) {
  if (e.pointerId === joy.id) nulstilJoy();
}
zone.addEventListener('pointerup', slipJoy);
zone.addEventListener('pointercancel', slipJoy);
zone.addEventListener('lostpointercapture', slipJoy);
// ekstra sikkerhed på iPad: ingen fingre på skærmen = joysticket står stille
document.addEventListener('touchend', (e) => { if (e.touches.length === 0) nulstilJoy(); });
document.addEventListener('touchcancel', (e) => { if (e.touches.length === 0) nulstilJoy(); });
document.addEventListener('visibilitychange', () => { nulstilJoy(); taster.clear(); });

const taster = new Set();
window.addEventListener('keydown', (e) => {
  if (e.target === navnFelt) return;
  if (e.repeat) return;
  taster.add(e.code);
  lyd.laasOp();
  if (e.code === 'Space') { send({ t: 'hop' }); e.preventDefault(); }
  if (e.code === 'KeyJ' || e.code === 'Enter') send({ t: 'slaa' });
  if (e.code === 'KeyK' || e.code === 'ShiftLeft') send({ t: 'undvig', x: bevaegVerden.x, z: bevaegVerden.z });
});
window.addEventListener('keyup', (e) => taster.delete(e.code));
window.addEventListener('blur', () => taster.clear());

function styreRetning() {
  let x = joy.x, y = joy.y;
  if (taster.has('KeyA') || taster.has('ArrowLeft')) x -= 1;
  if (taster.has('KeyD') || taster.has('ArrowRight')) x += 1;
  if (taster.has('KeyW') || taster.has('ArrowUp')) y -= 1;
  if (taster.has('KeyS') || taster.has('ArrowDown')) y += 1;
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  if (l < 0.15) { x = 0; y = 0; }
  return { x, y };
}

// I 2D kan man kun gå til venstre og højre
const bevaegVerden = { x: 0, z: 0 };
let sidstSendt = { x: 9 }, sidstSendtTid = 0;
function sendBevaegelse(nu) {
  bevaegVerden.x = styreRetning().x;
  const aendret = Math.abs(bevaegVerden.x - sidstSendt.x) > 0.05;
  if ((aendret && nu - sidstSendtTid > 40) || nu - sidstSendtTid > 250) {
    send({ t: 'bevaeg', x: +bevaegVerden.x.toFixed(2), z: 0 });
    sidstSendt = { x: bevaegVerden.x };
    sidstSendtTid = nu;
  }
}

// ---------- baggrunden: borge med træerne ----------
// Portene står ved x = -15,6 og +15,6 meter. Ridderne er lige så høje som porten.
const PORT_X = 15.6;
const BG = { midt: BAGGRUND.midt, pxPrMeter: BAGGRUND.pxPrPort / (2 * PORT_X), jord: BAGGRUND.jord, w: BAGGRUND.w, h: BAGGRUND.h };
const PORT_HOEJDE = BAGGRUND.portHoejde;
const OP_PR_METER = PORT_HOEJDE / 2;   // hop: en ridder på 2 m er lige så høj som porten

// Der er zoomet godt ind: en borg fylder hele skærmen i højden (SYNLIG_HOEJDE pixels af billedet).
// Går ridderne langt fra hinanden, zoomer kameraet lidt ud, så man kan se dem begge.
// Når en ridder dør, zoomer kameraet lidt mere ind på ham.
const SYNLIG_HOEJDE = 165 * BAGGRUND.video.s;
// På startskærmen (lobby) ses hele billedet med begge borge (oversigt = 1).
let Z = 1, gy = 0, zoomFaktor = 0, oversigt = 1;
function maal() {
  const fylder = Math.max(H / BG.h, W / BG.w);                 // billedet fylder hele skærmen
  const heleBilledet = Math.min(H / BG.h, W / BG.w);           // hele billedet kan ses
  const mindst = fylder + (heleBilledet - fylder) * oversigt;
  Z = Math.max(mindst, (H / SYNLIG_HOEJDE) * zoomFaktor);      // skærm-px pr. billed-px
  gy = Math.max(H - (BG.h - BG.jord) * Z, Math.min(H * 0.76, BG.jord * Z)); // hvor jorden er på skærmen
}

function tegnBaggrund() {
  ctx.fillStyle = '#8ab6ec';
  ctx.fillRect(0, 0, W, gy);
  ctx.fillStyle = '#5a8f2e';
  ctx.fillRect(0, gy, W, H - gy);
  if (!figurer) return;
  // porten er lukket, før kampen starter, går op i starten af første runde (videoen),
  // og bagefter er det det skarpe billede med åben port hele tiden
  ctx.save();
  ctx.translate(W / 2 - kamX * Z, gy - BG.jord * Z);
  ctx.scale(Z, Z);
  tegnBaggrundsBillede(ctx, figurer.baggrund, portBillede());
  ctx.restore();
}

// Ude af porten går ridderen ned over vindebroen og kæmper lidt længere fremme (pixels ned i billedet)
function fremme(x) {
  return BAGGRUND.frem * Math.max(0, Math.min(1, (PORT_X - Math.abs(x)) / 1.5));
}

// 0 = porten er lukket, 1 = porten står åben
function portBillede() {
  if (!senest) return 0;
  const f = senest.fase;
  if (f === 'lobby' || f === 'versus') return 0;
  if (f === 'udgang' && senest.runde === 1) {
    const t = senest.faseTid + (performance.now() - senestTid) / 1000;
    return Math.min(1, t / (figurer.baggrund.info.antal / figurer.baggrund.info.fps));
  }
  return 1;
}

// Inde i porten er der mørkt: ridderen er mørkest inde i borgen og bliver lysere, mens han går ud.
// Uden for porten er det bare borgenes skygge på græsset (som den er i billedet).
function moerkeVed(x) {
  const ude = PORT_X - Math.abs(x);                  // meter uden for porten (negativ = inde i borgen)
  const iPorten = Math.abs(x) < PORT_X + 1 ? Math.max(0, Math.min(1, 1 - ude / 2.5)) * 0.75 : 0;
  const graes = figurer.skygge[Math.round(BG.midt + x * BG.pxPrMeter)] || 0;
  return Math.max(iPorten, graes);
}

// ---------- tegning hvert billede ----------
const visning = [0, 1].map(() => ({ x: 0, y: 0, init: false, vx: 0, gangTid: 0, gaarMaengde: 0, gangFase: 0, fart: 0, loeb: 0, luft: 0, stille: 0, blink: 0, blinkT: 0, naesteBlink: 1 + Math.random() * 2, ko: 0, undvigRetning: 1, retning: 1 }));
// Skridtene passer til farten: så langt (i meter) kommer han på to trin, når han går, og når han løber
const SKRIDT_GAA = 1.2, SKRIDT_LOEB = 2.65;
function opdaterGang(v, s, dt) {
  v.gaarMaengde += ((s.ganger ? 1 : 0) - v.gaarMaengde) * (1 - Math.exp(-10 * dt));
  // + = frem mod modstanderen, - = baglæns (så går benene den anden vej, og han tager kortere skridt)
  v.fart += ((s.ganger ? v.vx * v.retning : 0) - v.fart) * (1 - Math.exp(-12 * dt));
  const f = Math.abs(v.fart), u = Math.max(0, Math.min(1, (f - 1.2) / 1.6));
  v.loeb += (Math.min(v.fart < 0 ? 0.35 : 1, u * u * (3 - 2 * u)) - v.loeb) * (1 - Math.exp(-10 * dt));
  const laengde = SKRIDT_GAA + (SKRIDT_LOEB - SKRIDT_GAA) * v.loeb;
  v.gangFase += Math.max(-2.6, Math.min(2.6, v.fart / laengde)) * dt;
  v.luft += ((s.y > 0.02 ? 1 : 0) - v.luft) * (1 - Math.exp(-14 * dt));
  // står han helt stille, trækker han vejret (videoer)
  const stille = !s.ganger && v.gaarMaengde < 0.04 && v.luft < 0.04 && s.slagT < 0 && s.undvigT < 0;
  v.stille = stille ? v.stille + dt : 0;
  // og han blinker, hver gang der er gået 2-3 sekunder: øjnene lukker, er lukkede et øjeblik og åbner igen
  v.blinkT += dt;
  if (v.blinkT >= v.naesteBlink) { v.blinkT = 0; v.naesteBlink = 2 + Math.random(); v.blinker = true; }
  v.blink = v.blinker ? Math.max(0, Math.min(1, v.blinkT / 0.06, (0.2 - v.blinkT) / 0.06)) : 0;
}
let kamX = BG.w / 2;       // midten af skærmen, i tegningens pixels
let tid = performance.now();

function tegn() {
  requestAnimationFrame(tegn);
  const nu = performance.now();
  const dt = Math.min(0.05, (nu - tid) / 1000);
  tid = nu;

  let alder = 0;
  if (senest) {
    alder = (nu - senestTid) / 1000;
    const k = 1 - Math.exp(-18 * dt);
    for (const s of senest.spillere) {
      const v = visning[s.slot];
      if (!v.init || (senest.fase === 'udgang' && senest.faseTid < 0.1)) Object.assign(v, { x: s.x, y: s.y, init: true });
      const px = v.x;
      v.x += (s.x - v.x) * k; v.y += (s.y - v.y) * k;
      v.vx = (v.x - px) / Math.max(dt, 1e-3);
      v.retning = s.yaw >= 0 ? 1 : -1;
      if (s.ganger) v.gangTid += dt;
      opdaterGang(v, s, dt);
      // sværdlyden kommer, når man ser sværdet svinge frem i videoen (ikke, hvis slaget blev afbrudt)
      if (s.slagT < 0) v.svingKlar = false;
      else if (v.svingKlar && s.slagT + alder >= s.slagRammer - lyd.SVING_FOER) { v.svingKlar = false; lyd.spil('sving'); }
      if (s.undvigT >= 0 && Math.abs(v.vx) > 1) v.undvigRetning = Math.sign(v.vx) * v.retning;
      // død: videoen spiller, og så bliver han liggende, indtil næste runde starter
      const efterRunden = ['rundeSlut', 'opgrader', 'slut'].includes(senest.fase);
      // døde han oppe i et hop, falder han først ned – videoen starter, når han rammer jorden
      const forKo = v.ko;
      v.ko = efterRunden && s.liv <= 0 && (v.ko > 0 || v.y < 0.02) ? v.ko + dt : 0;
      // dødslyden fra videoer: én til hver ridder
      if (forKo === 0 && v.ko > 0) lyd.spilFil(`billeder/doedslyd-${s.ridder}.wav`);
    }
    opdaterKnapNedtaelling(alder);
    if (mitSlot >= 0 && senest.fase === 'kamp') sendBevaegelse(nu);
    else if (bevaegVerden.x) { bevaegVerden.x = 0; send({ t: 'bevaeg', x: 0, z: 0 }); }
  }

  maal();
  styrKamera(dt);

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (rystelse > 0) {
    rystelse = Math.max(0, rystelse - dt);
    ctx.translate((Math.random() - 0.5) * rystelse * 30, (Math.random() - 0.5) * rystelse * 30);
  }
  tegnBaggrund();

  const iSpil = senest && senest.fase !== 'lobby' && senest.fase !== 'versus';
  if (!iSpil || senest.fase === 'udgang') { blod.length = 0; jordPile.length = 0; }   // ny runde: rent græs
  if (figurer && senest && iSpil) {
    tegnAltBlod(dt, true);    // pletterne på jorden ligger under ridderne
    tegnJordPile();
    // Samme billede på begge iPads: rød først, blå ovenpå – men den, der slår, står altid forrest
    // Den døde ligger altid foran den, der lever.
    const [a, b] = senest.spillere;
    const raekke = a.liv <= 0 ? [1, 0] : b.liv <= 0 ? [0, 1] : a.slagT >= 0 && b.slagT < 0 ? [1, 0] : [0, 1];
    for (const slot of raekke) tegnEn(senest.spillere[slot], visning[slot], alder);
    tegnPile(alder);
    tegnAltBlod(0, false);    // blodet i luften er foran dem
    tegnGnister(dt);
  }
  tegnKaempVideo(dt, alder);
  if (underkant) tegnUnderkant();
}

// Efter "Runde 1" kommer video "KÆMP!". Imens er borgene bag den mørke og slørede.
// Sløringen: skærmen tegnes meget lille og så stor igen (det virker på alle iPads).
const MOERK_TID = 0.25;      // så hurtigt bliver det mørkt, og så hurtigt bliver det lyst igen
let moerkt = 0;              // 0 = helt normalt, 1 = mørkt og sløret
const lilleLaerred = [5, 20].map((del) => ({ del, c: document.createElement('canvas') }));
function tegnKaempVideo(dt, alder) {
  const iGang = !!senest && senest.fase === 'kaemp';
  moerkt = Math.max(0, Math.min(1, moerkt + (iGang ? dt : -dt) / MOERK_TID));
  if (moerkt <= 0) return;
  const [halv, lille] = lilleLaerred;
  for (const l of lilleLaerred) {
    const b = Math.max(2, Math.round(laerred.width / l.del)), h = Math.max(2, Math.round(laerred.height / l.del));
    if (l.c.width !== b || l.c.height !== h) { l.c.width = b; l.c.height = h; }
  }
  const kopi = (fra, til) => {
    const g = til.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(fra, 0, 0, til.width, til.height);
  };
  kopi(laerred, halv.c); kopi(halv.c, lille.c); kopi(lille.c, halv.c);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalAlpha = moerkt;
  ctx.drawImage(halv.c, 0, 0, W, H);
  ctx.globalAlpha = moerkt * 0.6;
  ctx.fillStyle = '#04060c';
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  if (!iGang || !kaemp) return;
  const t = senest.faseTid + alder;
  tegnKaemp(ctx, kaemp, t, W, H);
  // klangen kommer i det billede, hvor sværdene rammer hinanden
  if (!kaempKlang && t >= kaemp.klang) { kaempKlang = true; if (t < kaemp.klang + 0.3) lyd.spil('klang'); }
}

// Fra hjemmeskærmen kan iPad'en vise et stykke skærm under siden (der kom en stribe i bunden).
// Derfor ligger der en græskant under spillet: det nederste græs i billedet, spejlet nedad,
// så græsset ser ud til at fortsætte. Er der ingen stribe, er kanten bare uden for skærmen.
const UNDERKANT = 120;
const underkant = FRA_HJEMMESKAERM ? document.createElement('canvas') : null;
if (underkant) {
  underkant.id = 'underkant';
  document.body.appendChild(underkant);
}
function tegnUnderkant() {
  const bw = laerred.width, bh = Math.round(UNDERKANT * DPR);
  if (underkant.width !== bw || underkant.height !== bh) { underkant.width = bw; underkant.height = bh; }
  const g = underkant.getContext('2d');
  g.setTransform(1, 0, 0, -1, 0, bh);   // spejlet: det nederste af billedet øverst i kanten
  g.drawImage(laerred, 0, laerred.height - bh, bw, bh, 0, 0, bw, bh);
}

function tilSkaerm(x, y) {
  return [W / 2 + (BG.midt + x * BG.pxPrMeter - kamX) * Z, gy + (fremme(x) - y * OP_PR_METER) * Z];
}

function tegnEn(s0, v, alder) {
  const frem = (t, max) => (t >= 0 ? Math.min(t + alder, max) : -1);
  const varighed = s0.slagVarighed || 0.75;
  const s = { ...s0, slagT: frem(s0.slagT, varighed), slagVarighed: varighed, undvigT: frem(s0.undvigT, 0.35), ramtT: s0.ramtT + alder };
  const hest = s.opgraderinger.includes('hest');
  const [sx, sy] = tilSkaerm(v.x, v.y);
  const [, jordY] = tilSkaerm(v.x, 0);
  const k = (PORT_HOEJDE / RIDDER_HOEJDE) * Z;    // skærm-px pr. pixel på ridder-tegningen
  // mens porten går op, er ridderen stadig inde bag porten
  if (portBillede() < 0.3) return;

  // ridderen: på tegningen kigger han mod venstre, så han spejles, når han skal kigge mod højre.
  // Han tegnes først på et lærred for sig, så han kan gøres mørkere og få en skygge i sin egen form.
  tegnMedSkygge(sx, sy, jordY, k, hest, moerkeVed(v.x), 0.5 / (1 + v.y), (g) => {
    g.scale(-v.retning * k, k);
    tegnRidder(g, figurer, s, v, FARVER[s.slot]);
  });

  // hugget
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(v.retning * k, k);
  if (hest && s.ridder !== 'skytte') tegnHug(ctx, s.slagT, s.opgraderinger.includes('svaerd'), hest); // til fods: videoen viser selv hugget
  ctx.restore();

  // navn over hovedet
  if (v.ko <= 0) {
    const top = sy - (RIDDER_HOEJDE + 50 + (hest ? HEST_HOEJDE : 0)) * k;
    ctx.save();
    ctx.font = `800 ${Math.round(Math.max(13, Math.min(20, k * 140)))}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = '#000a';
    ctx.strokeText(s.navn, sx, top);
    ctx.fillStyle = FARVER[s.slot].css;
    ctx.fillText(s.navn, sx, top);
    ctx.restore();
  }
}

// Tegn ridderen på et lærred for sig. Derfra laves:
//  - skyggen: ridderens form, helt mørk, lagt ned på græsset (som borgenes skygger i billedet)
//  - ridderen selv, lidt mørkere, hvis han står i skygge eller inde i porten
const ridderLaerred = document.createElement('canvas');
const ridderCtx = ridderLaerred.getContext('2d');
const formLaerred = document.createElement('canvas');
const formCtx = formLaerred.getContext('2d');
const SKYGGE_FLAD = 0.3;    // hvor fladt skyggen ligger på jorden
const SKYGGE_SKRAA = 0.45;  // hvor meget skyggen hælder (mod venstre, som borgenes skygger)
function tegnMedSkygge(sx, sy, jordY, k, hest, moerke, skyggeStyrke, tegnHam) {
  const B = (RIDDER_HOEJDE * 3.4 + (hest ? HEST_HOEJDE * 2 : 0)) * k;  // stort nok til en død ridder, der ligger ned
  const px = Math.ceil(B * DPR);
  for (const c of [ridderLaerred, formLaerred]) if (c.width !== px) { c.width = px; c.height = px; }
  const FOD = 0.72;   // fødderne står 72 % nede på lærredet
  const g = ridderCtx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, px, px);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.imageSmoothingQuality = 'high';
  g.save();
  g.translate(B / 2, B * FOD);
  tegnHam(g);
  g.restore();

  // skyggen i ridderens form
  const f = formCtx;
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.globalCompositeOperation = 'source-over';
  f.clearRect(0, 0, px, px);
  f.drawImage(ridderLaerred, 0, 0);
  f.globalCompositeOperation = 'source-in';
  f.fillStyle = '#000';
  f.fillRect(0, 0, px, px);
  ctx.save();
  ctx.globalAlpha = skyggeStyrke;
  // spejlet ned i græsset fra fødderne, trykket flad og skrå. Den begynder lidt oppe bag skoene, så den rører dem
  ctx.transform(1, 0, SKYGGE_SKRAA, -SKYGGE_FLAD, sx, jordY - 9 * k);
  ctx.drawImage(formLaerred, 0, 0, px, px, -B / 2, -B * FOD, B, B);
  ctx.restore();

  // mørkere lige under skoene: kun det nederste af formen, lagt helt fladt, så man kan se, at han står på græsset
  const op = 75 * k, ned = 14 * k;
  ctx.save();
  ctx.beginPath(); ctx.rect(sx - B / 2, jordY - 14 * k, B, 60 * k); ctx.clip();
  for (const [flad, loeft, styrke] of [[0.34, 9, 0.9], [0.18, 7, 1.1]]) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, skyggeStyrke * styrke);
    ctx.transform(1, 0, SKYGGE_SKRAA * 0.5, -flad, sx, jordY - loeft * k);
    ctx.drawImage(formLaerred, 0, (B * FOD - op) * DPR, px, (op + ned) * DPR, -B / 2, -op, B, op + ned);
    ctx.restore();
  }
  ctx.restore();

  // ridderen, lidt mørkere i skygge
  if (moerke > 0.02) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(8, 12, 8, ${moerke})`;
    g.fillRect(0, 0, px, px);
  }
  ctx.drawImage(ridderLaerred, 0, 0, px, px, sx - B / 2, sy - B * FOD, B, B);
}

function tegnAltBlod(dt, paaJorden) {
  const k = (PORT_HOEJDE / RIDDER_HOEJDE) * Z;
  for (const b of blod) {
    b.t += dt;
    const landet = blodPaaJorden(figurer, b.t, b.slags);
    // slaget skubber ridderen tilbage: blodet følger med ham, til det rammer jorden – så bliver det liggende dér
    if (!landet) b.x = visning[b.slot].x;
    if (landet !== paaJorden) continue;
    const [x, y] = tilSkaerm(b.x, 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(b.retning * k, k);
    tegnBlod(ctx, figurer, b.t, b.y * OP_PR_METER * Z / k, b.slags);
    ctx.restore();
  }
}

// Pilene i luften: de følger samme bue som på PC'en (alder = sekunder siden sidste besked)
function tegnPile(alder) {
  const k = (PORT_HOEJDE / RIDDER_HOEJDE) * Z, g = senest.pilTyngde;
  for (const p of senest.pile || []) {
    const [x, y] = tilSkaerm(p.x + p.vx * alder, p.y + p.vy * alder - g * alder * alder / 2);
    const vy = p.vy - g * alder, retning = Math.sign(p.vx);
    // buen holdes vandret, så pilen retter sig ind i buen lige efter, at den er sluppet
    const vinkel = Math.atan2(vy * OP_PR_METER, Math.abs(p.vx) * BG.pxPrMeter) * Math.min(1, (p.t + alder) / 0.1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-retning * k, k);
    tegnPil(ctx, figurer, vinkel, p.bedre);
    ctx.restore();
  }
}
// Pile, der ramte forbi, sidder skråt i græsset med spidsen nede i jorden
function tegnJordPile() {
  const k = (PORT_HOEJDE / RIDDER_HOEJDE) * Z;
  for (const p of jordPile) {
    const [x, y] = tilSkaerm(p.x, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 400 * k, y - 400 * k, 800 * k, 400 * k); ctx.clip();
    ctx.translate(x, y + 26 * k);
    ctx.scale(-p.ret * k, k);
    tegnPil(ctx, figurer, -0.62, p.bedre);
    ctx.restore();
  }
}

function tegnGnister(dt) {
  ctx.save();
  ctx.fillStyle = '#ffe066';
  const r = Math.max(3, Z * 3);
  for (let i = gnister.length - 1; i >= 0; i--) {
    const g = gnister[i];
    g.liv -= dt;
    g.vy -= 12 * dt;
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (g.liv <= 0) { gnister.splice(i, 1); continue; }
    const [x, y] = tilSkaerm(g.x, g.y);
    ctx.fillStyle = g.hvid ? '#ffffff' : '#ffe066';
    ctx.fillRect(x - r / 2, y - r / 2, r, r);
  }
  ctx.restore();
}

function opdaterKnapNedtaelling(alder) {
  if (mitSlot < 0) return;
  const s = senest.spillere[mitSlot];
  $('bSlaa').style.setProperty('--cd', Math.max(0, (s.slagKlar - alder) / (s.slagPause || 1)).toFixed(3));
  $('bUndvig').style.setProperty('--cd', Math.max(0, (s.undvigKlar - alder) / 1.5).toFixed(3));
}

// I starten: hver iPad viser sin egen ridder, der går ud af sin egen borg.
// Under kampen: kameraet står midt mellem ridderne (ens på begge iPads).
// Når en ridder er død: kameraet zoomer lidt mere ind på ham.
function styrKamera(dt) {
  const f = senest ? senest.fase : 'lobby';
  const egenStart = mitSlot >= 0 && (f === 'versus' || f === 'udgang');
  const doed = senest && ['rundeSlut', 'opgrader', 'slut'].includes(f) ? senest.spillere.find((s) => s.liv <= 0) : null;
  let maalM = 0, maalZoom = 1;
  // mens "KÆMP!" kører, ses begge borge – og til sidst zoomer kameraet ind på ridderne igen
  const iLobby = f === 'lobby' || (f === 'kaemp' && senest.faseTid < 2.4);
  oversigt += ((iLobby ? 1 : 0) - oversigt) * (1 - Math.exp(-2.5 * dt));
  if (iLobby) {
    maalZoom = 0;                       // hele billedet
  } else if (egenStart) {
    const side = mitSlot === 0 ? -1 : 1;
    maalM = f === 'versus' ? side * PORT_X : visning[mitSlot].x;
    maalZoom = 1.1;
  } else if (doed) {
    maalM = visning[doed.slot].x;
    maalZoom = 1.4;
  } else if (senest && (f === 'udgang' || f === 'kaemp' || f === 'kamp' || f === 'rundeSlut' || f === 'opgrader' || f === 'slut')) {
    maalM = (visning[0].x + visning[1].x) / 2;
    // begge riddere skal kunne ses, med plads omkring dem
    const bredde = (Math.abs(visning[0].x - visning[1].x) + 7) * BG.pxPrMeter;
    maalZoom = Math.min(1, W / bredde / (H / SYNLIG_HOEJDE));
  }
  // Er ridderne så langt fra hinanden, at de ikke begge kan være på skærmen, kan man altid se sin egen
  if (mitSlot >= 0 && f === 'kamp') {
    const plads = Math.max(0, W / 2 / Z / BG.pxPrMeter - 2.5), egen = visning[mitSlot].x;
    maalM = Math.max(egen - plads, Math.min(egen + plads, maalM));
  }
  zoomFaktor += (maalZoom - zoomFaktor) * (1 - Math.exp(-2.5 * dt));
  let maalX = BG.midt + maalM * BG.pxPrMeter;
  const halv = W / 2 / Z;
  maalX = halv * 2 >= BG.w ? BG.w / 2                       // hele billedet kan ses: midt på skærmen
    : Math.max(halv, Math.min(BG.w - halv, maalX));        // ellers aldrig ud over tegningens kant
  kamX += (maalX - kamX) * (1 - Math.exp(-4 * dt));
}

tegn();
