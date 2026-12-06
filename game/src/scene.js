// Draws the 1280x720 lighthouse room. Pure canvas 2D: reads `state`, never mutates it.
import { FIELD, HOTSPOTS, PALETTE as P, STARS } from './config.js';

const { width: W, height: H, floorY: FY } = FIELD;
const r = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const l = (c, x1, y1, x2, y2, f, w = 2) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const p = (c, f, q) => { c.fillStyle = f; c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath(); c.fill(); };

function drawRoom(c) {
  const g = c.createLinearGradient(0, 0, 0, FY);
  g.addColorStop(0, P.coatDark); g.addColorStop(0.55, P.panel); g.addColorStop(1, P.coatDark);
  c.fillStyle = g; c.fillRect(0, 0, W, FY);
  c.globalAlpha = 0.16;
  for (let y = 60; y < FY; y += 72) l(c, 0, y, W, y, P.line, 1);
  for (let x = 90; x < W; x += 210) l(c, x, 0, x, FY, P.line, 1);
  c.globalAlpha = 1;
  r(c, 0, FY, W, H - FY, P.coatDark);
  c.globalAlpha = 0.35;
  for (let y = FY + 14; y < H; y += 18) l(c, 0, y, W, y, P.line, 1);
  for (let x = 40; x < W; x += 160) l(c, x, FY, x, H, P.line, 1);
  c.globalAlpha = 1; l(c, 0, FY, W, FY, P.line, 4);
}

function drawWindow(c, t) {
  const x = 120, y = 84, w = 310, h = 350, ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 24, hz = iy + ih * 0.58;
  r(c, x - 12, y - 12, w + 24, h + 24, P.line); r(c, x, y, w, h, P.backdrop);
  STARS.forEach((s, i) => {
    c.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9));
    const px = ix + s[0] * iw, py = iy + s[1] * ih * 0.5;
    r(c, px, py, 2, 2, P.goldBright);
    if (i % 4 === 0) r(c, px - 1, py - 1, 4, 4, P.goldBright);
  });
  c.globalAlpha = 1; r(c, ix, hz, iw, iy + ih - hz, P.sea); l(c, ix, hz, ix + iw, hz, P.dim, 2);
  c.strokeStyle = P.gold; c.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const wy = hz + 20 + row * 26;
    c.globalAlpha = 0.22 + row * 0.04; c.beginPath();
    for (let px = ix; px <= ix + iw; px += 9) {
      const py = wy + Math.sin(px * 0.055 + t * 1.3 + row) * 3;
      px === ix ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.stroke();
  }
  c.globalAlpha = 1; r(c, x + w / 2 - 5, y, 10, h, P.line); r(c, x, y + h * 0.34, w, 7, P.line);
  c.strokeStyle = P.gold; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, w - 4, h - 4); c.lineWidth = 1;
}

function drawLamp(c, t, f) {
  const x = 850, lit = f.lampLit, filled = f.lampFilled;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, 360, 4, x, 360, lit ? 240 : filled ? 110 : 42);
  g.addColorStop(0, P.goldBright); g.addColorStop(0.4, P.gold); g.addColorStop(1, P.backdrop);
  c.globalAlpha = lit ? 0.55 : filled ? 0.3 : 0.12; c.fillStyle = g; c.fillRect(x - 240, 120, 480, 480);
  if (lit) {
    c.globalAlpha = 0.13 + 0.02 * Math.sin(t * 2.2);
    c.translate(x, 354); c.rotate(-0.2 + Math.sin(t * 0.55) * 0.06);
    p(c, P.goldBright, [0, -16, -780, -170, -780, 170]);
  }
  c.restore();
  r(c, x - 34, 430, 68, 14, P.gold); r(c, x - 10, 442, 20, 118, P.gold); p(c, P.gold, [x - 62, 596, x - 30, 552, x + 30, 552, x + 62, 596]); r(c, x - 76, 596, 152, 10, P.line);
  r(c, x - 42, 302, 84, 134, P.gold); r(c, x - 34, 310, 68, 118, P.slot);
  if (lit) {
    const fl = c.createRadialGradient(x, 380, 2, x, 380, 34);
    fl.addColorStop(0, P.goldBright); fl.addColorStop(1, P.backdrop);
    c.fillStyle = fl; c.beginPath(); c.ellipse(x, 380, 23, 38, 0, 0, 6.2832); c.fill();
  }
  l(c, x - 34, 368, x + 34, 368, P.line, 2); r(c, x - 46, 294, 92, 10, P.gold); r(c, x - 28, 286, 56, 10, P.gold);
}

function drawDoor(c, open) {
  const x = 1052, y = 178, w = 168, h = 422;
  r(c, x - 14, y - 14, w + 28, h + 28, P.line); r(c, x, y, w, h, P.backdrop);
  if (!open) {
    r(c, x + 8, y + 8, w - 16, h - 16, P.coatDark);
    for (let px = x + 30; px < x + w - 14; px += 26) l(c, px, y + 10, px, y + h - 10, P.line, 1);
    c.globalAlpha = 0.5; l(c, x + 16, y + 16, x + w - 16, y + 16, P.gold, 2); l(c, x + 16, y + h - 16, x + w - 16, y + h - 16, P.gold, 2); c.globalAlpha = 1;
    c.fillStyle = P.gold; c.beginPath(); c.arc(x + w - 34, y + 218, 7, 0, 6.2832); c.fill();
  } else {
    for (let sy = y + 34; sy < y + h - 20; sy += 40) { c.globalAlpha = 0.3; r(c, x + 18, sy, w - 36, 6, P.dim); }
    c.globalAlpha = 0.55; l(c, x + w - 10, y + 6, x + w - 10, y + h - 6, P.gold, 4); r(c, x + w - 30, y + 8, 22, h - 16, P.coat); c.globalAlpha = 1;
  }
  c.strokeStyle = P.gold; c.lineWidth = 4; c.strokeRect(x - 8, y - 8, w + 16, h + 16); c.lineWidth = 1;
}

