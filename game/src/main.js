// Boot the lighthouse game: scale the fixed 1280x720 stage into the window with letterbox bars,
// translate pointer input into stage coordinates, and run the one update/render loop.
import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { drawScene } from './scene.js';
import { drawUI } from './ui.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
const shot = params.get('shot');

// Mirrors the slot rectangles in ui.js (SLOTS is module-local there).
const SLOTS = [
  { item: 'oilcan', x: 1000, y: 626, w: 112, h: 62 },
  { item: 'key', x: 1124, y: 626, w: 112, h: 62 },
];

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const world = createWorld(seed);
const state = world.state;

const view = { scale: 1, ox: 0, oy: 0, dpr: 1 };
const MAX_FRAME = 0.1;
let lastDialogue = null;

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  view.scale = Math.min(w / FIELD.width, h / FIELD.height);
  view.ox = (w - FIELD.width * view.scale) / 2;
  view.oy = (h - FIELD.height * view.scale) / 2;
  view.dpr = dpr;
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - view.ox) / view.scale,
    y: (event.clientY - rect.top - view.oy) / view.scale,
  };
}

function slotAt(x, y) {
  return SLOTS.find((slot) => x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) ?? null;
}

function syncStatus() {
  if (state.dialogue !== lastDialogue) {
    lastDialogue = state.dialogue;
    status.textContent = state.dialogue ?? '';
  }
}

function paint(time) {
  const { scale: s, ox, oy, dpr } = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070b10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  drawScene(ctx, state, time);
  drawUI(ctx, state, time);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  syncStatus();
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toStage(event);
  state.hover = world.hotspotAt(x, y);
});

canvas.addEventListener('click', (event) => {
  const { x, y } = toStage(event);
  if (!state.started) {
    world.begin();
    return;
  }
  if (state.won) {
    world.restart();
    return;
  }
  const slot = slotAt(x, y);
  if (slot !== null) {
    world.selectItem(slot.item);
    return;
  }
  world.clickAt(x, y);
});

const held = { left: false, right: false };
function axis() {
  return (held.right ? 1 : 0) - (held.left ? 1 : 0);
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.preventDefault();
  if (event.key === 'ArrowLeft') held.left = true;
  else if (event.key === 'ArrowRight') held.right = true;
  else if (event.key === 'e' || event.key === 'E') {
    const id = world.nearestHotspot();
    if (id !== null) world.approach(id);
  } else if (event.key === '1') world.selectItem('oilcan');
  else if (event.key === '2') world.selectItem('key');
  else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (state.won) world.restart();
    else if (!state.started) world.begin();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft') held.left = false;
  else if (event.key === 'ArrowRight') held.right = false;
});

function stageShot(name) {
  if (name === 'play') {
    world.begin();
    state.inventory.oilcan = true;
    state.inventory.key = true;
    Object.assign(state.flags, {
      oilcanTaken: true, lampFilled: true, lampLit: false,
      keyRevealed: true, keyTaken: true, doorOpen: false,
    });
    state.keeper.x = 700;
    state.keeper.targetX = null;
    state.keeper.walking = false;
    state.hover = 'lamp';
    state.selected = null;
    state.dialogue = 'The wick is primed, but the sealed room smothers it. The stair door must open first.';
    return;
  }
  if (name === 'end') {
    world.begin();
    Object.assign(state.flags, {
      oilcanTaken: true, lampFilled: true, lampLit: true,
      keyRevealed: true, keyTaken: true, doorOpen: true,
    });
    state.won = true;
    state.selected = null;
    state.dialogue = 'Air reaches the wick. The lens blooms gold, and the beam sweeps out over the tide.';
  }
}

resize();
window.addEventListener('resize', resize);

if (shot) {
  stageShot(shot);
  resize();
  paint(0);
  paint(1 / 60);
  window.__shotReady = true;
} else {
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
    last = now;
    world.update(dt, axis());
    paint(now / 1000);
  };
  let last = performance.now();
  requestAnimationFrame(frame);
}
