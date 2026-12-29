// Robot-ridderen: når man spiller alene (1 spiller), styres modstanderen af computeren.
// Den "trykker på knapperne" ligesom en iPad – via haandter() – så den følger præcis de samme regler.
// Den er lavet til at være til at slå: den tænker kun 4 gange i sekundet og rammer ikke altid sit slag.
import { haandter, OPGRADERINGER, REGLER, svaerdSpids, raekkevidde } from './sim.js';

export const ROBOT_NAVN = 'Robot-ridder';

const TAENKE_PAUSE = 0.25;    // sekunder mellem hver beslutning
const SLAA_CHANCE = 0.55;     // chance for at slå, når modstanderen er inden for rækkevidde
const UNDVIG_CHANCE = 0.3;    // chance for at undvige, når modstanderen løfter sværdet
const HOP_CHANCE = 0.03;

export function nyRobot(spil, slot) {
  const s = spil.spillere[slot];
  s.robot = true;
  s.forbundet = true;
  s.navn = ROBOT_NAVN;
  s.robotHjerne = { taenk: 0, bevaeg: 0, saaSlag: false };
}

export function robotTrin(spil, slot, dt, tilfaeldig = Math.random) {
  const s = spil.spillere[slot];
  const m = spil.spillere[1 - slot];
  const h = s.robotHjerne || (s.robotHjerne = { taenk: 0, bevaeg: 0, saaSlag: false });

  switch (spil.fase) {
    case 'lobby':
    case 'slut':
      if (!s.klar) haandter(spil, slot, { t: 'klar' });
      return;
    case 'opgrader':
      // tænker lidt, og vælger så en tilfældig opgradering, den ikke har
      if (!s.klar && spil.faseTid > 1.2) {
        const mulige = Object.keys(OPGRADERINGER).filter((id) => !s.opgraderinger.includes(id));
        if (mulige.length) haandter(spil, slot, { t: 'opgrader', id: mulige[Math.floor(tilfaeldig() * mulige.length)] });
        else haandter(spil, slot, { t: 'klar' });
      }
      return;
    case 'kamp':
      break;
    default:
      return;
  }

  // Modstanderen løfter sværdet lige nu: måske undvig
  if (m.slagT >= 0 && !h.saaSlag) {
    h.saaSlag = true;
    const afst = Math.abs(m.x - s.x);
    if (afst < svaerdSpids(m) + 0.6 && s.undvigKlar <= 0 && tilfaeldig() < UNDVIG_CHANCE) {
      haandter(spil, slot, { t: 'undvig', x: 0, z: 0 });
    }
  }
  if (m.slagT < 0) h.saaSlag = false;

  h.taenk -= dt;
  if (h.taenk > 0) return;
  h.taenk = TAENKE_PAUSE * (0.7 + tilfaeldig() * 0.6);

  const d = m.x - s.x;
  const afst = Math.abs(d);
  const mod = Math.sign(d) || 1;
  // god afstand: så sværdet går ind på kroppen (ikke bare strejfer)
  const godAfstand = spil.todi ? raekkevidde(s) - 0.3 : svaerdSpids(s) - REGLER.strejf + REGLER.kropHalv - 0.35;

  let x = 0;
  if (afst > godAfstand + 0.2) x = mod;                 // gå hen mod modstanderen
  else if (afst < godAfstand - 0.8) x = -mod * 0.7;     // for tæt på: træd lidt tilbage
  if (h.bevaeg !== x) {
    h.bevaeg = x;
    haandter(spil, slot, { t: 'bevaeg', x, z: 0 });
  }

  if (afst <= godAfstand + 0.3 && s.slagKlar <= 0 && tilfaeldig() < SLAA_CHANCE) {
    haandter(spil, slot, { t: 'slaa' });
  } else if (tilfaeldig() < HOP_CHANCE) {
    haandter(spil, slot, { t: 'hop' });
  }
}
