// The ledger is the game's memory: every catch counted, priced and listed,
// with the shop one key away. Panels stay translucent so the water shows.
import { VIEW, RODS, BAITS, SPOTS } from './config.js';
import { clamp, TAU } from './rng.js';
import { drawFish } from './render-fish.js';

const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

export function panel(ctx, x, y, w, h, r = 14, alpha = 0.78) {
  ctx.fillStyle = `rgba(10,24,38,${alpha})`;
  ctx.strokeStyle = 'rgba(255,217,138,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
}

export function drawTopBar(ctx, g) {
  panel(ctx, 14, 12, 806, 54, 14, 0.72);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `700 21px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('EMBERWATER LEDGER', 30, 32);
  ctx.fillStyle = 'rgba(235,244,250,0.85)';
  ctx.font = `600 14.5px ${FONT}`;
  ctx.fillText(`Day ${g.day} · ${g.phase.name} · ${SPOTS.find((s) => s.id === g.spot).name}`, 30, 55);

  const stats = [
    ['CAUGHT', String(g.caughtToday), '#8fe3b0'],
    ['CREEL VALUE', `${g.creelValue}c`, '#ffd98a'],
    ['COINS', `${g.coins}c`, '#ffe9a8'],
    ['BEST', g.bestKg ? `${g.bestKg.toFixed(1)} kg` : '—', '#a8d4ec'],
  ];
  let x = 330;
  for (const [label, value, color] of stats) {
    ctx.fillStyle = 'rgba(200,220,235,0.75)';
    ctx.font = `700 10.5px ${FONT}`;
    ctx.fillText(label, x, 27);
    ctx.fillStyle = color;
    ctx.font = `800 20px ${FONT}`;
    ctx.fillText(value, x, 49);
    x += label === 'CREEL VALUE' ? 128 : 104;
  }
  // day progress arc
  const cx = 782, cy = 39;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#ffb37a';
  ctx.beginPath(); ctx.arc(cx, cy, 15, -Math.PI / 2, -Math.PI / 2 + g.dayT * TAU); ctx.stroke();
}

export function drawLedger(ctx, g) {
  const x = 952, y = 12, w = 314;
  const rows = g.ledger.slice(-6);
  const h = 96 + Math.max(1, rows.length) * 34 + 44;
  panel(ctx, x, y, w, h, 14, 0.8);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillText("TODAY'S LEDGER", x + 16, y + 24);
  ctx.fillStyle = 'rgba(220,235,245,0.8)';
  ctx.font = `600 12px ${FONT}`;
  ctx.fillText('every fish counted & priced', x + 16, y + 44);
  ctx.strokeStyle = 'rgba(255,217,138,0.3)';
  ctx.beginPath(); ctx.moveTo(x + 14, y + 58); ctx.lineTo(x + w - 14, y + 58); ctx.stroke();

  if (!rows.length) {
    ctx.fillStyle = 'rgba(220,235,245,0.75)';
    ctx.font = `italic 600 14px ${FONT}`;
    ctx.fillText('No catches yet — the water is waiting.', x + 16, y + 84);
  }
  rows.forEach((e, i) => {
    const ry = y + 80 + i * 34;
    // mini fish swatch in species colours
    const mini = { sp: e.sp, size: 0.34, x: x + 34, y: ry, dir: 1, phase: 1.2, vy: 0, flash: 0, seed: e.seed };
    drawFish(ctx, mini, 0, {});
    ctx.fillStyle = '#eef6fb';
    ctx.font = `700 14.5px ${FONT}`;
    ctx.fillText(e.sp.name, x + 66, ry - 1);
    ctx.fillStyle = 'rgba(200,220,235,0.85)';
    ctx.font = `600 12.5px ${FONT}`;
    ctx.fillText(`${e.kg.toFixed(2)} kg · ${e.cm} cm`, x + 66, ry + 13);
    ctx.textAlign = 'right';
    ctx.fillStyle = e.sp.rare >= 3 ? '#ffd23e' : '#8fe3b0';
    ctx.font = `800 16px ${FONT}`;
    ctx.fillText(`+${e.price}c`, x + w - 16, ry + 4);
    ctx.textAlign = 'left';
  });

  const ty = y + h - 30;
  ctx.strokeStyle = 'rgba(255,217,138,0.3)';
  ctx.beginPath(); ctx.moveTo(x + 14, ty - 16); ctx.lineTo(x + w - 14, ty - 16); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText(`Day's worth so far`, x + 16, ty + 2);
  ctx.textAlign = 'right';
  ctx.font = `900 22px ${FONT}`;
  ctx.fillText(`${g.dayWorth}c`, x + w - 16, ty + 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(200,220,235,0.75)';
  ctx.font = `600 11.5px ${FONT}`;
  ctx.fillText('[B] shop & sell   [L] hide ledger', x + 16, y + h + 16);
}

export function drawTension(ctx, g) {
  if (g.mode !== 'fight') return;
  const x = 390, y = 636, w = 500, h = 26;
  panel(ctx, x - 16, y - 34, w + 32, 86, 14, 0.78);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 14px ${FONT}`;
  ctx.fillText(`LINE TENSION — ${g.hooked.sp.name}`, x, y - 18);
  ctx.textAlign = 'right';
  ctx.fillStyle = g.tension > 0.82 ? '#ff7a5c' : 'rgba(220,235,245,0.9)';
  ctx.font = `800 14px ${FONT}`;
  ctx.fillText(g.hooked.surging ? 'IT SURGES — ease off!' : g.reeling ? 'reeling…' : 'hold SPACE / mouse to reel', x + w, y - 18);
  ctx.textAlign = 'left';
  // bar with green / amber / red zones
  const zones = [[0, 0.55, '#3fae6a'], [0.55, 0.82, '#e8a83e'], [0.82, 1, '#e2543e']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c + '55';
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
  }
  const fill = clamp(g.tension, 0, 1);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57d98a'); grad.addColorStop(0.6, '#ffc44d'); grad.addColorStop(1, '#ff5a4a');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, fill * w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.stroke();
  // fish stamina + distance
  ctx.fillStyle = 'rgba(220,235,245,0.9)';
  ctx.font = `700 12.5px ${FONT}`;
  ctx.fillText(`fish stamina ${Math.round(g.hooked.stamina * 100)}%`, x, y + h + 16);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.max(0, (g.hooked.x - 372) / 38).toFixed(1)} m from the dock`, x + w, y + h + 16);
  ctx.textAlign = 'left';
}

