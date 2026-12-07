// Momo and the Firefly Jar — game state and puzzle logic.
// One small garden, one short chain: catch a firefly, light the old lantern,
// find the brass key the light reveals, open the shed. Everything the scene
// draws and every line Momo says comes from this state, so a staged shot and
// a real playthrough can never disagree about what is true.

export const ITEM_FIREFLY = 'firefly';
export const ITEM_KEY = 'key';

// A tiny seeded generator, so a staged screenshot is the same frame every
// time it is taken. The garden's stars and the fireflies' drift all come
// from one seed; live play uses seed 1 as well, so nothing depends on
// Math.random.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshState() {
  return {
    // Puzzle flags, in the order the player meets them.
    hasFirefly: false,
    lanternLit: false,
    hasKey: false,
    shedOpen: false,
    ended: false,
    // What Momo is saying right now, and who the line belongs to.
    dialogue: {
      speaker: 'Momo',
      text: "The garden lantern's gone out, and the shed door is locked. Somewhere out here there must be a little light…",
    },
    // Inventory holds at most two objects; the strip shows both slots even
    // while they are empty, so the player always sees what to fill.
    inventory: [],
    // The item the player has picked up in the strip, or null.
    selected: null,
    // Which hint Momo gives when she is clicked herself.
    hintIndex: 0,
    // How many times the player has tried something that cannot work yet.
    // After two, Momo offers a plainer hint instead of repeating herself.
    stuckCount: 0,
  };
}

const MOMO_HINTS = [
  'The fireflies love that bush on the left. One of them could wake the lantern.',
  'The shed is locked, but a key hangs somewhere in this garden — I just cannot see it in the dark.',
  'A lit lantern shows what the dark hides. Light it first, then look by the shed.',
];

// One line each for the moments the player can reach, so the dialogue box
// always has something true to say.
export function setDialogue(state, text, speaker = 'Momo') {
  state.dialogue = { speaker, text };
}

function takeItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

function useItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selected === item) state.selected = null;
}

// What happens when the player clicks the firefly bush.
export function clickBush(state) {
  if (state.hasFirefly) {
    setDialogue(state, 'The bush hums softly. The other fireflies are keeping their distance now.');
    return;
  }
  state.hasFirefly = true;
  takeItem(state, ITEM_FIREFLY);
  setDialogue(state, 'Got one! Careful, little light — I need you for the old lantern.');
}

// What happens when the player clicks the old lantern. The firefly stays
// in Momo's jar — she only holds its glow up to the glass — so the lantern
// wakes and its light shows the brass key on the hook by the shed.
export function clickLantern(state) {
  if (state.lanternLit) {
    setDialogue(state, 'The lantern burns warm and steady. Its light found the brass key by the shed — I should take it from the hook.');
    return;
  }
  if (state.hasFirefly) {
    state.lanternLit = true;
    setDialogue(state, "I hold the jar up — the firefly's glow wakes the lantern, and look! Its light shows a little brass key hanging on the hook by the shed.");
    return;
  }
  state.stuckCount += 1;
  if (state.stuckCount >= 2) {
    setDialogue(state, 'The lantern is dark inside. Something small and bright could wake it — the fireflies in the bush, maybe?');
  } else {
    setDialogue(state, 'The lantern is dark. It needs a little living light before it will burn again.');
  }
}

// What happens when the player clicks the shed door. The key hangs on the
// hook beside it once the lantern is lit; the door takes the key only after
// Momo has picked it up.
export function clickShed(state) {
  if (state.shedOpen) {
    setDialogue(state, 'Home. Warm light, dry shelves, and the smell of rain on wood.');
    return;
  }
  if (state.hasKey) {
    state.shedOpen = true;
    state.ended = true;
    useItem(state, ITEM_KEY);
    setDialogue(state, 'The brass key turns… and the shed sighs open. Warm light spills out across the garden.');
    return;
  }
  if (state.lanternLit) {
    state.hasKey = true;
    takeItem(state, ITEM_KEY);
    setDialogue(state, 'I take the little brass key from the hook. Now for the lock…');
    return;
  }
  state.stuckCount += 1;
  if (state.stuckCount >= 2) {
    setDialogue(state, 'Locked tight. The key is somewhere in this garden — but I cannot see a thing until the lantern is lit.');
  } else {
    setDialogue(state, 'Locked. The key must be somewhere in the garden.');
  }
}

// What happens when the player clicks Momo herself.
export function clickMomo(state) {
  const line = MOMO_HINTS[state.hintIndex % MOMO_HINTS.length];
  state.hintIndex += 1;
  setDialogue(state, line);
}

// The player picked an object up in the inventory strip; tapping it again
// puts it back down.
export function toggleSelect(state, item) {
  if (!state.inventory.includes(item)) return;
  state.selected = state.selected === item ? null : item;
}

// A click on a hotspot with an object selected: the game tries the pairing
// the player meant, and says why it does not fit when it cannot.
export function useSelectedOn(state, hotspot) {
  const held = state.selected;
  if (!held) return false;
  if (hotspot === 'lantern' && held === ITEM_FIREFLY) {
    clickLantern(state);
    return true;
  }
  if (hotspot === 'shed' && held === ITEM_KEY) {
    clickShed(state);
    return true;
  }
  if (hotspot === 'lantern' && held === ITEM_KEY) {
    setDialogue(state, 'The lantern needs a living light, not a key. The fireflies in the bush would do.');
    return true;
  }
  if (hotspot === 'shed' && held === ITEM_FIREFLY) {
    setDialogue(state, 'The firefly belongs with the lantern, not the shed. Its glow could wake the old lantern, though.');
    return true;
  }
  if (hotspot === 'bush') {
    setDialogue(state, 'The firefly is happy in my jar. The bush needs nothing from it.');
    return true;
  }
  return false;
}
