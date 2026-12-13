// Emberwater Ledger — entry point. One canvas, a fixed logical stage,
// and a render order that keeps the water in front of the interface.
import { VIEW } from './config.js';
import { makeRng, clamp } from './rng.js';
import {
  createGame, updateGame, pressAction, releaseAction,
  sellCreel, buyRod, buyBait, moveSpot,
} from './game-state.js';
import { createInput } from './input.js';
import {
  drawSky, drawWater, drawDockAndAngler, drawLine, drawBobber,
  drawParticles, rodTip,
} from './render-scene.js';
import { drawFish } from './render-fish.js';
import {
  drawTopBar, drawLedger, drawTension, drawPrompt, drawPowerMeter,
  drawCatchCard, drawShop, drawDaySummary, drawBiteAlert,
} from './render-hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213);
const shot = params.get('shot');

const rng = makeRng(seed);
const game = createGame(rng);
if (shot) stageShot(game, shot);

const input = createInput(canvas, {
  press: () => pressAction(game),
  release: () => releaseAction(game),
  toggleShop: () => { game.shopOpen = !game.shopOpen; },
  closeShop: () => { game.shopOpen = false; },
  toggleLedger: () => { game.ledgerOpen = !game.ledgerOpen; },
  spot: (id) => moveSpot(game, id),
  sell: () => { if (game.shopOpen) sellCreel(game); },
  buyRod: () => { if (game.shopOpen) buyRod(game); },
  buyBait: () => { if (game.shopOpen) buyBait(game); },
  toggleMute: () => {},
});

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function render() {
  const scale = Math.max(canvas.width / VIEW.w, canvas.height / VIEW.h);
  const ox = (canvas.width - VIEW.w * scale) / 2;
  const oy = (canvas.height - VIEW.h * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1622';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);

  const { sunX } = drawSky(ctx, game.phase, game.dayT, game.t);
  drawWater(ctx, game.phase, game.t, sunX);

  // fish under the surface, far ones first
  const sorted = [...game.fish].sort((a, b) => a.size - b.size);
  for (const f of sorted) {
    if (f === game.hooked) continue;
    ctx.globalAlpha = clamp(0.55 + f.size * 0.3, 0.5, 0.96);
    drawFish(ctx, f, game.t, {});
  }
  ctx.globalAlpha = 1;

  const bend = game.mode === 'fight' ? game.tension * 0.92
    : game.mode === 'charging' ? game.power * 0.4 : 0.06;
  const tip = drawDockAndAngler(ctx, game.phase, game.t, bend, game.aimAngle, game.castPose);

  // line + bobber + bait, by mode
  if (game.mode === 'flying' || game.mode === 'waiting' || game.mode === 'bite') {
    drawLine(ctx, tip, { x: game.bobber.x, y: game.bobber.y - 6 }, 0.08, game.t);
    if (game.mode !== 'flying') {
      drawBobber(ctx, game.bobber.x, VIEW.waterY, game.bobber.dip, game.t);
      // leader down to the bait
      const baitY = VIEW.waterY + game.baitDepth;
      ctx.strokeStyle = 'rgba(240,248,255,0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(game.bobber.x, VIEW.waterY + 8);
      ctx.quadraticCurveTo(game.bobber.x + 7, (VIEW.waterY + baitY) / 2, game.bobber.x, baitY);
      ctx.stroke();
      ctx.fillStyle = game.baitLevel > 0 ? '#b8ff9a' : '#e8d8b0';
      ctx.beginPath(); ctx.arc(game.bobber.x, baitY, 4.6, 0, Math.PI * 2); ctx.fill();
      if (game.baitLevel > 0) {
        const glow = ctx.createRadialGradient(game.bobber.x, baitY, 2, game.bobber.x, baitY, 42);
        glow.addColorStop(0, 'rgba(150,255,140,0.4)');
        glow.addColorStop(1, 'rgba(150,255,140,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(game.bobber.x - 44, baitY - 44, 88, 88);
      }
    } else {
      ctx.fillStyle = '#e2543e';
      ctx.beginPath(); ctx.arc(game.bobber.x, game.bobber.y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4f0e6';
      ctx.beginPath(); ctx.arc(game.bobber.x, game.bobber.y - 3, 5, Math.PI, Math.PI * 2); ctx.fill();
    }
  }
  if (game.mode === 'aim' || game.mode === 'charging') {
    const end = rodTip(bend, game.aimAngle);
    drawLine(ctx, end, { x: end.x + 6, y: end.y + 30 + Math.sin(game.t * 2.2) * 3 }, 0, game.t);
    ctx.fillStyle = '#e2543e';
    ctx.beginPath(); ctx.arc(end.x + 6, end.y + 34 + Math.sin(game.t * 2.2) * 3, 6, 0, Math.PI * 2); ctx.fill();
    if (game.mode === 'charging') drawAimArc(ctx, game);
  }

  // the hooked fish rides on top of everything in the water
  if (game.hooked) {
    const f = game.hooked;
    const mouthX = f.x + f.dir * 34 * f.size;
    const mouthY = f.y - 4;
    drawLine(ctx, tip, { x: mouthX, y: mouthY }, game.tension, game.t);
    drawFish(ctx, f, game.t, { fighting: true, hooked: true });
    if (f.y < VIEW.waterY + 6) { // white water where it breaks the surface
      ctx.strokeStyle = 'rgba(240,252,255,0.8)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(f.x, VIEW.waterY + 3, 62 * f.size, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawParticles(ctx, game.particles);
  drawBiteAlert(ctx, game, game.t);
  drawTopBar(ctx, game);
  if (game.ledgerOpen) drawLedger(ctx, game);
  drawTension(ctx, game);
  drawPowerMeter(ctx, game);
  drawPrompt(ctx, game);
  drawCatchCard(ctx, game, game.t);
  drawShop(ctx, game);
  drawDaySummary(ctx, game);
}

// Dotted preview of where a full-power cast would land.
function drawAimArc(ctx, g) {
  const speed = (430 + g.power * 560) * 1.0;
  let x = 286 + Math.cos(g.aimAngle) * 252;
  let y = 208 + Math.sin(g.aimAngle) * 252;
  let vx = Math.cos(g.aimAngle + 0.32) * speed;
  let vy = Math.sin(g.aimAngle + 0.32) * speed - 120;
  ctx.fillStyle = 'rgba(255,217,138,0.75)';
  for (let i = 0; i < 42; i++) {
    const dt = 0.045;
    vy += 900 * dt; x += vx * dt; y += vy * dt;
    if (y > VIEW.waterY) break;
    if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
  }
}

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!shot) updateGame(game, dt, input.poll());
  else game.t += dt * 0.12; // staged scenes breathe slowly, state stays put
  render();
  if (game.prompt && game.prompt !== announced) {
    announced = game.prompt;
    status.textContent = game.prompt;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