export function drawPrompt(ctx, g) {
  if (g.mode === 'fight' || g.shopOpen) return;
  const text = g.prompt;
  if (!text) return;
  ctx.font = `700 17px ${FONT}`;
  const w = ctx.measureText(text).width + 44;
  const x = (VIEW.w - w) / 2, y = 656;
  panel(ctx, x, y, w, 42, 21, 0.74);
  ctx.fillStyle = g.promptHot ? '#ffd23e' : '#eef6fb';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.w / 2, y + 22);
  ctx.textAlign = 'left';
}

export function drawPowerMeter(ctx, g) {
  if (g.mode !== 'charging') return;
  const x = 470, y = 596, w = 340, h = 20;
  panel(ctx, x - 14, y - 30, w + 28, 66, 12, 0.76);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 13px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('CAST POWER — release to throw', x, y - 14);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57d98a'); grad.addColorStop(0.7, '#ffc44d'); grad.addColorStop(1, '#ff5a4a');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, clamp(g.power, 0, 1) * w, h, 6); ctx.fill();
}

export function drawCatchCard(ctx, g, t) {
  if (!g.catchCard) return;
  const e = g.catchCard;
  const age = t - e.at;
  const pop = age < 0.28 ? 0.7 + (age / 0.28) * 0.3 : 1;
  const w = 430, h = 196, x = (VIEW.w - w) / 2, y = 118;
  ctx.save();
  ctx.translate(VIEW.w / 2, y + h / 2);
  ctx.scale(pop, pop);
  ctx.translate(-VIEW.w / 2, -(y + h / 2));
  panel(ctx, x, y, w, h, 18, 0.88);
  ctx.strokeStyle = e.sp.rare >= 3 ? '#ffd23e' : 'rgba(255,217,138,0.5)';
  ctx.lineWidth = e.sp.rare >= 3 ? 3 : 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = e.sp.rare >= 3 ? '#ffd23e' : '#8fe3b0';
  ctx.font = `900 15px ${FONT}`;
  ctx.fillText(e.sp.rare >= 4 ? '★ LEGENDARY CATCH ★' : e.sp.rare >= 2 ? '★ RARE CATCH ★' : 'CATCH COUNTED', VIEW.w / 2, y + 28);
  const portrait = { sp: e.sp, size: 1.05, x: VIEW.w / 2, y: y + 86, dir: 1, phase: t * 6, vy: 0, flash: 0, seed: e.seed };
  drawFish(ctx, portrait, t, { fighting: true });
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 27px ${FONT}`;
  ctx.fillText(e.sp.name, VIEW.w / 2, y + 140);
  ctx.fillStyle = 'rgba(220,235,245,0.95)';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText(`${e.kg.toFixed(2)} kg · ${e.cm} cm · worth ${e.price}c — in the creel`, VIEW.w / 2, y + 168);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawShop(ctx, g) {
  if (!g.shopOpen) return;
  ctx.fillStyle = 'rgba(6,14,24,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 640, h = 472, x = (VIEW.w - w) / 2, y = 104;
  panel(ctx, x, y, w, h, 20, 0.94);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `900 26px ${FONT}`;
  ctx.fillText('DOCKSIDE SHOP', x + 30, y + 40);
  ctx.fillStyle = 'rgba(220,235,245,0.9)';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`Coins ${g.coins}c · creel holds ${g.creel.length} fish worth ${g.creelValue}c`, x + 30, y + 70);

  const rows = [
    { key: 'S', label: `Sell the whole creel (${g.creel.length} fish)`, price: `+${g.creelValue}c`, ok: g.creel.length > 0, note: 'the day, turned into coin' },
    { key: 'R', label: g.rodLevel + 1 < RODS.length ? `Rod: ${RODS[g.rodLevel + 1].name}` : 'Rod: best you can buy', price: g.rodLevel + 1 < RODS.length ? `${RODS[g.rodLevel + 1].price}c` : 'MAX', ok: g.rodLevel + 1 < RODS.length && g.coins >= RODS[g.rodLevel + 1].price, note: `now ${RODS[g.rodLevel].name} · longer casts, stronger line` },
    { key: 'T', label: g.baitLevel + 1 < BAITS.length ? `Bait: ${BAITS[g.baitLevel + 1].name}` : 'Bait: finest there is', price: g.baitLevel + 1 < BAITS.length ? `${BAITS[g.baitLevel + 1].price}c` : 'MAX', ok: g.baitLevel + 1 < BAITS.length && g.coins >= BAITS[g.baitLevel + 1].price, note: `now ${BAITS[g.baitLevel].name} · rarer fish, faster bites` },
  ];
  rows.forEach((r, i) => {
    const ry = y + 112 + i * 78;
    ctx.fillStyle = r.ok ? 'rgba(87,217,138,0.13)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x + 24, ry, w - 48, 64, 12); ctx.fill();
    ctx.strokeStyle = r.ok ? 'rgba(87,217,138,0.45)' : 'rgba(255,255,255,0.14)';
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = `900 19px ${FONT}`;
    ctx.fillText(`[${r.key}]`, x + 42, ry + 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 18px ${FONT}`;
    ctx.fillText(r.label, x + 96, ry + 24);
    ctx.fillStyle = 'rgba(200,220,235,0.85)';
    ctx.font = `600 13.5px ${FONT}`;
    ctx.fillText(r.note, x + 96, ry + 46);
    ctx.textAlign = 'right';
    ctx.fillStyle = r.ok ? '#8fe3b0' : '#ff9a7a';
    ctx.font = `900 19px ${FONT}`;
    ctx.fillText(r.price, x + w - 42, ry + 32);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = 'rgba(220,235,245,0.85)';
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText('[1] Old Dock   [2] Reed Beds   [3] Deep Rocks      [B / Esc] back to the water', x + 30, y + h - 30);
}

