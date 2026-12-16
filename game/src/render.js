// Rendering: the twin panels fill the frame under one bold HUD bar whose
// FOUND / REMAIN counter stays readable at any size. Found differences get
// thick double rings on both panels; hints pulse; the map and the win card
// are drawn on the same canvas.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { foundCount, remainingCount } from './differences.js';
import { currentScene, totalStars } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 98;
export const PANEL_Y = 106;
export const PANEL_X = [8, 648];

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function renderPanelCanvas(scene, variant) {
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  scene.paint(c.getContext('2d'), variant);
  return c;
}

export function panelAt(x, y) {
  for (let side = 0; side < 2; side++) {
    const px = x - PANEL_X[side];
    const py = y - PANEL_Y;
    if (px >= 0 && px < PANEL_W && py >= 0 && py < PANEL_H) return { side, x: px, y: py };
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function formatClock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function drawButton(state, ctx, x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 12, opts.fill || (hover ? '#2e7d46' : '#1d5c36'), opts.stroke || '#a7e8bd', 2.4);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21, opts.color || '#ffffff');
  state.buttons.push({ x, y, w, h, action });
}

function drawHud(state, ctx) {
  const scene = currentScene(state);
  const found = foundCount(scene, state.found);
  const remain = remainingCount(scene, state.found);
  const g = ctx.createLinearGradient(0, 0, 0, HUD_H);
  g.addColorStop(0, '#14532d');
  g.addColorStop(1, '#0b3d20');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(0, HUD_H - 4, VIEW_W, 4);

  text(ctx, 'THE GLASSHOUSE TWINS', 18, 26, 19, '#a7e8bd', 'left');
  text(ctx, `${state.sceneIndex + 1}. ${scene.name}`, 18, 58, 27, '#ffffff', 'left');
  text(ctx, state.mode === 'timed' ? 'TIMED HUNT' : 'RELAXED HUNT', 18, 84, 15, '#f7c948', 'left');

  // The big counter pill, centred and impossible to miss.
  roundRect(ctx, 372, 8, 536, 66, 18, '#08351a', '#f7c948', 3);
  const counterSize = scene.diffs.length >= 10 ? 37 : 44;
  text(ctx, `FOUND ${found}/${scene.diffs.length}`, 502, 42, counterSize, '#7CFC9A');
  text(ctx, '•', 640, 42, 36, '#f7c948');
  text(ctx, `REMAIN ${remain}`, 778, 42, counterSize, '#ffe600');
  // progress dots
  const dotY = 88;
  const dotGap = 30;
  const startX = 640 - ((scene.diffs.length - 1) * dotGap) / 2;
  scene.diffs.forEach((d, i) => {
    ctx.beginPath();
    ctx.arc(startX + i * dotGap, dotY, 8, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? '#7CFC9A' : 'rgba(255,255,255,0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  const clockMs = state.mode === 'timed' ? state.timeLeftMs : state.elapsedMs;
  const lowTime = state.mode === 'timed' && state.timeLeftMs < 30000 && !state.over;
  text(ctx, formatClock(clockMs), 1052, 34, 44, lowTime ? '#ff6b6b' : '#ffffff');
  text(ctx, `SCORE ${state.score}`, 1052, 68, 22, '#f7c948');
  if (state.combo >= 2 && !state.over) {
    text(ctx, `COMBO x${state.combo}`, 1052, 88, 14, '#ff8fab');
  }
  drawButton(state, ctx, 1150, 10, 118, 36, `HINT (${state.hintsLeft})`, 'hint', { size: 18 });
  drawButton(state, ctx, 1150, 54, 56, 34, state.paused ? '▶' : '❚❚', 'pause', { size: 17 });
  drawButton(state, ctx, 1212, 54, 56, 34, 'MAP', 'map', { size: 16 });

  if (state.mode === 'timed') {
    const frac = Math.max(0, state.timeLeftMs / (scene.seconds * 1000));
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, HUD_H, VIEW_W, 5);
    ctx.fillStyle = frac < 0.18 ? '#ff6b6b' : '#7CFC9A';
    ctx.fillRect(0, HUD_H, VIEW_W * frac, 5);
  }
}

function drawFoundRing(ctx, x, y, r, now) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8,40,18,0.9)';
  ctx.lineWidth = 13;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe600';
  ctx.lineWidth = 7;
  ctx.stroke();
  // check badge at the top of the ring
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#16a34a';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  void now;
}

