// Fish that swim their own patrols, notice bait, and fight like themselves:
// trout leap, pike slash sideways, catfish hug the bottom and sulk.
import { SPECIES, SPOTS, VIEW } from './config.js';
import { clamp, lerp } from './rng.js';

const byId = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

export function rollSpecies(rng, spot, bait, phase) {
  const table = { ...SPOTS.find((s) => s.id === spot).table };
  for (const sp of SPECIES) {
    if (!table[sp.id]) continue;
    if (sp.rare) table[sp.id] *= 1 + bait.rareBoost * sp.rare * 0.55;
    if (phase.id === 'night' && (sp.id === 'catfish' || sp.id === 'sturgeon')) table[sp.id] *= 1.8;
    if (phase.id === 'dawn' && sp.id === 'trout') table[sp.id] *= 1.7;
    if (phase.id === 'dusk' && (sp.id === 'koi' || sp.id === 'gold')) table[sp.id] *= 1.9;
  }
  let total = 0;
  for (const k in table) total += table[k];
  let roll = rng.next() * total;
  for (const k in table) { roll -= table[k]; if (roll <= 0) return byId[k]; }
  return byId.minnow;
}

export function makeFish(rng, spot, bait, phase, x = null) {
  const sp = rollSpecies(rng, spot, bait, phase);
  const kg = sp.kg[0] + Math.pow(rng.next(), 1.6) * (sp.kg[1] - sp.kg[0]);
  const size = clamp(0.55 + Math.cbrt(kg) * 0.62, 0.6, 2.1) * (sp.long ? 1.12 : 1);
  const depthY = VIEW.waterY + 26 + rng.range(sp.depth[0], sp.depth[1]) * (VIEW.floorY - VIEW.waterY - 60);
  return {
    sp, kg, size,
    x: x ?? rng.range(430, 1210), y: depthY, homeY: depthY,
    dir: rng.chance(0.5) ? 1 : -1,
    vx: 0, vy: 0, phase: rng.range(0, 6.28), turnT: rng.range(2, 7),
    mood: 'patrol', interest: 0, stamina: 1, surgeT: 0, surging: false,
    leap: 0, flash: 0, seed: rng.range(0, 1000),
  };
}

export function fishLengthCm(f) {
  return Math.round(14 + Math.cbrt(f.kg) * 26 * (f.sp.long ? 1.35 : 1));
}
export function fishPrice(f) {
  return Math.max(1, Math.round(f.kg * f.sp.priceKg * (0.9 + Math.min(0.6, f.kg / f.sp.kg[1]))));
}

// Free-swimming behaviour. bait = {x, y, active} or null.
export function swimFish(f, dt, t, bait, rng) {
  f.phase += dt * (3.2 + f.sp.speed / 26);
  f.turnT -= dt;
  const cruise = f.sp.speed * (0.55 + 0.2 * Math.sin(t * 0.4 + f.seed));
  let wantDir = f.dir, wantSpeed = cruise, wantY = f.homeY + Math.sin(t * 0.5 + f.seed) * 16;

  if (bait && bait.active) {
    const dx = bait.x - f.x, dy = bait.y - f.y;
    const dist = Math.hypot(dx, dy);
    const sense = 260 + f.sp.rare * 26;
    if (dist < sense && f.mood !== 'spooked') {
      f.interest = clamp(f.interest + dt * (dist < 90 ? 0.55 : 0.2), 0, 1.4);
      wantDir = dx >= 0 ? 1 : -1;
      wantSpeed = cruise * (dist > 70 ? 1.25 : 0.42);
      wantY = bait.y + Math.sin(t * 2.2 + f.seed) * (dist > 60 ? 12 : 4);
      f.mood = dist < 46 ? 'circling' : 'curious';
    } else if (f.mood === 'curious' || f.mood === 'circling') f.mood = 'patrol';
  } else f.interest = Math.max(0, f.interest - dt * 0.1);

  if (f.mood === 'spooked') { wantSpeed = cruise * 2.6; f.interest = 0; if (f.turnT < -1.2) f.mood = 'patrol'; }
  else if (f.turnT <= 0 && f.mood === 'patrol') { f.dir *= -1; f.turnT = rng.range(3, 9); wantDir = f.dir; }

  if (f.x < 400) wantDir = 1;
  if (f.x > 1230) wantDir = -1;
  f.dir = wantDir;
  f.vx = lerp(f.vx, f.dir * wantSpeed, 1 - Math.exp(-dt * 2.2));
  f.vy = lerp(f.vy, clamp((wantY - f.y) * 1.6, -70, 70), 1 - Math.exp(-dt * 2.6));
  f.x += f.vx * dt;
  f.y = clamp(f.y + f.vy * dt, VIEW.waterY + 18, VIEW.floorY - 14);
  f.flash = Math.max(0, f.flash - dt * 2);
}

// The fight: the hooked fish runs, surges and tires. Returns its pull force.
export function fightFish(f, dt, t, rng, reeling) {
  f.phase += dt * (7 + f.sp.speed / 12);
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surging = !f.surging && f.stamina > 0.12;
    f.surgeT = f.surging ? rng.range(0.7, 1.6) * (0.5 + f.stamina) : rng.range(0.8, 2.0);
    if (f.surging && rng.chance(0.4)) f.dir *= -1;
    if (f.surging && (f.sp.id === 'trout' || f.sp.id === 'gold' || f.sp.id === 'koi') && f.y < VIEW.waterY + 90 && rng.chance(0.55)) {
      f.leap = 1; // breaks the surface, shaking the hook
    }
  }
  const tired = 1 - f.stamina * 0.55;
  const pull = f.sp.strength * (0.35 + Math.cbrt(f.kg) * 0.5) * (f.surging ? 1.85 : 0.8) * tired;
  const runSpeed = f.sp.speed * (f.surging ? 2.3 : 1.05) * tired;
  f.vx = lerp(f.vx, f.dir * runSpeed - (reeling ? 46 : 0), 1 - Math.exp(-dt * 2.4));
  const depthWant = f.sp.id === 'catfish' || f.sp.id === 'sturgeon'
    ? VIEW.floorY - 42
    : clamp(f.homeY + Math.sin(t * 1.7 + f.seed) * 60, VIEW.waterY + 26, VIEW.floorY - 30);
  f.vy = lerp(f.vy, clamp((depthWant - f.y) * 1.8, -120, 120), 1 - Math.exp(-dt * 2));
  if (f.leap > 0) {
    f.leap = Math.max(0, f.leap - dt * 1.5);
    f.y = VIEW.waterY - Math.sin((1 - f.leap) * Math.PI) * 86;
  } else {
    f.y = clamp(f.y + f.vy * dt, VIEW.waterY + 16, VIEW.floorY - 14);
  }
  f.x = clamp(f.x + f.vx * dt, 380, 1246);
  if (f.x <= 384) f.dir = 1;
  if (f.x >= 1242) f.dir = -1;
  f.stamina = clamp(f.stamina - dt * (reeling ? 0.045 + pull * 0.02 : 0.012), 0, 1);
  f.flash = Math.max(0, f.flash - dt * 2);
  return pull;
}
