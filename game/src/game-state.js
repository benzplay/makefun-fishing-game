// The day's state machine: aim → charge → cast → wait → nibble → bite →
// fight → counted in the ledger → sold at the shop. Tension is king.
import { VIEW, RODS, BAITS, PHASES, DAY_SECONDS, SPOTS } from './config.js';
import { makeFish, swimFish, fightFish, fishPrice, fishLengthCm } from './fish-ai.js';
import { spawnSplash, stepParticles } from './render-scene.js';
import { sfx } from './audio.js';
import { clamp, lerp } from './rng.js';

export function createGame(rng) {
  const g = {
    rng, t: 0, day: 1, dayT: 0.06, phase: PHASES[0], spot: 'dock',
    mode: 'aim', // aim | charging | flying | waiting | bite | fight | landed
    aimAngle: -0.62, power: 0, powerDir: 1, castPose: 0,
    bobber: { x: 560, y: VIEW.waterY, vx: 0, vy: 0, dip: 0 },
    baitDepth: 90, hooked: null, tension: 0, strain: 0, reeling: false,
    fish: [], particles: [], nibbleT: 0, biteWindow: 0, waitT: 0,
    coins: 40, rodLevel: 0, baitLevel: 0,
    creel: [], ledger: [], caughtToday: 0, soldToday: 0, bestKg: 0,
    shopOpen: false, ledgerOpen: true, catchCard: null, daySummary: null,
    prompt: '', promptHot: false, message: '', messageT: 0,
  };
  Object.defineProperties(g, {
    creelValue: { get: () => g.creel.reduce((s, e) => s + e.price, 0) },
    dayWorth: { get: () => g.soldToday + g.creelValue },
  });
  restock(g, 11);
  return g;
}

export function restock(g, n) {
  const bait = BAITS[g.baitLevel];
  while (g.fish.length < n) g.fish.push(makeFish(g.rng, g.spot, bait, g.phase));
}

function phaseAt(dayT) {
  let p = PHASES[0];
  for (const ph of PHASES) if (dayT >= ph.from) p = ph;
  return p;
}

export function say(g, text, hot = false) {
  g.prompt = text; g.promptHot = hot;
}

export function pressAction(g) {
  if (g.daySummary) { nextDay(g); return; }
  if (g.shopOpen) return;
  if (g.mode === 'aim') { g.mode = 'charging'; g.power = 0; g.powerDir = 1; }
  else if (g.mode === 'waiting') hookAttempt(g, false);
  else if (g.mode === 'bite') hookAttempt(g, true);
}

export function releaseAction(g) {
  if (g.mode === 'charging') throwCast(g);
}

function throwCast(g) {
  const rod = RODS[g.rodLevel];
  const speed = (430 + g.power * 560) * rod.cast;
  const ang = g.aimAngle;
  g.bobber.x = 286 + Math.cos(ang) * 252;
  g.bobber.y = 208 + Math.sin(ang) * 252;
  g.bobber.vx = Math.cos(ang + 0.32) * speed;
  g.bobber.vy = Math.sin(ang + 0.32) * speed - 120;
  g.mode = 'flying';
  g.castPose = 1;
  sfx.cast();
  say(g, '');
}

function hookAttempt(g, onBite) {
  const near = g.fish
    .filter((f) => Math.hypot(f.x - g.bobber.x, f.y - (VIEW.waterY + g.baitDepth)) < 130)
    .sort((a, b) => b.interest - a.interest)[0];
  if (onBite && near) {
    g.hooked = near;
    near.mood = 'hooked';
    near.stamina = 1;
    near.flash = 1;
    g.mode = 'fight';
    g.tension = 0.35;
    g.strain = 0;
    spawnSplash(g.particles, near.x, VIEW.waterY, 0.7, g.rng);
    sfx.hook();
    say(g, '');
  } else {
    // struck at shadows: everything nearby spooks
    for (const f of g.fish) {
      if (Math.hypot(f.x - g.bobber.x, f.y - VIEW.waterY) < 240) {
        f.mood = 'spooked'; f.turnT = 0; f.dir = f.x > g.bobber.x ? 1 : -1;
      }
    }
    spawnSplash(g.particles, g.bobber.x, VIEW.waterY, 0.35, g.rng);
    sfx.splash();
    say(g, onBite ? 'Too late — it spat the hook!' : 'Nothing there yet. Wait for the bobber to dive…');
    g.mode = 'aim';
    g.bobber.dip = 0;
  }
}

