// The lake itself: layered sky, far shore, light through the water,
// a wooden dock, and the angler whose rod bends with the line's tension.
import { VIEW } from './config.js';
import { clamp, lerp, TAU } from './rng.js';

export const ANGLER = { x: 238, dockY: 296, handX: 286, handY: 208 };

export function rodTip(bend = 0, aimAngle = -0.62) {
  const len = 252;
  const droop = bend * 74;
  return {
    x: ANGLER.handX + Math.cos(aimAngle) * len,
    y: ANGLER.handY + Math.sin(aimAngle) * len + droop,
    ctrlX: ANGLER.handX + Math.cos(aimAngle) * len * 0.55,
    ctrlY: ANGLER.handY + Math.sin(aimAngle) * len * 0.55 + droop * 0.32,
  };
}

export function drawSky(ctx, phase, dayT, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY + 8);
  g.addColorStop(0, phase.sky[0]);
  g.addColorStop(0.62, phase.sky[1]);
  g.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 8);

  // sun or moon travelling the day arc
  const sunX = lerp(180, 1120, dayT);
  const sunY = VIEW.waterY - 46 - Math.sin(dayT * Math.PI) * 196;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, phase.sun + 'cc');
  glow.addColorStop(0.25, phase.sun + '55');
  glow.addColorStop(1, phase.sun + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = phase.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, phase.id === 'night' ? 21 : 30, 0, TAU); ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath(); ctx.arc(sunX + 11, sunY - 6, 18, 0, TAU); ctx.fill();
    drawStars(ctx, t);
  }

  drawClouds(ctx, phase, t);
  drawFarShore(ctx, phase);
  return { sunX, sunY };
}

function drawStars(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * VIEW.w;
    const y = (Math.sin(i * 311.7) * 0.5 + 0.5) * 220;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawClouds(ctx, phase, t) {
  ctx.fillStyle = phase.id === 'night' ? 'rgba(40,58,86,0.5)' : 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 263 + t * (4 + i)) % (VIEW.w + 320)) - 160;
    const y = 42 + (i % 3) * 44;
    const s = 0.7 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * s, 17 * s, 0, 0, TAU);
    ctx.ellipse(x + 44 * s, y + 6 * s, 52 * s, 13 * s, 0, 0, TAU);
    ctx.ellipse(x - 48 * s, y + 7 * s, 46 * s, 12 * s, 0, 0, TAU);
    ctx.fill();
  }
}

function drawFarShore(ctx, phase) {
  // two ridges of hills, then a pine treeline hugging the water
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.waterY + 4);
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.w, VIEW.waterY + 4);
    ctx.fill();
  };
  const dark = phase.id === 'night' || phase.id === 'dusk';
  ridge(VIEW.waterY - 66, 92, dark ? '#22344e' : '#6d93a8', 1.7);
  ridge(VIEW.waterY - 26, 56, dark ? '#182a3e' : '#4a7568', 4.2);
  ctx.fillStyle = dark ? '#0f2132' : '#2f5d4c';
  for (let x = 356; x < VIEW.w + 20; x += 17) {
    const h = 34 + ((Math.sin(x * 12.3) * 0.5 + 0.5) * 38);
    const y = VIEW.waterY + 2;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.fill();
  }
}

export function drawWater(ctx, phase, t, sunX) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, phase.water[0]);
  g.addColorStop(1, phase.water[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // sun glitter path on the surface
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 4 + i * 3.4;
    const spread = 26 + i * 3.2;
    const x = sunX + Math.sin(i * 37.7 + t * 2.1) * spread;
    const w = 12 + ((Math.sin(i * 91.3) * 0.5 + 0.5) * 42) * (1 - i / 60);
    ctx.fillStyle = `rgba(255,214,150,${0.34 * (1 - i / 48)})`;
    ctx.fillRect(x - w / 2, y, w, 2.2);
  }
  // god rays slanting down
  ctx.fillStyle = 'rgba(190,230,255,0.05)';
  for (let i = 0; i < 5; i++) {
    const x = 480 + i * 170 + Math.sin(t * 0.3 + i) * 22;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY);
    ctx.lineTo(x + 56, VIEW.waterY);
    ctx.lineTo(x - 60, VIEW.floorY);
    ctx.lineTo(x - 150, VIEW.floorY);
    ctx.fill();
  }
  ctx.restore();

  drawLakeFloor(ctx, phase, t);

  // surface line with travelling wavelets
  ctx.strokeStyle = 'rgba(230,248,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 8) {
    const y = VIEW.waterY + Math.sin(x * 0.045 + t * 2.4) * 1.8 + Math.sin(x * 0.011 - t) * 1.4;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawLakeFloor(ctx, phase, t) {
  ctx.fillStyle = phase.id === 'night' ? '#0d2436' : '#1d4258';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= VIEW.w; x += 40) {
    ctx.lineTo(x, VIEW.floorY + Math.sin(x * 0.01) * 10 + Math.sin(x * 0.037) * 4);
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.fill();
  // stones
  ctx.fillStyle = 'rgba(160,190,205,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = 360 + ((Math.sin(i * 53.3) * 0.5 + 0.5) * 900);
    const y = VIEW.floorY + 12 + ((Math.sin(i * 97.1) * 0.5 + 0.5) * 34);
    ctx.beginPath();
    ctx.ellipse(x, y, 9 + (i % 4) * 5, 5 + (i % 3) * 2.4, 0, 0, TAU);
    ctx.fill();
  }
  // swaying weed beds
  ctx.strokeStyle = 'rgba(64,160,110,0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 380 + i * 26 + Math.sin(i * 41.7) * 9;
    const h = 42 + ((Math.sin(i * 23.9) * 0.5 + 0.5) * 66);
    const sway = Math.sin(t * 1.1 + i * 0.9) * 10;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.floorY + 16);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.floorY + 16 - h * 0.6, x + sway, VIEW.floorY + 16 - h);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

