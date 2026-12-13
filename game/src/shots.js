// Staged scenes for screenshots (?shot=cover|ledger|cast|dusk&seed=7).
// Each one drives the real game state and renderer — nothing is composited.
import { VIEW, SPECIES, PHASES } from './config.js';
import { makeFish, fishPrice, fishLengthCm } from './fish-ai.js';
import { spawnSplash } from './render-scene.js';

const sp = (id) => SPECIES.find((s) => s.id === id);

function ledgerEntry(g, id, kg, seed) {
  const f = { sp: sp(id), kg, seed };
  return { sp: f.sp, kg, cm: fishLengthCm(f), price: fishPrice(f), seed };
}

function fillLedger(g) {
  g.ledger = [
    ledgerEntry(g, 'perch', 1.24, 11),
    ledgerEntry(g, 'trout', 2.41, 23),
    ledgerEntry(g, 'koi', 3.05, 37),
    ledgerEntry(g, 'pike', 4.62, 41),
    ledgerEntry(g, 'gold', 2.87, 53),
  ];
  g.creel = g.ledger.slice(2);
  g.soldToday = g.ledger.slice(0, 2).reduce((s, e) => s + e.price, 0);
  g.caughtToday = 5;
  g.bestKg = 4.62;
  g.coins = 186;
}

export function stageShot(g, name) {
  g.ledgerOpen = true;
  const setDay = (dayT) => {
    g.dayT = dayT;
    g.phase = PHASES[0];
    for (const ph of PHASES) if (dayT >= ph.from) g.phase = ph;
  };
  if (name === 'cover') {
    // Mid-fight at dusk: a gilded carp leaps on a singing line.
    setDay(0.72); g.spot = 'reeds'; g.rodLevel = 1; g.baitLevel = 1;
    fillLedger(g);
    const hero = makeFish(g.rng, 'reeds', { rareBoost: 9 }, g.phase, 838);
    hero.sp = sp('gold'); hero.kg = 3.9; hero.size = 1.62;
    hero.x = 838; hero.y = VIEW.waterY - 74; hero.dir = -1;
    hero.leap = 0.62; hero.stamina = 0.38; hero.surging = true; hero.phase = 2.1;
    g.fish = [hero];
    for (let i = 0; i < 9; i++) {
      const f = makeFish(g.rng, 'reeds', { rareBoost: 2 }, g.phase);
      f.x = 460 + i * 88 + g.rng.range(-24, 24);
      g.fish.push(f);
    }
    g.hooked = hero;
    g.mode = 'fight';
    g.tension = 0.86;
    g.reeling = true;
    g.aimAngle = -0.58;
    spawnSplash(g.particles, 838, VIEW.waterY, 1.15, g.rng);
    spawnSplash(g.particles, 790, VIEW.waterY, 0.6, g.rng);
    for (let i = 0; i < 26; i++) {
      g.particles.push({
        kind: 'drop', x: 838 + g.rng.range(-90, 60), y: VIEW.waterY - g.rng.range(0, 96),
        vx: g.rng.range(-70, 30), vy: g.rng.range(-40, 90),
        size: g.rng.range(1.6, 3.8), life: 0.8, maxLife: 0.8,
      });
    }
  } else if (name === 'ledger') {
    // The catch card lands while the ledger and shop tell the day's story.
    setDay(0.4); g.spot = 'dock'; g.rodLevel = 1; g.baitLevel = 1;
    fillLedger(g);
    g.catchCard = { ...ledgerEntry(g, 'gold', 2.87, 53), at: g.t - 0.5 };
    g.mode = 'aim';
    g.aimAngle = -0.7;
    g.shopOpen = false;
    g.prompt = 'Gilded Carp counted! 5 today · creel worth ' + g.creelValue + 'c — [B] to sell';
  } else if (name === 'shop') {
    setDay(0.8); g.spot = 'rocks'; g.rodLevel = 1; g.baitLevel = 1;
    fillLedger(g);
    g.shopOpen = true;
    g.mode = 'aim';
  } else if (name === 'cast') {
    // Dawn cast: bobber diving, trout circling the bait below.
    setDay(0.1); g.spot = 'dock';
    g.ledger = [ledgerEntry(g, 'minnow', 0.32, 7), ledgerEntry(g, 'perch', 0.94, 19)];
    g.creel = g.ledger.slice();
    g.caughtToday = 2; g.bestKg = 0.94; g.coins = 64;
    g.mode = 'bite';
    g.bobber.x = 884; g.bobber.y = VIEW.waterY; g.bobber.dip = 1;
    g.baitDepth = 120;
    g.aimAngle = -0.66;
    const trout = makeFish(g.rng, 'dock', { rareBoost: 0 }, g.phase, 884);
    trout.sp = sp('trout'); trout.kg = 2.2; trout.size = 1.3;
    trout.x = 856; trout.y = VIEW.waterY + 118; trout.dir = 1; trout.phase = 0.8;
    g.fish = [trout];
    for (let i = 0; i < 10; i++) g.fish.push(makeFish(g.rng, 'dock', { rareBoost: 1 }, g.phase));
    spawnSplash(g.particles, 884, VIEW.waterY, 0.55, g.rng);
    g.prompt = 'BITE! Press SPACE / click to hook it!';
    g.promptHot = true;
  } else if (name === 'dusk') {
    // Night water, lantern lit, a sturgeon on the line deep below.
    setDay(0.93); g.spot = 'rocks'; g.rodLevel = 2; g.baitLevel = 2;
    fillLedger(g);
    const old = makeFish(g.rng, 'rocks', { rareBoost: 9 }, g.phase, 760);
    old.sp = sp('sturgeon'); old.kg = 14.6; old.size = 2.0;
    old.x = 760; old.y = VIEW.floorY - 66; old.dir = 1; old.stamina = 0.71; old.surging = false;
    g.fish = [old];
    for (let i = 0; i < 8; i++) g.fish.push(makeFish(g.rng, 'rocks', { rareBoost: 3 }, g.phase));
    g.hooked = old;
    g.mode = 'fight';
    g.tension = 0.62;
    g.reeling = true;
    g.aimAngle = -0.5;
  }
  return g;
}
