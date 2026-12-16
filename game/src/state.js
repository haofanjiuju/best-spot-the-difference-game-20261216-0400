// Game state: which screen is showing, the current hunt's score, timer,
// combo chain and hints, plus stars and best scores kept in localStorage.

import { SCENES } from './scenes.js';
import { HINTS_PER_SCENE } from './differences.js';

const SAVE_KEY = 'glasshouse-twins-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { stars: parsed.stars || {}, best: parsed.best || {} };
    }
  } catch (err) {
    // A fresh gardener starts with an empty ledger.
  }
  return { stars: {}, best: {} };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (err) {
    // Storage may be unavailable; the hunt goes on regardless.
  }
}

export function createState() {
  return {
    screen: 'map',
    mode: 'timed',
    sceneIndex: 0,
    found: new Set(),
    score: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    combo: 0,
    lastFindAt: -Infinity,
    timeLeftMs: 0,
    elapsedMs: 0,
    paused: false,
    over: null,
    earnedStars: 0,
    hintDiff: null,
    hintUntil: 0,
    flashes: [],
    message: null,
    messageUntil: 0,
    crosshair: { x: 312, y: 300, side: 0, visible: false },
    mouse: { x: -100, y: -100 },
    magnifier: false,
    panels: [null, null],
    thumbs: [],
    buttons: [],
    progress: loadProgress(),
    shotMode: false,
    now: 0,
  };
}

export function currentScene(state) {
  return SCENES[state.sceneIndex];
}

export function resetHunt(state, sceneIndex) {
  state.sceneIndex = sceneIndex;
  state.screen = 'play';
  state.found = new Set();
  state.score = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintsUsed = 0;
  state.combo = 0;
  state.lastFindAt = -Infinity;
  state.timeLeftMs = currentScene(state).seconds * 1000;
  state.elapsedMs = 0;
  state.paused = false;
  state.over = null;
  state.earnedStars = 0;
  state.hintDiff = null;
  state.flashes = [];
  state.message = null;
  state.crosshair.visible = false;
}

export function recordResult(state, stars) {
  const id = currentScene(state).id;
  state.progress.stars[id] = Math.max(state.progress.stars[id] || 0, stars);
  state.progress.best[id] = Math.max(state.progress.best[id] || 0, state.score);
  saveProgress(state.progress);
}

export function totalStars(state) {
  return SCENES.reduce((sum, s) => sum + (state.progress.stars[s.id] || 0), 0);
}