export function landFish(g) {
  const f = g.hooked;
  const entry = {
    sp: f.sp, kg: f.kg, cm: fishLengthCm(f), price: fishPrice(f), seed: f.seed,
  };
  g.creel.push(entry);
  g.ledger.push(entry);
  g.caughtToday += 1;
  g.bestKg = Math.max(g.bestKg, f.kg);
  g.catchCard = { ...entry, at: g.t };
  g.fish = g.fish.filter((x) => x !== f);
  g.hooked = null;
  g.mode = 'aim';
  g.tension = 0;
  spawnSplash(g.particles, 372, VIEW.waterY, 0.9, g.rng);
  for (let i = 0; i < 16; i++) {
    g.particles.push({
      kind: 'spark', x: 372 + g.rng.range(-30, 30), y: VIEW.waterY - g.rng.range(0, 60),
      vx: g.rng.range(-40, 40), vy: g.rng.range(-70, -10),
      size: g.rng.range(1.6, 3.4), life: g.rng.range(0.5, 1.1), maxLife: 1.1,
    });
  }
  sfx.splash(true);
  sfx.fanfare(f.sp.rare);
  say(g, `${f.sp.name} counted! ${g.caughtToday} today · creel worth ${g.creelValue}c — [B] to sell`);
  restock(g, 11);
}

export function snapLine(g) {
  const f = g.hooked;
  if (f) { f.mood = 'spooked'; f.dir = 1; f.turnT = 0; }
  g.hooked = null;
  g.mode = 'aim';
  g.tension = 0;
  sfx.snap();
  say(g, 'The line snapped! Ease off when it surges — a stronger rod helps.', true);
}

export function sellCreel(g) {
  if (!g.creel.length) { sfx.denied(); return; }
  g.coins += g.creelValue;
  g.soldToday += g.creelValue;
  g.creel = [];
  sfx.coin();
}

export function buyRod(g) {
  const next = RODS[g.rodLevel + 1];
  if (!next || g.coins < next.price) { sfx.denied(); return; }
  g.coins -= next.price;
  g.rodLevel += 1;
  sfx.buy();
}

export function buyBait(g) {
  const next = BAITS[g.baitLevel + 1];
  if (!next || g.coins < next.price) { sfx.denied(); return; }
  g.coins -= next.price;
  g.baitLevel += 1;
  sfx.buy();
  restock(g, 12);
}

export function moveSpot(g, spotId) {
  if (g.spot === spotId || g.mode === 'fight') return;
  g.spot = spotId;
  g.fish = [];
  g.mode = 'aim';
  g.hooked = null;
  restock(g, 11);
  const spot = SPOTS.find((s) => s.id === spotId);
  say(g, `${spot.name} — ${spot.blurb}`);
}

function nextDay(g) {
  g.day += 1;
  g.dayT = 0.02;
  g.caughtToday = 0;
  g.soldToday = 0;
  g.ledger = [];
  g.daySummary = null;
  g.mode = 'aim';
  g.fish = [];
  restock(g, 11);
  say(g, `Dawn, day ${g.day}. The ledger is blank and the water is kind.`);
}

function closeDay(g) {
  const best = g.ledger.reduce((a, e) => (!a || e.kg > a.kg ? e : a), null);
  g.daySummary = {
    caught: g.caughtToday, best, sold: g.soldToday,
    creelValue: g.creelValue, worth: g.dayWorth,
  };
  g.mode = 'aim';
  g.hooked = null;
  sfx.fanfare(2);
}

