// One fixed 1280x720 stage, scaled to the window. Hotspots are stage rectangles; standX is where
// the keeper stops before using one, and mx/my is the little glint that marks it as clickable.
export const FIELD = { width: 1280, height: 720, floorY: 604 };
export const STEP = 1 / 60;
export const WALK_SPEED = 300;

export const HOTSPOTS = [
  { id: 'window', name: 'Tide Window', pointer: 'Look', x: 120, y: 84, w: 310, h: 350, standX: 475, mx: 275, my: 462 },
  { id: 'lamp', name: 'The Lamp', pointer: 'Use', x: 752, y: 184, w: 196, h: 412, standX: 720, mx: 850, my: 168 },
  { id: 'door', name: 'The Door', pointer: 'Open', x: 1052, y: 178, w: 168, h: 422, standX: 1008, mx: 1136, my: 158 },
  { id: 'oilcan', name: 'Oil Can', pointer: 'Take', x: 298, y: 496, w: 82, h: 100, standX: 382, mx: 339, my: 480 },
  { id: 'journal', name: 'Logbook', pointer: 'Read', x: 204, y: 414, w: 132, h: 62, standX: 300, mx: 270, my: 398 },
  { id: 'key', name: 'Brass Key', pointer: 'Take', x: 940, y: 456, w: 76, h: 62, standX: 940, mx: 978, my: 438 },
];

export const PALETTE = {
  backdrop: '#070b10',
  ink: '#e9e1cf',
  dim: '#a89e8b',
  gold: '#d9ab5e',
  goldBright: '#ffd98a',
  panel: '#10161d',
  slot: '#1a222c',
  line: '#3b4654',
  sea: '#123044',
  coat: '#223546',
  coatDark: '#16232f',
  skin: '#d6a277',
  boot: '#1a1712',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

// Deterministic star positions for the window (fractions of its inner rect).
export const STARS = [
  [0.13, 0.16], [0.31, 0.09], [0.52, 0.2], [0.68, 0.11], [0.83, 0.24],
  [0.22, 0.3], [0.44, 0.33], [0.61, 0.29], [0.76, 0.36], [0.9, 0.18],
  [0.08, 0.37], [0.38, 0.42], [0.57, 0.45], [0.72, 0.5], [0.27, 0.52],
];
