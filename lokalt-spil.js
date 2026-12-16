// 1 spiller uden PC: kampen mod robotten regnes her i browseren i stedet for på PC'en.
// Den ligner en forbindelse til PC'en (send / onmessage), så resten af spillet ikke kan mærke forskel.
import { nytSpil, haandter, trin, tilstand } from './game/sim.js';
import { nyRobot, robotTrin } from './game/robot.js';

const DT = 1 / 60;

export function lokalForbindelse() {
  const spil = nytSpil({ todi: true });
  let slot = -1, robotSlot = -1;
  const forb = { readyState: 1, onopen: null, onmessage: null, onclose: null, send: modtag };
  const svar = (b) => { if (forb.onmessage) forb.onmessage({ data: JSON.stringify(b) }); };

  function tilfoejRobot() {
    if (robotSlot >= 0 || spil.fase !== 'lobby') return;
    robotSlot = 1 - slot;
    nyRobot(spil, robotSlot);
    haandter(spil, robotSlot, { t: 'ridder', ridder: Math.random() < 0.5 ? 'ny' : 'gammel' });   // robotten vælger selv
  }

  function modtag(raa) {
    let b;
    try { b = JSON.parse(raa); } catch { return; }
    if (b.t === 'skaerm') return;                 // fejlsøgning – der er ingen PC at skrive til
    if (b.t === 'deltag') {
      if (slot < 0) slot = b.slot === 1 ? 1 : 0;
      const s = spil.spillere[slot];
      s.forbundet = true;
      const navn = String(b.navn || '').trim().slice(0, 14);
      if (navn) s.navn = navn;
      svar({ t: 'velkommen', slot });
      tilfoejRobot();                             // uden PC er der altid en robot at kæmpe mod
      return;
    }
    if (b.t === 'robot') { if (slot >= 0) tilfoejRobot(); return; }
    if (slot >= 0) haandter(spil, slot, b);
  }

  // samme takt som på PC'en: reglerne 60 gange i sekundet, billedet får besked 30 gange i sekundet
  let sidst = performance.now(), ophobet = 0, sidstSendt = 0;
  setInterval(() => {
    const nu = performance.now();
    ophobet = Math.min(ophobet + (nu - sidst) / 1000, 0.25);
    sidst = nu;
    while (ophobet >= DT) {
      if (robotSlot >= 0) robotTrin(spil, robotSlot, DT);
      trin(spil, DT);
      ophobet -= DT;
    }
    if (nu - sidstSendt < 1000 / 30) return;
    sidstSendt = nu;
    const t = tilstand(spil);
    t.haendelser = spil.haendelser.splice(0);
    svar(t);
  }, DT * 1000);

  setTimeout(() => { if (forb.onopen) forb.onopen(); }, 0);
  return forb;
}
