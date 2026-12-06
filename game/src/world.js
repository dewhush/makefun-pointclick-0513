// The lighthouse puzzle, with no drawing and no browser in it. The keeper walks to a clicked
// point (or to a hotspot's standX), then an interaction sets flags, moves items into the pocket,
// and returns the dialogue line it produced. Rendering reads `state`; the loop calls update(dt,
// axis), clickAt, approach, interact, and the screen transitions.
import { FIELD, HOTSPOTS, WALK_SPEED } from './config.js';

const OPENING = 'The lamp is dry, the stair door is locked, and the tide is already at the rocks.';
const spots = new Map(HOTSPOTS.map((spot) => [spot.id, spot]));
const freshFlags = () => ({ oilcanTaken: false, lampFilled: false, lampLit: false, keyRevealed: false, keyTaken: false, doorOpen: false });
const freshKeeper = () => ({ x: 560, targetX: null, face: 1, walking: false, anim: 0 });
const initial = () => ({
  started: false, won: false, clock: 0, keeper: freshKeeper(),
  inventory: { oilcan: false, key: false }, selected: null, flags: freshFlags(),
  dialogue: OPENING, hover: null, highlight: null, marker: { x: 0, age: 2 }, pending: null,
});

export function createWorld(seed = 1) {
  void seed; // the scene is staged, not randomly generated; the shot API stays uniform
  const state = initial();

  /** Whether the hotspot takes clicks in the current state. */
  function hotspotActive(id) {
    if (id === 'oilcan') return !state.flags.oilcanTaken;
    if (id === 'key') return state.flags.keyRevealed && !state.flags.keyTaken;
    return true;
  }

  function say(lines) {
    state.dialogue = lines.join(' ');
    return lines;
  }

  /** Use a hotspot, optionally with an inventory item ('oilcan' or 'key'). Returns dialogue lines. */
  function interact(id, item = state.selected) {
    const f = state.flags;
    const inv = state.inventory;
    switch (id) {
      case 'oilcan':
        if (f.oilcanTaken) return say(['The can is empty now. Its last drop is already in the lamp.']);
        f.oilcanTaken = true; inv.oilcan = true; state.selected = 'oilcan';
        return say(['The oil can is still half full. Enough to wake the lamp.']);
      case 'window':
        return say([f.lampLit
          ? 'The beam cuts across the water. Out there, a boat has found the channel.'
          : 'The tide is at the rocks. Far out, a boat feels for the channel.']);
      case 'journal':
        return say(['Logbook, last entry: “Oil low. Lamp cold. Key left on the lamp ledge. Stair door jams in the damp.”']);
      case 'lamp': {
        const withOil = item === 'oilcan' || (!item && inv.oilcan);
        if (!f.lampFilled) {
          if (!withOil || !inv.oilcan) return say(['The lamp is dry as bone. It needs oil.']);
          f.lampFilled = true; f.keyRevealed = true; state.selected = null;
          return say(['The wick drinks the oil and rises. A brass key glints on the lamp ledge.']);
        }
        if (!f.doorOpen) return say(['The wick is primed, but the sealed room smothers it. The stair door must open first.']);
        if (f.lampLit) return say(['The lamp burns steady. The tide is held back.']);
        f.lampLit = true; state.won = true; state.selected = null;
        return say(['Air reaches the wick. The lens blooms gold, and the beam sweeps out over the tide.']);
      }
      case 'key':
        if (!f.keyRevealed) return say(['Nothing on the ledge but salt and dust.']);
        if (f.keyTaken) return say(['The brass key is in your pocket.']);
        f.keyTaken = true; inv.key = true; state.selected = 'key';
        return say(['A brass key, warm from the lamp. It must fit the stair door.']);
      case 'door': {
        const withKey = item === 'key' || (!item && inv.key);
        if (f.doorOpen) return say(['The stair door stands open. The lamp waits above the stairs.']);
        if (!withKey || !inv.key) return say(['Locked tight. A brass keyhole waits beneath the latch.']);
        f.doorOpen = true; state.selected = null;
        return say(['The brass key turns. The door swings open, and damp air rushes up the stair.']);
      }
      default:
        return say(['Nothing happens.']);
    }
  }

  function walkTo(x) {
    if (!state.started || state.won) return;
    state.keeper.targetX = Math.max(70, Math.min(FIELD.width - 70, x));
    state.pending = null;
    state.marker.x = state.keeper.targetX;
    state.marker.age = 0;
  }

  /** Walk to a hotspot and use it on arrival; use it at once when already standing there. */
  function approach(id, item = state.selected) {
    if (!state.started || state.won || !hotspotActive(id)) return null;
    const spot = spots.get(id);
    if (spot === undefined) return null;
    state.marker.x = spot.standX;
    state.marker.age = 0;
    if (Math.abs(state.keeper.x - spot.standX) > 26) {
      state.keeper.targetX = spot.standX;
      state.pending = { id, item };
      return null;
    }
    state.keeper.targetX = null;
    state.pending = null;
    state.keeper.face = spot.standX >= state.keeper.x ? 1 : -1;
    return interact(id, item);
  }

  /** The hotspot under a stage point, small overlays first; null when the point is scenery. */
  function hotspotAt(x, y) {
    for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
      const spot = HOTSPOTS[index];
      if (!hotspotActive(spot.id)) continue;
      if (x >= spot.x - 6 && x <= spot.x + spot.w + 6 && y >= spot.y - 6 && y <= spot.y + spot.h + 6) return spot.id;
    }
    return null;
  }

  /** A click on an object uses it; a click elsewhere on the floor walks there. */
  function clickAt(x, y) {
    if (!state.started || state.won) return null;
    const id = hotspotAt(x, y);
    if (id !== null) {
      approach(id);
      return id;
    }
    if (y >= 400) walkTo(x);
    return null;
  }

  /** The nearest active hotspot within reach of the keeper, for the E key. */
  function nearestHotspot(maxDistance = 240) {
    let best = null;
    let bestDistance = Infinity;
    for (const spot of HOTSPOTS) {
      if (!hotspotActive(spot.id)) continue;
      const distance = Math.abs(spot.standX - state.keeper.x);
      if (distance < bestDistance) { bestDistance = distance; best = spot.id; }
    }
    return bestDistance <= maxDistance ? best : null;
  }

  function selectItem(item) {
    if (!state.started || state.won || !state.inventory[item]) return null;
    state.selected = state.selected === item ? null : item;
    return state.selected;
  }

  function useItemOn(id) {
    return state.selected === null ? null : interact(id, state.selected);
  }

  function update(dt, axis = 0) {
    state.clock += dt;
    if (state.marker.age < 1) state.marker.age = Math.min(1, state.marker.age + dt * 1.6);
    const keeper = state.keeper;
    if (!state.started || state.won) { keeper.walking = false; return; }
    if (axis !== 0) {
      keeper.targetX = null;
      state.pending = null;
      keeper.x += axis * WALK_SPEED * dt;
      keeper.face = axis > 0 ? 1 : -1;
      keeper.walking = true;
    } else if (keeper.targetX !== null) {
      const dx = keeper.targetX - keeper.x;
      if (Math.abs(dx) <= WALK_SPEED * dt) {
        keeper.x = keeper.targetX;
        keeper.targetX = null;
        keeper.walking = false;
        const pending = state.pending;
        state.pending = null;
        if (pending !== null) interact(pending.id, pending.item);
      } else {
        keeper.x += Math.sign(dx) * WALK_SPEED * dt;
        keeper.face = dx > 0 ? 1 : -1;
        keeper.walking = true;
      }
    } else keeper.walking = false;
    keeper.x = Math.max(70, Math.min(FIELD.width - 70, keeper.x));
    keeper.anim += dt * (keeper.walking ? 10 : 2.2);
  }

  function reset() {
    Object.assign(state, initial());
  }

  function begin() {
    state.started = true; state.won = false; state.dialogue = OPENING;
  }

  function restart() {
    reset();
    begin();
  }

  const toTitle = reset;
  reset();
  return {
    state, hotspotActive, hotspotAt, nearestHotspot, clickAt, walkTo, approach, interact,
    selectItem, useItemOn, update, begin, restart, toTitle, reset,
  };
}