function drawLogbook(c) {
  const tx = 186, tw = 168, top = 476, bx = 218, by = 440;
  r(c, tx + 8, top, 10, FY - top, P.coatDark); r(c, tx + tw - 18, top, 10, FY - top, P.coatDark); r(c, tx, top, tw, 14, P.coat); l(c, tx, top, tx + tw, top, P.gold, 2);
  r(c, bx - 4, by - 4, 108, 40, P.coatDark); r(c, bx, by, 48, 30, P.ink); r(c, bx + 52, by, 48, 30, P.ink); l(c, bx + 50, by, bx + 50, by + 30, P.line, 2);
  c.globalAlpha = 0.45;
  for (let i = 0; i < 4; i++) { l(c, bx + 6, by + 7 + i * 6, bx + 42, by + 7 + i * 6, P.line, 1); l(c, bx + 58, by + 7 + i * 6, bx + 94, by + 7 + i * 6, P.line, 1); }
  c.globalAlpha = 1;
}

function drawOilCan(c) {
  const x = 339;
  r(c, x - 20, 528, 40, 68, P.slot); r(c, x - 20, 548, 40, 8, P.gold); r(c, x - 24, 590, 48, 6, P.line);
  p(c, P.gold, [x - 16, 528, x - 34, 500, x - 27, 496, x - 8, 526]);
  c.strokeStyle = P.gold; c.lineWidth = 4; c.beginPath(); c.arc(x + 8, 518, 14, Math.PI, Math.PI * 1.9); c.stroke(); c.lineWidth = 1;
}

function drawKey(c, t) {
  c.save(); c.translate(978, 484); c.rotate(-0.38);
  c.globalAlpha = 0.75 + 0.25 * Math.sin(t * 3.2);
  c.strokeStyle = P.goldBright; c.fillStyle = P.goldBright; c.lineWidth = 5;
  c.beginPath(); c.arc(-16, 0, 10, 0, 6.2832); c.stroke();
  c.fillRect(-8, -3, 38, 6); c.fillRect(22, 3, 7, 10); c.fillRect(12, 3, 6, 8);
  c.restore();
}

function active(id, f) {
  if (id === 'oilcan') return !f.oilcanTaken;
  if (id === 'key') return f.keyRevealed && !f.keyTaken;
  return true;
}

function drawGlints(c, t, s) {
  HOTSPOTS.forEach((spot, i) => {
    if (!active(spot.id, s.flags)) return;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.1);
    c.save(); c.translate(spot.mx, spot.my);
    c.globalAlpha = 0.25 + 0.55 * pulse; c.fillStyle = P.goldBright;
    c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.closePath(); c.fill();
    c.globalAlpha = 0.35 * pulse; c.strokeStyle = P.gold; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 11 + pulse * 4, 0, 6.2832); c.stroke();
    c.restore();
  });
}

function drawKeeper(c, s) {
  const k = s.keeper, sw = k.walking ? Math.sin(k.anim * 8) * 0.34 : 0;
  c.save(); c.translate(k.x, FY); c.scale(k.face < 0 ? -1 : 1, 1);
  c.globalAlpha = 0.4; c.fillStyle = P.backdrop; c.beginPath(); c.ellipse(0, 0, 30, 7, 0, 0, 6.2832); c.fill(); c.globalAlpha = 1;
  const leg = (dx, a) => {
    c.save(); c.translate(dx, -48); c.rotate(a);
    r(c, -6, 0, 12, 40, P.coatDark); r(c, -6, 38, 17, 10, P.boot); c.restore();
  };
  leg(-8, sw); leg(8, -sw);
  p(c, P.coat, [-25, -132, 25, -132, 31, -40, -31, -40]); r(c, -3, -128, 6, 84, P.coatDark);
  r(c, 19, -126, 13, 58, P.coat); c.fillStyle = P.skin; c.beginPath(); c.arc(19, -66, 7, 0, 6.2832); c.fill();
  c.fillStyle = P.skin; c.beginPath(); c.arc(0, -150, 15, 0, 6.2832); c.fill();
  c.fillStyle = P.boot; c.fillRect(8, -154, 4, 3);
  c.fillStyle = P.coatDark; c.fillRect(-23, -165, 46, 6); c.beginPath(); c.arc(0, -165, 15, Math.PI, 0); c.fill();
  c.restore();
}

export function drawScene(ctx, state, t) {
  if (!ctx || !state) return;
  ctx.save(); ctx.globalAlpha = 1;
  drawRoom(ctx);
  drawWindow(ctx, t);
  drawDoor(ctx, state.flags.doorOpen);
  drawLamp(ctx, t, state.flags);
  drawLogbook(ctx);
  if (!state.flags.oilcanTaken) drawOilCan(ctx);
  if (state.flags.keyRevealed && !state.flags.keyTaken) drawKey(ctx, t);
  drawKeeper(ctx, state);
  drawGlints(ctx, t, state);
  ctx.restore();
}
