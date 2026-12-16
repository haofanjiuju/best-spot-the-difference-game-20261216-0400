// Boot and game flow for The Glasshouse Twins: builds the twin panels,
// runs the clock, judges guesses, hands out hints, and wires the map,
// pause and win screens together. A ?shot= parameter freezes a staged
// moment so screenshots render identically every time.

import { SCENES } from './scenes.js';
import {
  hitTest, remainingCount, isComplete, pickHint, starsFor, pointsForFind,
  WRONG_CLICK_PENALTY, WRONG_CLICK_SECONDS, COMBO_WINDOW_MS,
} from './differences.js';
import { createState, currentScene, resetHunt, recordResult } from './state.js';
import { drawFrame, renderPanelCanvas } from './render.js';
import { attachInput } from './input.js';
import { playFind, playWrong, playHint, playClick, playWin, playLose } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = createState();

function buildPanels() {
  const scene = currentScene(state);
  state.panels = [renderPanelCanvas(scene, 'A'), renderPanelCanvas(scene, 'B')];
}

function buildThumbs() {
  state.thumbs = SCENES.map((scene) => renderPanelCanvas(scene, 'A'));
}

function say(message, holdMs = 2600) {
  state.message = message;
  state.messageUntil = state.now + holdMs;
}

function startScene(index) {
  resetHunt(state, index);
  buildPanels();
  say(`${currentScene(state).name} — find ${currentScene(state).diffs.length} differences!`, 2400);
}

function finishHunt(won) {
  state.over = won ? 'win' : 'lose';
  state.hintDiff = null;
  if (won) {
    const timeBonus = state.mode === 'timed' ? Math.round(state.timeLeftMs / 1000) * 5 : 0;
    state.score += timeBonus;
    state.earnedStars = starsFor({
      mistakes: state.mistakes,
      hintsUsed: state.hintsUsed,
      secondsLeft: state.timeLeftMs / 1000,
      timed: state.mode === 'timed',
    });
    recordResult(state, state.earnedStars);
    playWin();
  } else {
    playLose();
  }
}

function guess(side, x, y) {
  if (state.screen !== 'play' || state.paused || state.over) return;
  const scene = currentScene(state);
  const diff = hitTest(scene, x, y, state.found);
  if (diff) {
    const remainingBefore = remainingCount(scene, state.found);
    state.combo = state.now - state.lastFindAt <= COMBO_WINDOW_MS ? state.combo + 1 : 1;
    state.lastFindAt = state.now;
    const points = pointsForFind(state.combo, remainingBefore);
    state.score += points;
    state.found.add(diff.id);
    if (state.hintDiff && state.hintDiff.id === diff.id) state.hintDiff = null;
    playFind(state.combo);
    if (isComplete(scene, state.found)) {
      finishHunt(true);
    } else {
      say(`${diff.label}  +${points}${state.combo >= 2 ? `  COMBO x${state.combo}` : ''}`);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score - WRONG_CLICK_PENALTY);
    if (state.mode === 'timed') {
      state.timeLeftMs = Math.max(0, state.timeLeftMs - WRONG_CLICK_SECONDS * 1000);
    }
    state.flashes.push({ side, x, y, until: state.now + 650 });
    playWrong();
    say(state.mode === 'timed'
      ? `Not a difference! −${WRONG_CLICK_PENALTY} pts, −${WRONG_CLICK_SECONDS}s`
      : `Not a difference! −${WRONG_CLICK_PENALTY} pts`, 1500);
    if (state.mode === 'timed' && state.timeLeftMs <= 0) finishHunt(false);
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.over) return;
  if (state.hintsLeft <= 0) {
    say('No hints left in this scene!', 1600);
    playWrong();
    return;
  }
  const diff = pickHint(currentScene(state), state.found, Math.random);
  if (!diff) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintDiff = diff;
  state.hintUntil = state.now + 2200;
  playHint();
  say('A hint sparkles on both twins…', 1800);
}

function press(action) {
  if (action.startsWith('scene-')) {
    playClick();
    startScene(Number(action.slice('scene-'.length)));
    return;
  }
  switch (action) {
    case 'mode-timed':
      state.mode = 'timed';
      playClick();
      break;
    case 'mode-relaxed':
      state.mode = 'relaxed';
      playClick();
      break;
    case 'hint':
      useHint();
      break;
    case 'pause':
      if (state.screen === 'play' && !state.over) {
        state.paused = !state.paused;
        playClick();
      }
      break;
    case 'map':
      state.screen = 'map';
      state.paused = false;
      state.over = null;
      playClick();
      break;
    case 'replay':
      playClick();
      startScene(state.sceneIndex);
      break;
    case 'next':
      playClick();
      if (state.sceneIndex >= SCENES.length - 1) {
        state.screen = 'map';
        state.over = null;
      } else {
        startScene(state.sceneIndex + 1);
      }
      break;
    default:
      break;
  }
}

attachInput(canvas, state, { guess, press });
buildThumbs();

// Staged moments for reproducible screenshots: ?shot=cover|koi|map|win
function stageShot(name) {
  state.shotMode = true;
  state.now = 5000;
  if (name === 'map') {
    state.screen = 'map';
    state.progress = {
      stars: { 'orchid-house': 3, 'koi-pond': 2, 'herb-spiral': 3, 'cactus-dome': 1 },
      best: {},
    };
    return;
  }
  if (name === 'koi') {
    startScene(1);
    state.found = new Set(['maple', 'duck', 'koi']);
    state.score = 940;
    state.combo = 2;
    state.timeLeftMs = 97000;
    state.elapsedMs = 73000;
    state.message = 'Found it! The duck moved  +125';
    state.messageUntil = state.now + 99999;
    return;
  }
  if (name === 'win') {
    startScene(5);
    state.found = new Set(currentScene(state).diffs.map((d) => d.id));
    state.score = 2875;
    state.mistakes = 1;
    state.elapsedMs = 104000;
    state.timeLeftMs = 46000;
    state.earnedStars = 3;
    state.over = 'win';
    state.message = null;
    return;
  }
  // cover: the orchid house, mid-hunt
  startScene(0);
  state.found = new Set(['lantern', 'sign', 'bird', 'orchid']);
  state.score = 1250;
  state.combo = 2;
  state.timeLeftMs = 83000;
  state.elapsedMs = 97000;
  state.message = 'Found it! +125  COMBO x2';
  state.messageUntil = state.now + 99999;
}

const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'));
} else if (params.has('scene')) {
  const idx = Math.min(SCENES.length - 1, Math.max(0, Number(params.get('scene')) || 0));
  startScene(idx);
}

let lastTick = performance.now();
function frame(tick) {
  const dt = Math.min(100, tick - lastTick);
  lastTick = tick;
  if (!state.shotMode) {
    state.now = tick;
    if (state.screen === 'play' && !state.paused && !state.over) {
      state.elapsedMs += dt;
      if (state.mode === 'timed') {
        state.timeLeftMs -= dt;
        if (state.timeLeftMs <= 0) {
          state.timeLeftMs = 0;
          finishHunt(false);
        }
      }
    }
  }
  drawFrame(state, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