export function drawDockAndAngler(ctx, phase, t, bend, aimAngle, castPose) {
  const { x, dockY } = ANGLER;
  // dock planks and posts
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(0, dockY, 372, 14);
  ctx.fillStyle = '#7d5736';
  for (let px = 6; px < 372; px += 46) ctx.fillRect(px, dockY + 1, 40, 5);
  ctx.fillStyle = '#54371f';
  for (const px of [36, 168, 318]) ctx.fillRect(px, dockY + 10, 15, 150);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, dockY + 14, 372, 5);
  // creel basket + lantern on the dock
  drawCreel(ctx, 96, dockY);
  drawLantern(ctx, 348, dockY, phase, t);

  // angler: seated silhouette with a warm coat, hat and scarf
  const bob = Math.sin(t * 1.6) * 1.6;
  const hipY = dockY - 4 + bob * 0.3;
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); // legs dangling off the dock edge
  ctx.moveTo(x - 4, hipY - 26);
  ctx.lineTo(x + 34, hipY - 18);
  ctx.lineTo(x + 38, hipY + 34 + Math.sin(t * 2.1) * 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 14, hipY - 24);
  ctx.lineTo(x + 18, hipY - 12);
  ctx.lineTo(x + 16, hipY + 40 + Math.cos(t * 1.8) * 3);
  ctx.stroke();
  // coat body leaning into the cast
  const lean = castPose * 10 + bend * 7;
  ctx.fillStyle = '#c65a3a';
  ctx.beginPath();
  ctx.moveTo(x - 26, hipY - 18);
  ctx.quadraticCurveTo(x - 30 + lean * 0.4, hipY - 84, x - 2 + lean, hipY - 96);
  ctx.quadraticCurveTo(x + 26 + lean, hipY - 88, x + 22, hipY - 20);
  ctx.quadraticCurveTo(x, hipY - 8, x - 26, hipY - 18);
  ctx.fill();
  ctx.fillStyle = '#a84a2f';
  ctx.fillRect(x - 24, hipY - 34, 46, 7);
  // head, hat, scarf
  const headX = x + 4 + lean, headY = hipY - 112;
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(headX, headY, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath(); ctx.ellipse(headX, headY - 9, 27, 7, -0.06, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(headX - 1, headY - 12, 15, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#3a7ca5';
  ctx.fillRect(headX - 13, headY + 12, 27, 9);
  ctx.beginPath();
  ctx.moveTo(headX - 12, headY + 18);
  ctx.quadraticCurveTo(headX - 34 - Math.sin(t * 2.4) * 4, headY + 30, headX - 28, headY + 52);
  ctx.lineTo(headX - 14, headY + 50);
  ctx.quadraticCurveTo(headX - 18, headY + 32, headX - 4, headY + 20);
  ctx.fill();
  // arms to the rod handle
  ctx.strokeStyle = '#c65a3a';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 12 + lean, hipY - 78);
  ctx.quadraticCurveTo(x + 40, hipY - 72, ANGLER.handX - 8, ANGLER.handY + 16 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#a84a2f';
  ctx.beginPath();
  ctx.moveTo(x + 6 + lean, hipY - 70);
  ctx.quadraticCurveTo(x + 34, hipY - 54, ANGLER.handX - 26, ANGLER.handY + 34 + bob);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(ANGLER.handX - 6, ANGLER.handY + 15 + bob, 7, 0, TAU); ctx.fill();

  // the rod, bending under load
  const tip = rodTip(bend, aimAngle);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ANGLER.handX - 34, ANGLER.handY + 38 + bob);
  ctx.quadraticCurveTo(tip.ctrlX, tip.ctrlY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#7d5736';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ANGLER.handX - 10, ANGLER.handY + 24 + bob);
  ctx.quadraticCurveTo(tip.ctrlX, tip.ctrlY, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath(); ctx.arc(ANGLER.handX - 16, ANGLER.handY + 40 + bob, 10, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c9d4dd';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ANGLER.handX - 16, ANGLER.handY + 40 + bob, 6, t * (bend > 0.05 ? 6 : 0.4), t * (bend > 0.05 ? 6 : 0.4) + 4.4); ctx.stroke();
  ctx.lineCap = 'butt';
  return tip;
}

function drawCreel(ctx, x, dockY) {
  ctx.fillStyle = '#a87b45';
  ctx.beginPath();
  ctx.moveTo(x - 30, dockY);
  ctx.lineTo(x - 24, dockY - 36);
  ctx.lineTo(x + 24, dockY - 36);
  ctx.lineTo(x + 30, dockY);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,28,0.65)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 28 + i * 2, dockY - i * 9); ctx.lineTo(x + 28 - i * 2, dockY - i * 9); ctx.stroke();
  }
  ctx.strokeStyle = '#7d5736';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, dockY - 36, 24, Math.PI, TAU); ctx.stroke();
}