export function updateGame(g, dt, input) {
  g.t += dt;
  if (!g.daySummary && !g.shopOpen) {
    g.dayT += dt / DAY_SECONDS;
    if (g.dayT >= 1) { g.dayT = 1; closeDay(g); }
  }
  g.phase = phaseAt(g.dayT);
  g.castPose = Math.max(0, g.castPose - dt * 2.4);
  if (g.catchCard && g.t - g.catchCard.at > 3.4) g.catchCard = null;
  stepParticles(g.particles, dt);

  // ambient bubbles from the weed beds
  if (g.rng.chance(dt * 2.2)) {
    g.particles.push({
      kind: 'bubble', x: g.rng.range(420, 1220), y: VIEW.floorY - g.rng.range(0, 30),
      vx: 0, vy: 0, size: g.rng.range(1.6, 4.2), life: g.rng.range(2, 4), maxLife: 4,
    });
  }

  const bait = (g.mode === 'waiting' || g.mode === 'bite')
    ? { x: g.bobber.x, y: VIEW.waterY + g.baitDepth, active: true }
    : null;
  for (const f of g.fish) {
    if (f !== g.hooked) swimFish(f, dt, g.t, bait, g.rng);
  }

  switch (g.mode) {
    case 'aim': {
      g.aimAngle = clamp(lerp(g.aimAngle, input.aimAngle, 1 - Math.exp(-dt * 9)), -1.25, -0.12);
      g.bobber.x = 286 + Math.cos(g.aimAngle) * 252;
      g.bobber.y = 208 + Math.sin(g.aimAngle) * 252 + 14;
      g.bobber.dip = Math.max(0, g.bobber.dip - dt * 3);
      if (!g.prompt || g.t % 6 < dt) {
        say(g, 'Aim with the mouse · hold SPACE / click to charge the cast · [1/2/3] spots · [B] shop');
      }
      break;
    }
    case 'charging': {
      g.power += g.powerDir * dt * 1.15;
      if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
      if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
      g.castPose = g.power * 0.7;
      break;
    }
    case 'flying': {
      g.bobber.vy += 900 * dt;
      g.bobber.x += g.bobber.vx * dt;
      g.bobber.y += g.bobber.vy * dt;
      if (g.bobber.y >= VIEW.waterY) {
        g.bobber.y = VIEW.waterY;
        g.bobber.x = clamp(g.bobber.x, 430, 1220);
        g.mode = 'waiting';
        g.waitT = 0;
        g.nibbleT = g.rng.range(1.2, 3.2) / (g.phase.biteMul * BAITS[g.baitLevel].bite);
        spawnSplash(g.particles, g.bobber.x, VIEW.waterY, 0.45, g.rng);
        sfx.splash();
        say(g, 'Bait in the water… watch the bobber. ↑/↓ sets depth.');
      }
      break;
    }
    case 'waiting': {
      g.waitT += dt;
      const eager = g.fish.reduce((a, f) => Math.max(a, f.interest), 0);
      g.nibbleT -= dt * (0.55 + eager) * g.phase.biteMul;
      g.bobber.dip = Math.max(0, g.bobber.dip - dt * 2.4);
      if (g.nibbleT <= 0) {
        if (eager > 0.55 && g.rng.chance(0.72)) {
          g.mode = 'bite';
          g.biteWindow = 0.85;
          g.bobber.dip = 1;
          sfx.bite();
          spawnSplash(g.particles, g.bobber.x, VIEW.waterY, 0.5, g.rng);
        } else {
          g.bobber.dip = 0.55; // a teasing nibble
          sfx.nibble();
          g.nibbleT = g.rng.range(0.9, 2.6) / (g.phase.biteMul * BAITS[g.baitLevel].bite);
          say(g, 'A nibble… not yet. Wait for the dive!', true);
        }
      }
      if (input.recall) { g.mode = 'aim'; say(g, 'Reeled in. Cast again when ready.'); }
      break;
    }
    case 'bite': {
      g.biteWindow -= dt;
      g.bobber.dip = 1;
      if (g.biteWindow <= 0) {
        g.mode = 'waiting';
        g.nibbleT = g.rng.range(1.4, 3.4);
        g.bobber.dip = 0;
        say(g, 'It felt the hook and left. Patience…');
      }
      break;
    }
    case 'fight': {
      const f = g.hooked;
      g.reeling = input.holding;
      const pull = fightFish(f, dt, g.t, g.rng, g.reeling);
      const rod = RODS[g.rodLevel];
      const target = clamp((pull * (g.reeling ? 1.25 : 0.55)) / rod.line, 0.04, 1.25);
      g.tension = lerp(g.tension, target, 1 - Math.exp(-dt * 5));
      if (g.reeling) {
        // win line back: the fish is drawn toward the dock, faster when tired
        const win = (30 + (1 - f.stamina) * 66) * (g.tension > 0.9 ? 0.25 : 1);
        f.x -= win * dt;
        if (g.rng.chance(dt * 7)) {
          g.particles.push({
            kind: 'drop', x: f.x, y: VIEW.waterY,
            vx: g.rng.range(-50, 50), vy: g.rng.range(-150, -50),
            size: g.rng.range(1.4, 3), life: 0.55, maxLife: 0.55,
          });
        }
      } else {
        f.x += pull * 13 * dt; // it takes line back
        f.stamina = clamp(f.stamina + dt * 0.008, 0, 1);
      }
      if (f.leap > 0.55 && g.rng.chance(dt * 22)) {
        spawnSplash(g.particles, f.x, VIEW.waterY, 0.35, g.rng);
      }
      if (g.tension > 0.97) {
        g.strain += dt;
        if (g.strain > 0.55) { snapLine(g); break; }
      } else g.strain = Math.max(0, g.strain - dt * 1.6);
      sfx.reel(g.tension, true);
      if (f.x <= 392) landFish(g);
      break;
    }
    default: break;
  }
  if (g.mode !== 'fight') sfx.reel(0, false);
  if (input.depthDelta) g.baitDepth = clamp(g.baitDepth + input.depthDelta * 46, 34, 300);
}
