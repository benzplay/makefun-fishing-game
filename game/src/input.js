// Keyboard + mouse, translated into the game's small vocabulary of intents.
import { VIEW } from './config.js';
import { wakeAudio } from './audio.js';

export function createInput(canvas, hooks) {
  const input = { aimAngle: -0.62, holding: false, recall: false, depthDelta: 0 };
  const keys = new Set();
  let mouseDown = false, spaceDown = false;

  const toView = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * VIEW.w,
      y: ((e.clientY - r.top) / r.height) * VIEW.h,
    };
  };

  canvas.addEventListener('pointermove', (e) => {
    const p = toView(e);
    input.aimAngle = Math.atan2(p.y - 208, Math.max(60, p.x - 286));
  });
  canvas.addEventListener('pointerdown', (e) => {
    wakeAudio();
    mouseDown = true;
    hooks.press();
  });
  window.addEventListener('pointerup', () => {
    if (mouseDown) hooks.release();
    mouseDown = false;
  });

  window.addEventListener('keydown', (e) => {
    wakeAudio();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); spaceDown = true; hooks.press(); }
    if (e.code === 'KeyB' || e.code === 'Tab') { e.preventDefault(); hooks.toggleShop(); }
    if (e.code === 'Escape') hooks.closeShop();
    if (e.code === 'KeyL') hooks.toggleLedger();
    if (e.code === 'Digit1') hooks.spot('dock');
    if (e.code === 'Digit2') hooks.spot('reeds');
    if (e.code === 'Digit3') hooks.spot('rocks');
    if (e.code === 'KeyS') hooks.sell();
    if (e.code === 'KeyR') hooks.buyRod();
    if (e.code === 'KeyT') hooks.buyBait();
    if (e.code === 'KeyM') hooks.toggleMute();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'Space') { spaceDown = false; hooks.release(); }
  });

  input.poll = () => {
    input.holding = mouseDown || spaceDown;
    input.recall = keys.has('KeyQ');
    input.depthDelta = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
    if (keys.has('ArrowLeft')) input.aimAngle -= 0.012;
    if (keys.has('ArrowRight')) input.aimAngle += 0.012;
    return input;
  };
  return input;
}