export function drawDaySummary(ctx, g) {
  if (!g.daySummary) return;
  ctx.fillStyle = 'rgba(6,14,24,0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 560, h = 380, x = (VIEW.w - w) / 2, y = 150;
  panel(ctx, x, y, w, h, 20, 0.95);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `900 30px ${FONT}`;
  ctx.fillText(`DAY ${g.day} — THE LEDGER CLOSES`, VIEW.w / 2, y + 48);
  ctx.fillStyle = '#eef6fb';
  ctx.font = `700 19px ${FONT}`;
  const s = g.daySummary;
  const lines = [
    `Fish caught and counted: ${s.caught}`,
    `Heaviest: ${s.best ? `${s.best.sp.name} · ${s.best.kg.toFixed(2)} kg` : '—'}`,
    `Sold at the dock: ${s.sold}c`,
    `Still in the creel: ${s.creelValue}c`,
    `Coins in pocket: ${g.coins}c`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, y + 112 + i * 38));
  ctx.fillStyle = '#8fe3b0';
  ctx.font = `900 24px ${FONT}`;
  ctx.fillText(`The day was worth ${s.worth}c`, VIEW.w / 2, y + 112 + lines.length * 38 + 14);
  ctx.fillStyle = 'rgba(220,235,245,0.9)';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText('Press SPACE for dawn on the next day', VIEW.w / 2, y + h - 34);
  ctx.textAlign = 'left';
}

export function drawBiteAlert(ctx, g, t) {
  if (g.mode !== 'bite') return;
  const pulse = 1 + Math.sin(t * 18) * 0.08;
  ctx.save();
  ctx.translate(g.bobber.x, VIEW.waterY - 64);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd23e';
  ctx.strokeStyle = 'rgba(90,50,0,0.8)';
  ctx.lineWidth = 5;
  ctx.font = `900 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('BITE! HOOK IT!', 0, 0);
  ctx.fillText('BITE! HOOK IT!', 0, 0);
  ctx.restore();
  ctx.textAlign = 'left';
}
