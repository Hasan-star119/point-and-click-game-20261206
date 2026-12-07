// Momo and the Firefly Jar — staged scenes for the screenshots.
// Each shot plays the real puzzle forward from a fresh state with fixed
// choices, so the frame is one a real player can reach and the same seed
// always gives the same frame. No shot invents a state the rules cannot
// reach: start is the opening, play is after the firefly, puzzle is after
// the lantern is lit, end is the shed opened.

import {
  clickBush,
  clickLantern,
  clickShed,
  freshState,
  setDialogue,
} from './state.js';

// Freeze the animation clock for a shot, so fireflies and the hotspot
// breathing do not make two runs of the same shot differ.
export const SHOT_TIME = 3.25;

// Stage `state` for the named shot and say what to draw over it.
export function stageShot(name, state) {
  const fresh = freshState();
  Object.assign(state, fresh);
  if (name === 'play') {
    clickBush(state);
    setDialogue(state, 'Got one! Now, that old lantern…');
    return { title: false, time: SHOT_TIME };
  }
  if (name === 'puzzle') {
    clickBush(state);
    clickLantern(state);
    clickShed(state);
    return { title: false, time: SHOT_TIME };
  }
  if (name === 'end') {
    clickBush(state);
    clickLantern(state);
    clickShed(state);
    clickShed(state);
    return { title: false, time: SHOT_TIME };
  }
  // Anything else is the opening.
  return { title: true, time: SHOT_TIME };
}
