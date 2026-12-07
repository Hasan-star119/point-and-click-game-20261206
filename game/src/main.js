// Momo and the Firefly Jar — the game itself: loop, input, and the rules
// that turn clicks into the story. The canvas is a fixed 1280 by 800 scene
// scaled to the window; every click is mapped back into scene coordinates
// before anything is picked.

import {
  clickBush,
  clickLantern,
  clickMomo,
  clickShed,
  freshState,
  setDialogue,
  toggleSelect,
  useSelectedOn,
} from './state.js';
import { VIEW_H, VIEW_W, drawScene, pick } from './scene.js';
import { SHOT_TIME, stageShot } from './shots.js';
import { playClick, playEnding, playLantern, playPickup } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;

let state = freshState();
let hover = null;
let startTime = performance.now();

// The staged shot, if any: play the real rules forward, then freeze the
// clock so the frame is deterministic.
let frozen = null;
let shotTitle = false;
if (shotMode) {
  const staged = stageShot(shotName, state);
  frozen = staged.time ?? SHOT_TIME;
  shotTitle = staged.title;
  document.title = `Momo and the Firefly Jar — ${shotName}`;
}

function announce() {
  if (statusLine) statusLine.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
}

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const w = Math.floor(VIEW_W * scale);
  const h = Math.floor(VIEW_H * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - w) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - h) / 2)}px`;
}

function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function soundFor(before, after) {
  if (after.ended && !before.ended) {
    playEnding();
    return;
  }
  if (after.lanternLit && !before.lanternLit) {
    playLantern();
    return;
  }
  if (after.hasFirefly && !before.hasFirefly) {
    playPickup();
    return;
  }
  playClick();
}

function snapshot() {
  return {
    hasFirefly: state.hasFirefly,
    lanternLit: state.lanternLit,
    shedOpen: state.shedOpen,
    ended: state.ended,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toScene(event);
  const found = pick(x, y);
  hover = found.kind === 'none' ? null : found.id;
  canvas.style.cursor = found.kind === 'none' ? 'default' : 'pointer';
});

canvas.addEventListener('pointerleave', () => {
  hover = null;
});

canvas.addEventListener('click', (event) => {
  if (shotMode) return;
  // After the ending, any click starts the garden over.
  if (state.ended) {
    state = freshState();
    setDialogue(state, 'Evening again. The lantern is out, the shed is locked — and somewhere a firefly is waiting.');
    announce();
    return;
  }
  const { x, y } = toScene(event);
  const found = pick(x, y);
  if (found.kind === 'none') {
    state.selected = null;
    return;
  }
  const before = snapshot();
  if (found.kind === 'item') {
    toggleSelect(state, found.id);
    playClick();
  } else if (found.id === 'bush') {
    if (!useSelectedOn(state, 'bush')) clickBush(state);
  } else if (found.id === 'lantern') {
    if (!useSelectedOn(state, 'lantern')) clickLantern(state);
  } else if (found.id === 'shed') {
    if (!useSelectedOn(state, 'shed')) clickShed(state);
  } else if (found.id === 'momo') {
    clickMomo(state);
  }
  soundFor(before, snapshot());
  announce();
});

// Keyboard: Escape puts down whatever Momo is holding, R starts over after
// the ending. The whole game is playable with the mouse alone.
window.addEventListener('keydown', (event) => {
  if (shotMode) return;
  if (event.key === 'Escape') {
    state.selected = null;
  } else if ((event.key === 'r' || event.key === 'R') && state.ended) {
    state = freshState();
    announce();
  }
});

function frame(now) {
  const t = frozen !== null ? frozen : (now - startTime) / 1000;
  drawScene(ctx, state, { t, hover, title: shotTitle });
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
announce();
requestAnimationFrame(frame);