function drawLantern(ctx, x, dockY, phase, t) {
  const lit = phase.id === 'dusk' || phase.id === 'night' || phase.id === 'dawn';
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(x - 3, dockY - 58, 6, 58);
  ctx.fillRect(x - 13, dockY - 84, 26, 5);
  ctx.fillStyle = lit ? '#ffd98a' : '#9fb4c4';
  ctx.fillRect(x - 10, dockY - 79, 20, 24);
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x - 10, dockY - 79, 20, 24);
  if (lit) {
    const flick = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    const g = ctx.createRadialGradient(x, dockY - 67, 4, x, dockY - 67, 120 * flick);
    g.addColorStop(0, 'rgba(255,196,96,0.5)');
    g.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 130, dockY - 197, 260, 260);
  }
}

// The fishing line: slack curve when idle, a singing straightedge under load.
export function drawLine(ctx, tip, end, tension, t) {
  const sag = (1 - clamp(tension, 0, 1)) * 46;
  const midX = (tip.x + end.x) / 2;
  const midY = (tip.y + end.y) / 2 + sag;
  ctx.strokeStyle = tension > 0.82 ? '#ff5a4a' : tension > 0.55 ? '#ffb37a' : 'rgba(240,248,255,0.92)';
  ctx.lineWidth = tension > 0.05 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
  if (tension > 0.6) { // vibration shimmer on a loaded line
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX + Math.sin(t * 46) * 3, midY, end.x, end.y);
    ctx.stroke();
  }
}

export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y + Math.sin(t * 2.6) * 2 + dip * 13;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.rotate(Math.sin(t * 2.2) * 0.14 + dip * 0.5);
  ctx.fillStyle = '#f4f0e6';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#e2543e';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, TAU); ctx.fill();
  ctx.fillRect(-1.6, -19, 3.2, 11);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(0, -20, 3.4, 0, TAU); ctx.fill();
  ctx.restore();
  // rings spreading from the bobber
  ctx.strokeStyle = `rgba(230,248,255,${0.35 + dip * 0.4})`;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const r = 13 + ((t * 22 + i * 15) % 44);
    ctx.globalAlpha = 1 - r / 60;
    ctx.beginPath();
    ctx.ellipse(x, VIEW.waterY + 3, r, r * 0.22, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return bobY;
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(215,242,255,${a * 0.9})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
    } else if (p.kind === 'bubble') {
      ctx.strokeStyle = `rgba(200,238,255,${a * 0.7})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255,214,110,${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = `rgba(235,250,255,${a * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size, p.size * 0.24, 0, 0, TAU); ctx.stroke();
    }
  }
}

export function spawnSplash(particles, x, y, power, rng) {
  const n = Math.round(14 + power * 30);
  for (let i = 0; i < n; i++) {
    const ang = rng.range(-2.5, -0.65);
    const sp = rng.range(60, 190) * (0.5 + power);
    particles.push({
      kind: 'drop', x, y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      size: rng.range(1.4, 3.6), life: rng.range(0.4, 0.9), maxLife: 0.9,
    });
  }
  particles.push({ kind: 'ring', x, y: y + 3, vx: 0, vy: 0, size: 8, life: 0.8, maxLife: 0.8, grow: 90 + power * 90 });
}

export function stepParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    if (p.kind === 'drop') { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    else if (p.kind === 'bubble') { p.y -= (26 + p.size * 7) * dt; p.x += Math.sin(p.y * 0.09) * 12 * dt; }
    else if (p.kind === 'spark') { p.vy -= 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    else if (p.kind === 'ring') { p.size += (p.grow || 70) * dt; }
  }
}