function drawPanels(state, ctx) {
  const scene = currentScene(state);
  for (let side = 0; side < 2; side++) {
    const ox = PANEL_X[side];
    ctx.save();
    roundRect(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 10, null);
    ctx.clip();
    if (state.panels[side]) ctx.drawImage(state.panels[side], ox, PANEL_Y);
    // hint pulse on both twins
    if (state.hintDiff && state.now < state.hintUntil && !state.found.has(state.hintDiff.id)) {
      const t = (state.hintUntil - state.now) / 2200;
      const pulse = state.hintDiff.r + 10 + Math.sin(state.now / 130) * 7;
      ctx.beginPath();
      ctx.arc(ox + state.hintDiff.x, PANEL_Y + state.hintDiff.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,0,200,${0.35 + t * 0.6})`;
      ctx.lineWidth = 7;
      ctx.setLineDash([16, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const diff of scene.diffs) {
      if (state.found.has(diff.id)) {
        drawFoundRing(ctx, ox + diff.x, PANEL_Y + diff.y, diff.r, state.now);
      }
    }
    // wrong-click flashes
    for (const flash of state.flashes) {
      if (flash.side !== side || state.now > flash.until) continue;
      const a = Math.max(0, (flash.until - state.now) / 650);
      ctx.strokeStyle = `rgba(230,30,40,${a})`;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      const fx = ox + flash.x;
      const fy = PANEL_Y + flash.y;
      ctx.beginPath();
      ctx.moveTo(fx - 20, fy - 20); ctx.lineTo(fx + 20, fy + 20);
      ctx.moveTo(fx + 20, fy - 20); ctx.lineTo(fx - 20, fy + 20);
      ctx.stroke();
    }
    // keyboard crosshair
    if (state.crosshair.visible && state.crosshair.side === side && !state.over) {
      const cx = ox + state.crosshair.x;
      const cy = PANEL_Y + state.crosshair.y;
      ctx.strokeStyle = '#08351a';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 36, cy); ctx.lineTo(cx - 14, cy);
      ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 36, cy);
      ctx.moveTo(cx, cy - 36); ctx.lineTo(cx, cy - 14);
      ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 36);
      ctx.stroke();
    }
    ctx.restore();
    roundRect(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 10, null, '#0b3d20', 5);
    // panel caption chip
    roundRect(ctx, ox + 12, PANEL_Y + 12, 118, 34, 9, 'rgba(8,53,26,0.85)', '#a7e8bd', 2);
    text(ctx, side === 0 ? 'ORIGINAL' : 'THE TWIN', ox + 71, PANEL_Y + 30, 17, '#ffffff');
  }
  // centre divider badge
  ctx.beginPath();
  ctx.arc(640, PANEL_Y + PANEL_H / 2, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c948';
  ctx.fill();
  ctx.strokeStyle = '#0b3d20';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, '≠', 640, PANEL_Y + PANEL_H / 2 + 2, 34, '#0b3d20');
}

function drawMagnifier(state, ctx) {
  if (!state.magnifier || state.over || state.paused) return;
  const hit = panelAt(state.mouse.x, state.mouse.y);
  if (!hit || !state.panels[hit.side]) return;
  const R = 118;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(state.mouse.x - R, state.mouse.y - R, R * 2, R * 2);
  ctx.drawImage(
    state.panels[hit.side],
    hit.x - R / zoom, hit.y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    state.mouse.x - R, state.mouse.y - R, R * 2, R * 2,
  );
  ctx.restore();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#0b3d20';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(state.mouse.x, state.mouse.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawMessage(state, ctx) {
  if (!state.message || state.now > state.messageUntil) return;
  ctx.font = `800 26px ${FONT}`;
  const w = ctx.measureText(state.message).width + 48;
  roundRect(ctx, 640 - w / 2, 652, w, 48, 15, 'rgba(8,53,26,0.92)', '#f7c948', 3);
  text(ctx, state.message, 640, 677, 26, '#ffffff');
}

function drawStars(ctx, cx, cy, earned, size = 34) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.1);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p / 10) * Math.PI * 2;
      const r = p % 2 === 0 ? size : size * 0.46;
      const px = x + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? '#ffd94d' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    ctx.strokeStyle = i < earned ? '#b45309' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
}

function drawOverlayCard(state, ctx) {
  const scene = currentScene(state);
  ctx.fillStyle = 'rgba(4,32,16,0.62)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  const cardX = 340;
  const cardY = 168;
  const cardW = 600;
  const cardH = 404;
  roundRect(ctx, cardX, cardY, cardW, cardH, 26, '#0e4d27', '#f7c948', 4);
  if (state.over === 'win') {
    text(ctx, 'SCENE COMPLETE!', 640, cardY + 56, 48, '#7CFC9A');
    text(ctx, `Every difference in ${scene.name} found`, 640, cardY + 100, 22, '#e7f7e9');
    drawStars(ctx, 640, cardY + 158, state.earnedStars, 36);
  } else {
    text(ctx, 'TIME UP!', 640, cardY + 56, 48, '#ff8fab');
    text(ctx, `${remainingCount(scene, state.found)} differences stayed hidden in ${scene.name}`, 640, cardY + 100, 22, '#e7f7e9');
    drawStars(ctx, 640, cardY + 158, 0, 36);
  }
  const stats = [
    `FOUND ${foundCount(scene, state.found)}/${scene.diffs.length}`,
    `SCORE ${state.score}`,
    `TIME ${formatClock(state.elapsedMs)}`,
    `MISSES ${state.mistakes}`,
  ];
  stats.forEach((s, i) => {
    text(ctx, s, 640 + (i % 2 === 0 ? -140 : 140), cardY + 226 + Math.floor(i / 2) * 40, 25, '#ffffff');
  });
  drawButton(state, ctx, cardX + 36, cardY + 316, 164, 56, '↺ REPLAY', 'replay', { size: 22 });
  drawButton(state, ctx, cardX + 218, cardY + 316, 164, 56, 'MAP', 'map', { size: 22 });
  const isLast = state.sceneIndex >= SCENES.length - 1;
  drawButton(state, ctx, cardX + 400, cardY + 316, 164, 56, isLast ? 'FINISH ★' : 'NEXT ▶', 'next',
    { size: 22, fill: '#b45309', stroke: '#ffd94d' });
}

function drawPaused(state, ctx) {
  ctx.fillStyle = 'rgba(4,32,16,0.66)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  roundRect(ctx, 440, 252, 400, 216, 24, '#0e4d27', '#f7c948', 4);
  text(ctx, 'PAUSED', 640, 308, 46, '#ffffff');
  text(ctx, 'The twins wait patiently…', 640, 350, 21, '#cdeeda');
  drawButton(state, ctx, 510, 384, 260, 56, '▶ RESUME (P)', 'pause', { size: 23 });
}

function drawPlay(state, ctx) {
  ctx.fillStyle = '#0b3d20';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawPanels(state, ctx);
  drawHud(state, ctx);
  drawMagnifier(state, ctx);
  drawMessage(state, ctx);
  if (state.paused && !state.over) drawPaused(state, ctx);
  if (state.over) drawOverlayCard(state, ctx);
}

function drawMap(state, ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#14532d');
  g.addColorStop(1, '#072a16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // drifting leaves in the backdrop
  const rngState = { s: 12345 };
  const rand = () => {
    rngState.s = (rngState.s * 1103515245 + 12345) & 0x7fffffff;
    return rngState.s / 0x7fffffff;
  };
  for (let i = 0; i < 46; i++) {
    ctx.save();
    ctx.translate(rand() * VIEW_W, rand() * VIEW_H);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(124,252,154,${0.05 + rand() * 0.1})`;
    ctx.fill();
    ctx.restore();
  }
  text(ctx, 'THE GLASSHOUSE TWINS', 640, 52, 56, '#ffffff');
  text(ctx, 'Six twin scenes hide sneaky changes — spot every difference!', 640, 96, 24, '#cdeeda');
  text(ctx, `★ ${totalStars(state)} / ${SCENES.length * 3}`, 1190, 52, 30, '#ffd94d');

  drawButton(state, ctx, 448, 118, 184, 46, '⏱ TIMED', 'mode-timed',
    { size: 21, fill: state.mode === 'timed' ? '#b45309' : '#1d5c36', stroke: '#ffd94d' });
  drawButton(state, ctx, 648, 118, 184, 46, '🌿 RELAXED', 'mode-relaxed',
    { size: 21, fill: state.mode === 'relaxed' ? '#b45309' : '#1d5c36', stroke: '#ffd94d' });

  const cardW = 404;
  const cardH = 226;
  SCENES.forEach((scene, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 24 + col * (cardW + 10);
    const y = 178 + row * (cardH + 14);
    const hover = state.mouse.x >= x && state.mouse.x <= x + cardW && state.mouse.y >= y && state.mouse.y <= y + cardH;
    roundRect(ctx, x, y, cardW, cardH, 18, hover ? '#175c33' : '#0e4d27', hover ? '#ffe600' : '#2e7d46', hover ? 4 : 2.6);
    if (state.thumbs[i]) {
      ctx.save();
      roundRect(ctx, x + 10, y + 10, cardW - 20, 140, 12, null);
      ctx.clip();
      ctx.drawImage(state.thumbs[i], 0, 64, 624, 228, x + 10, y + 10, cardW - 20, 140);
      ctx.restore();
    }
    text(ctx, `${i + 1}. ${scene.name}`, x + 16, y + 172, 25, '#ffffff', 'left');
    text(ctx, `${scene.diffs.length} differences`, x + 16, y + 202, 19, '#a7e8bd', 'left');
    const stars = state.progress.stars[scene.id] || 0;
    drawStars(ctx, x + cardW - 76, y + 186, stars, 17);
    state.buttons.push({ x, y, w: cardW, h: cardH, action: `scene-${i}` });
  });

  text(ctx, 'Click either twin to mark a difference  •  H hint  •  Z magnifier  •  Arrows + Enter  •  P pause  •  M map',
    640, 700, 20, '#a7e8bd');
}

export function drawFrame(state, ctx) {
  state.buttons = [];
  if (state.screen === 'map') drawMap(state, ctx);
  else drawPlay(state, ctx);
}
