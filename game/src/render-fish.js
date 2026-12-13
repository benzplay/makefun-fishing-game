// Hand-drawn canvas fish: each species keeps its own silhouette, markings
// and tail beat, so a gilded carp never reads as a big minnow.
import { TAU } from './rng.js';

export function drawFish(ctx, f, t, opts = {}) {
  const sp = f.sp;
  const len = 64 * f.size * (sp.long || 1);
  const hgt = len * (sp.long ? 0.21 : 0.34);
  const beat = Math.sin(f.phase) * (opts.fighting ? 0.5 : 0.32);
  const tilt = opts.tilt ?? clampTilt(f.vy * 0.0016) * (f.dir > 0 ? 1 : -1);

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.dir, 1);
  ctx.rotate(tilt);
  if (sp.glow) { ctx.shadowColor = 'rgba(255,205,60,0.85)'; ctx.shadowBlur = 26; }
  if (f.flash > 0) { ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 18 * f.flash; }

  // tail fin, sweeping with the beat
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * (0.9 + beat), -len * 0.78, -hgt * (1.05 + beat * 1.4));
  ctx.quadraticCurveTo(-len * 0.62, beat * hgt * 0.6, -len * 0.78, hgt * (1.05 - beat * 1.4));
  ctx.quadraticCurveTo(-len * 0.72, hgt * (0.9 - beat), -len * 0.42, 0);
  ctx.fill();

  // body: a tapered lens, nose at +x
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.55, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.34, -hgt * 1.05, -len * 0.18, -hgt * 0.92, -len * 0.46, -hgt * 0.18);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.46, hgt * 0.18);
  ctx.bezierCurveTo(-len * 0.18, hgt * 0.92, len * 0.34, hgt * 1.05, len * 0.52, 0);
  ctx.fill();
  ctx.shadowBlur = 0;

  // markings clipped to the body
  ctx.save();
  ctx.clip();
  if (sp.patches) drawKoiPatches(ctx, f, len, hgt);
  else if (sp.spots) drawSpots(ctx, f, len, hgt);
  else drawStripes(ctx, sp, len, hgt);
  // scale sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.28 - i * 0.15), 0, hgt * (0.95 - i * 0.07), -1.1, 1.1);
    ctx.stroke();
  }
  // lateral line
  ctx.strokeStyle = 'rgba(20,30,40,0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(len * 0.44, hgt * 0.08);
  ctx.quadraticCurveTo(0, hgt * 0.22, -len * 0.44, hgt * 0.05);
  ctx.stroke();
  ctx.restore();

  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -hgt * 0.82);
  ctx.quadraticCurveTo(-len * 0.08, -hgt * 1.5, -len * 0.3, -hgt * 0.72);
  ctx.quadraticCurveTo(-len * 0.08, -hgt * 0.62, len * 0.12, -hgt * 0.82);
  ctx.fill();
  ctx.beginPath();
  const flap = Math.sin(f.phase * 1.6) * 0.35;
  ctx.moveTo(len * 0.18, hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, hgt * (1.15 + flap), -len * 0.14, hgt * 0.95);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.55, len * 0.18, hgt * 0.42);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (sp.plates) drawSturgeonPlates(ctx, len, hgt);
  if (sp.whiskers) drawWhiskers(ctx, f, len, hgt);

  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.72, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#10161d';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.3, Math.max(2.4, hgt * 0.13), 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.36, Math.max(1, hgt * 0.05), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const gape = opts.hooked ? hgt * 0.3 : hgt * 0.1;
  ctx.arc(len * 0.5, hgt * 0.12, gape, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
  return { len, hgt };
}

const clampTilt = (v) => Math.max(-0.5, Math.min(0.5, v));

function seeded(f, i) {
  const x = Math.sin(f.seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function drawSpots(ctx, f, len, hgt) {
  ctx.fillStyle = f.sp.stripe;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < f.sp.spots; i++) {
    const x = (seeded(f, i) - 0.55) * len * 0.85;
    const y = (seeded(f, i + 40) - 0.62) * hgt * 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + seeded(f, i + 80) * hgt * 0.14, 1.6 + seeded(f, i + 90) * hgt * 0.1, seeded(f, i + 7), 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStripes(ctx, sp, len, hgt) {
  ctx.fillStyle = sp.stripe;
  ctx.globalAlpha = 0.4;
  for (let i = 0; i < 4; i++) {
    const x = len * (0.18 - i * 0.17);
    ctx.beginPath();
    ctx.moveTo(x, -hgt);
    ctx.quadraticCurveTo(x - len * 0.05, 0, x, hgt);
    ctx.lineTo(x - len * 0.055, hgt);
    ctx.quadraticCurveTo(x - len * 0.105, 0, x - len * 0.055, -hgt);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawKoiPatches(ctx, f, len, hgt) {
  ctx.fillStyle = f.sp.stripe;
  for (let i = 0; i < 6; i++) {
    const x = (seeded(f, i + 3) - 0.5) * len * 0.8;
    const y = (seeded(f, i + 31) - 0.55) * hgt * 1.3;
    ctx.beginPath();
    ctx.ellipse(x, y, hgt * (0.32 + seeded(f, i + 51) * 0.4), hgt * 0.3, seeded(f, i + 61) * 2, 0, TAU);
    ctx.fill();
  }
}

function drawSturgeonPlates(ctx, len, hgt) {
  ctx.fillStyle = 'rgba(230,238,244,0.75)';
  for (let i = 0; i < 7; i++) {
    const x = len * (0.34 - i * 0.12);
    ctx.beginPath();
    ctx.moveTo(x, -hgt * 0.34);
    ctx.lineTo(x - len * 0.035, 0);
    ctx.lineTo(x, hgt * 0.34);
    ctx.lineTo(x + len * 0.035, 0);
    ctx.fill();
  }
}

function drawWhiskers(ctx, f, len, hgt) {
  ctx.strokeStyle = 'rgba(220,225,240,0.85)';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(len * 0.48, hgt * 0.22 * s);
    ctx.quadraticCurveTo(len * 0.72, hgt * 0.7 * s, len * 0.6, hgt * 1.25 * s + Math.sin(f.phase + s) * 3);
    ctx.stroke();
  }
}
