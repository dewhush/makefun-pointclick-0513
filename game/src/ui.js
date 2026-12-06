// Canvas-only UI layer: dialogue bar, inventory strip, hover label, title and win overlays.
// Reads `state` and draws on the 1280x720 stage; never mutates the world.
import { FIELD, HOTSPOTS, PALETTE, FONT, SERIF } from './config.js';

const spots = new Map(HOTSPOTS.map((spot) => [spot.id, spot]));
const SLOTS = [
  { item: 'oilcan', label: 'Oil Can', x: 1000, y: 626, w: 112, h: 62 },
  { item: 'key', label: 'Brass Key', x: 1124, y: 626, w: 112, h: 62 },
];

function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

// Greedy word wrap; returns the lines that fit inside maxWidth.
function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}
function drawDialogue(ctx, state) {
  panel(ctx, 24, 610, 1232, 94, PALETTE.panel, PALETTE.line);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(24, 610, 4, 94);

  ctx.font = `22px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.ink;
  const lines = wrap(ctx, state.dialogue || '', 850).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, 48, 632 + i * 28));
}
function drawSlot(ctx, slot, held, selected) {
  panel(ctx, slot.x, slot.y, slot.w, slot.h, PALETTE.slot, selected ? PALETTE.goldBright : PALETTE.line);
  if (selected) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(slot.x + 1, slot.y + 1, slot.w - 2, slot.h - 2);
  }

  // Small item glyph: can with a spout, or a key with a bow.
  // Glyphs stay inside x+3..x+28 so the label at x+32 never overlaps them.
  ctx.fillStyle = held ? PALETTE.goldBright : PALETTE.line;
  const cx = slot.x + 12;
  const cy = slot.y + slot.h / 2;
  if (slot.item === 'oilcan') {
    ctx.fillRect(cx - 8, cy - 9, 14, 18);
    ctx.fillRect(cx + 6, cy - 9, 6, 5);
    ctx.fillRect(cx - 2, cy - 14, 4, 6);
  } else {
    ctx.beginPath();
    ctx.arc(cx - 4, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx + 1, cy - 2, 12, 4);
    ctx.fillRect(cx + 9, cy + 2, 3, 5);
    ctx.fillRect(cx + 13, cy + 2, 3, 5);
  }

  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = held ? PALETTE.ink : PALETTE.dim;
  // maxWidth keeps longer labels (e.g. "Brass Key") clear of the dash at x+w-18.
  ctx.fillText(slot.label, slot.x + 32, cy, slot.w - 54);
  if (!held) {
    ctx.fillStyle = PALETTE.line;
    ctx.fillText('—', slot.x + slot.w - 18, cy);
  }
}
function drawInventory(ctx, state) {
  const inventory = state.inventory || {};
  for (const slot of SLOTS) drawSlot(ctx, slot, !!inventory[slot.item], state.selected === slot.item);
}

function drawHover(ctx, state) {
  const spot = state.hover ? spots.get(state.hover) : null;
  if (!spot) return;

  ctx.font = `600 13px ${FONT}`;
  const pointerText = String(spot.pointer).toUpperCase();
  ctx.font = `17px ${SERIF}`;
  const nameWidth = ctx.measureText(spot.name).width;
  ctx.font = `600 13px ${FONT}`;
  const pointerWidth = ctx.measureText(pointerText).width;
  const w = pointerWidth + nameWidth + 28;
  const h = 30;
  const x = Math.max(8, Math.min(FIELD.width - w - 8, spot.mx - w / 2));
  const y = Math.max(8, spot.my - 42);

  panel(ctx, x, y, w, h, 'rgba(7,11,16,0.92)', PALETTE.gold);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText(pointerText, x + 10, y + h / 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `17px ${SERIF}`;
  ctx.fillText(spot.name, x + 10 + pointerWidth + 8, y + h / 2 + 1);
}

function overlay(ctx, alpha) {
  ctx.fillStyle = `rgba(7,11,16,${alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawTitle(ctx) {
  overlay(ctx, 0.86);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(FIELD.width / 2 - 120, 300, 240, 2);

  ctx.font = `64px ${SERIF}`;
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fillText('Lamp & Tide', FIELD.width / 2, 250);

  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Click to begin', FIELD.width / 2, 360);
}

function drawWin(ctx) {
  overlay(ctx, 0.8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `34px ${SERIF}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The light is lit. The ships pass safe.', FIELD.width / 2, 310);

  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(FIELD.width / 2 - 90, 348, 180, 2);

  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fillText('Click to play again', FIELD.width / 2, 392);
}

/** Draw every UI layer over the stage. */
export function drawUI(ctx, state, t) {
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawHover(ctx, state);
  if (!state.started) drawTitle(ctx);
  else if (state.won) drawWin(ctx);
}
