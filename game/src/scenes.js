// The six glasshouse scenes. Each scene is painted procedurally on a
// 624x600 panel; the twin panel repaints the same scene with `variant`
// flipped to 'B', and every entry in `diffs` is one deliberate change the
// painter makes between the two variants at that spot.

import { makeRng, range, pick } from './rng.js';
import {
  blob, circle, leaf, leafCluster, flower, flowerBed, pot, pottedPlant,
  butterfly, bird, lantern, signBoard, wateringCan, bee, frog, mushroom,
  stone, glassArch, hangingBasket, treeCanopy, sun, cloud, outline,
} from './paint-kit.js';

export const PANEL_W = 624;
export const PANEL_H = 600;

const GREENS = ['#2e7d46', '#3d9957', '#57b06b', '#256b3a', '#74c69d'];
const BLOOMS = ['#ef476f', '#ffd166', '#f78c6b', '#c77dff', '#ff8fab', '#ffffff'];

function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function floorTiles(ctx, y, colorA, colorB) {
  ctx.fillStyle = colorA;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.fillStyle = colorB;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 0) ctx.fillRect(col * 78, y + row * 26, 78, 26);
    }
  }
  ctx.strokeStyle = 'rgba(60,40,20,0.25)';
  ctx.lineWidth = 1.5;
  for (let col = 0; col <= 8; col++) {
    ctx.beginPath(); ctx.moveTo(col * 78, y); ctx.lineTo(col * 78, PANEL_H); ctx.stroke();
  }
}

function cornerFraming(ctx, rng, palette) {
  leafCluster(ctx, rng, 6, 596, 52, 12, palette);
  leafCluster(ctx, rng, 618, 596, 52, 12, palette);
  leafCluster(ctx, rng, 4, 8, 40, 8, palette);
  leafCluster(ctx, rng, 620, 8, 40, 8, palette);
}

function wallClock(ctx, x, y, r, hourAngle, minuteAngle) {
  circle(ctx, x, y, r + 5, '#7c4a21');
  circle(ctx, x, y, r, '#fff8e7');
  outline(ctx, 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), i % 3 === 0 ? 3 : 1.8, '#5d3a1a');
  }
  ctx.strokeStyle = '#33302a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(hourAngle) * r * 0.52, y + Math.sin(hourAngle) * r * 0.52); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(minuteAngle) * r * 0.78, y + Math.sin(minuteAngle) * r * 0.78); ctx.stroke();
  circle(ctx, x, y, 4, '#c0392b');
}

function fountain(ctx, x, y) {
  // basin
  blob(ctx, x, y + 34, 118, 30, '#b8c4c0');
  outline(ctx, 2.4);
  blob(ctx, x, y + 26, 104, 22, '#7fd4e6');
  blob(ctx, x - 30, y + 22, 34, 7, 'rgba(255,255,255,0.5)');
  // pedestal and upper tier
  ctx.fillStyle = '#a7b5b0';
  ctx.fillRect(x - 13, y - 34, 26, 62);
  outline(ctx, 2);
  blob(ctx, x, y - 36, 58, 15, '#b8c4c0');
  outline(ctx, 2.2);
  blob(ctx, x, y - 40, 48, 10, '#7fd4e6');
  ctx.fillRect(x - 6, y - 74, 12, 36);
  circle(ctx, x, y - 82, 11, '#b8c4c0');
  outline(ctx, 2);
  // falling water arcs
  ctx.strokeStyle = 'rgba(160,225,245,0.9)';
  ctx.lineWidth = 3.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 8, y - 78);
    ctx.quadraticCurveTo(x + side * 52, y - 66, x + side * 46, y - 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + side * 50, y - 34);
    ctx.quadraticCurveTo(x + side * 96, y - 12, x + side * 88, y + 24);
    ctx.stroke();
  }
  for (const dx of [-70, -24, 30, 74]) blob(ctx, x + dx, y + 28, 13, 4, 'rgba(255,255,255,0.65)');
}

// ---------------------------------------------------------------- scene 1
function paintOrchidHouse(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(1101);
  skyGradient(ctx, '#bfe8d8', '#eaf7dc');
  sun(ctx, 556, 52, 30);
  cloud(ctx, 150, 54, 0.8);
  cloud(ctx, 420, 40, 0.62);
  // distant palms behind the glass
  for (const px of [52, 250, 470, 596]) {
    ctx.strokeStyle = 'rgba(46,125,70,0.5)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(px, 430); ctx.quadraticCurveTo(px + 14, 300, px + 4, 210); ctx.stroke();
    leafCluster(ctx, rng, px + 4, 196, 58, 11, ['rgba(46,125,70,0.55)', 'rgba(87,176,107,0.55)']);
  }
  glassArch(ctx, PANEL_W, PANEL_H, 'rgba(70,110,90,0.65)');
  floorTiles(ctx, 500, '#e8d9b8', '#dcc69c');

  hangingBasket(ctx, rng, 206, 118, '#ef476f');
  hangingBasket(ctx, rng, 428, 104, '#c77dff');
  lantern(ctx, 92, 96, 1.05, B ? '#12a5a5' : '#e23b3b');            // diff: lantern colour
  lantern(ctx, 566, 216, 0.8, '#f59e0b');
  wallClock(ctx, 532, 104, 34, B ? -2.2 : -1.1, B ? 0.7 : -1.57);   // diff: clock hands

  // hanging sign
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(258, 96); ctx.lineTo(272, 128);
  ctx.moveTo(366, 96); ctx.lineTo(352, 128);
  ctx.stroke();
  signBoard(ctx, 312, 150, 196, 46, B ? 'ROSES' : 'ORCHIDS');       // diff: sign text

  // branch with the robin (it hops along the branch in the twin)
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 292); ctx.quadraticCurveTo(120, 262, 252, 238); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(96, 272); ctx.quadraticCurveTo(140, 238, 196, 224); ctx.stroke();
  leafCluster(ctx, rng, 40, 252, 46, 12, GREENS);
  leafCluster(ctx, rng, 238, 222, 40, 10, GREENS);
  flower(ctx, 66, 238, 12, '#ff8fab', '#fff3b0');
  flower(ctx, 222, 252, 11, '#ef476f', '#fff3b0');
  if (B) bird(ctx, 196, 200, 1.05, '#4a90d9', '#dceefb');            // diff: bird moved
  else bird(ctx, 118, 238, 1.05, '#4a90d9', '#dceefb');

  butterfly(ctx, 352, 252, 0.95, '#f59e0b', '#7c2d12');
  butterfly(ctx, 96, 392, 0.8, '#38bdf8', '#1e3a5f');
  if (B) butterfly(ctx, 472, 196, 1.05, '#a855f7', '#fde68a');       // diff: extra butterfly
  bee(ctx, 300, 300, 0.9);
  bee(ctx, 512, 320, 0.8);

  // potting shelves, left and right
  for (const sx of [26, 352]) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(sx, 404, 246, 13);
    ctx.fillRect(sx + 8, 417, 11, 86);
    ctx.fillRect(sx + 227, 417, 11, 86);
    ctx.strokeStyle = 'rgba(60,40,20,0.4)';
    ctx.strokeRect(sx, 404, 246, 13);
  }
  pottedPlant(ctx, rng, 82, 404, 1.0, '#c96f4a', '#ff8fab');
  pottedPlant(ctx, rng, 186, 404, 1.12, '#7c4a21', B ? '#ffd166' : '#ef476f'); // diff: orchid colour
  pottedPlant(ctx, rng, 404, 404, 1.0, '#2a9d8f', '#c77dff');
  pottedPlant(ctx, rng, 508, 404, 1.08, '#c96f4a', '#ffffff');
  pottedPlant(ctx, rng, 132, 404, 0.78, '#4361ee', null);
  pottedPlant(ctx, rng, 456, 404, 0.78, '#e9c46a', null);

  fountain(ctx, 312, 512);
  if (!B) frog(ctx, 250, 520, 1.05);                                 // diff: frog gone

  pottedPlant(ctx, rng, 72, 562, 1.25, '#c96f4a', '#ef476f');
  pottedPlant(ctx, rng, 150, 574, 1.0, '#2a9d8f', '#ffd166');
  pottedPlant(ctx, rng, 438, 562, 1.25, B ? '#4361ee' : '#c96f4a', '#ff8fab'); // diff: pot colour
  if (!B) wateringCan(ctx, 574, 528, 1.2, '#2e7d46');               // diff: can gone
  flowerBed(ctx, rng, 8, 452, 120, 40, 16, BLOOMS);
  flowerBed(ctx, rng, 496, 452, 120, 40, 16, BLOOMS);
  // leaf garlands swagged across the arch, and monstera clumps at the sides
  for (const [gx, gy] of [[120, 34], [252, 18], [384, 18], [506, 36]]) {
    leafCluster(ctx, rng, gx, gy, 54, 13, GREENS);
    flower(ctx, gx - 24, gy + 16, 10, pick(rng, BLOOMS), '#fff3b0');
    flower(ctx, gx + 26, gy + 12, 9, pick(rng, BLOOMS), '#fff3b0');
  }
  for (const [mx, my] of [[26, 356], [600, 348], [36, 452], [592, 448]]) {
    for (let i = 0; i < 6; i++) {
      leaf(ctx, mx, my, range(rng, 52, 86), range(rng, -2.7, -0.4), pick(rng, GREENS));
    }
  }
  pottedPlant(ctx, rng, 212, 580, 0.92, '#e9c46a', '#c77dff');
  pottedPlant(ctx, rng, 356, 584, 0.88, '#2a9d8f', '#ffffff');
  butterfly(ctx, 420, 286, 0.78, '#ff8fab', '#7c2d12');
  cornerFraming(ctx, rng, GREENS);
}

const orchidHouse = {
  id: 'orchid-house',
  name: 'The Orchid House',
  tagline: 'Nine changes hide among the orchids.',
  seconds: 180,
  paint: paintOrchidHouse,
  diffs: [
    { id: 'lantern', x: 92, y: 96, r: 42, label: 'The red lantern turned teal' },
    { id: 'sign', x: 312, y: 150, r: 54, label: 'The sign now says ROSES' },
    { id: 'clock', x: 532, y: 104, r: 42, label: 'The clock shows a different time' },
    { id: 'butterfly', x: 472, y: 196, r: 38, label: 'A purple butterfly arrived' },
    { id: 'bird', x: 157, y: 219, r: 62, label: 'The robin hopped along the branch' },
    { id: 'orchid', x: 186, y: 362, r: 44, label: 'The orchid blooms turned yellow' },
    { id: 'pot', x: 438, y: 556, r: 46, label: 'The terracotta pot turned blue' },
    { id: 'frog', x: 250, y: 520, r: 40, label: 'The fountain frog vanished' },
    { id: 'can', x: 574, y: 528, r: 44, label: 'The watering can is gone' },
  ],
};

// ---------------------------------------------------------------- scene 2
function koiFish(ctx, x, y, scale, angle, bodyColor, patchColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.lineTo(-44, -13); ctx.lineTo(-40, 0); ctx.lineTo(-44, 13);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  outline(ctx, 1.6);
  blob(ctx, 0, 0, 30, 14, bodyColor);
  outline(ctx, 1.8);
  blob(ctx, -4, -3, 13, 8, patchColor);
  blob(ctx, 14, 4, 9, 6, patchColor);
  circle(ctx, 22, -5, 2.6, '#1c1c1c');
  ctx.restore();
}

function duck(ctx, x, y, scale, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  blob(ctx, 0, 8, 34, 6, 'rgba(255,255,255,0.4)');
  blob(ctx, 0, 0, 27, 17, '#f8fafc');
  outline(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(-24, -4); ctx.lineTo(-40, -16); ctx.lineTo(-34, 2);
  ctx.closePath();
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  outline(ctx, 1.6);
  blob(ctx, -2, -4, 16, 10, '#cbd5e1');
  circle(ctx, 24, -16, 12, '#f8fafc');
  outline(ctx, 2);
  circle(ctx, 27, -18, 2.6, '#1c1c1c');
  blob(ctx, 38, -13, 9, 5, '#f59e0b');
  outline(ctx, 1.4);
  ctx.restore();
}

function stoneLantern(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const glow = ctx.createRadialGradient(0, -52, 4, 0, -52, 66);
    glow.addColorStop(0, 'rgba(255,205,100,0.65)');
    glow.addColorStop(1, 'rgba(255,205,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-66, -118, 132, 132);
  }
  ctx.fillStyle = '#8d9a94';
  ctx.fillRect(-9, -34, 18, 40);
  outline(ctx, 2);
  blob(ctx, 0, 10, 26, 9, '#7c8a83');
  outline(ctx, 2);
  ctx.fillRect(-19, -72, 38, 38);
  outline(ctx, 2.2);
  ctx.fillStyle = lit ? '#ffd166' : '#3f4a45';
  ctx.fillRect(-11, -64, 22, 22);
  ctx.strokeRect(-11, -64, 22, 22);
  ctx.beginPath();
  ctx.moveTo(-30, -72); ctx.lineTo(0, -96); ctx.lineTo(30, -72);
  ctx.closePath();
  ctx.fillStyle = '#6e7d75';
  ctx.fill();
  outline(ctx, 2.2);
  circle(ctx, 0, -100, 6, '#8d9a94');
  outline(ctx, 1.8);
  ctx.restore();
}

function paintKoiPond(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(2202);
  skyGradient(ctx, '#aee3f5', '#e6f7e9');
  sun(ctx, 70, 60, 32);
  cloud(ctx, 300, 52, 0.9);
  cloud(ctx, 520, 84, 0.7);
  // pagoda silhouette on the far shore
  ctx.fillStyle = '#5b7a8c';
  ctx.fillRect(508, 196, 52, 130);
  for (let i = 0; i < 3; i++) {
    const w = 92 - i * 16;
    const y = 206 - i * 44;
    ctx.beginPath();
    ctx.moveTo(534 - w / 2, y); ctx.lineTo(534, y - 30); ctx.lineTo(534 + w / 2, y);
    ctx.quadraticCurveTo(534, y + 12, 534 - w / 2, y);
    ctx.fillStyle = '#3d5a6b';
    ctx.fill();
    ctx.fillStyle = '#5b7a8c';
    ctx.fillRect(534 - 18 + i * 3, y, 36 - i * 6, 34);
  }
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(524, 250, 8, 12); ctx.fillRect(540, 250, 8, 12); ctx.fillRect(532, 292, 8, 12);

  // maple tree (its whole crown changes colour in the twin)
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(96, 386); ctx.quadraticCurveTo(104, 280, 122, 206); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(112, 262); ctx.quadraticCurveTo(66, 226, 44, 188); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(118, 240); ctx.quadraticCurveTo(168, 214, 196, 182); ctx.stroke();
  treeCanopy(ctx, rng, 122, 146, 96,
    B ? ['#2e7d46', '#3d9957', '#57b06b', '#74c69d'] : ['#c73e2e', '#e4572e', '#f08a3c', '#d94f30']); // diff
  bird(ctx, 196, 252, 0.95, '#e4572e', '#fff1e0', -1);

  // far bank and reeds
  ctx.fillStyle = '#57a773';
  ctx.fillRect(0, 330, PANEL_W, 62);
  flowerBed(ctx, rng, 210, 336, 400, 34, 26, BLOOMS);
  leafCluster(ctx, rng, 330, 352, 90, 14, GREENS);

  // arched bridge
  ctx.strokeStyle = '#a63d2a';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(96, 408);
  ctx.quadraticCurveTo(312, 292, 528, 408);
  ctx.stroke();
  ctx.strokeStyle = '#c8502f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(96, 396);
  ctx.quadraticCurveTo(312, 282, 528, 396);
  ctx.stroke();
  // railing posts standing on the deck arc
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = 96 + t * 432;
    const deckY = (1 - t) * (1 - t) * 396 + 2 * t * (1 - t) * 282 + t * t * 396;
    ctx.fillStyle = '#8c3421';
    ctx.fillRect(x - 4, deckY - 36, 8, 40);
    circle(ctx, x, deckY - 40, 6.5, '#e9c46a');
    outline(ctx, 1.4);
  }
  if (!B) { // diff: golden finial on the centre post
    circle(ctx, 312, 292, 14, '#ffd94d');
    outline(ctx, 2.2);
    circle(ctx, 307, 287, 4.5, 'rgba(255,255,255,0.8)');
  }

  signBoard(ctx, 520, 356, 168, 42, B ? 'FROG POND' : 'KOI POND'); // diff: sign text

  // pond
  const pond = ctx.createLinearGradient(0, 392, 0, 600);
  pond.addColorStop(0, '#3aa7b8');
  pond.addColorStop(1, '#1d6f8a');
  ctx.fillStyle = pond;
  ctx.fillRect(0, 392, PANEL_W, 208);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const x = rng() * PANEL_W;
    const y = 404 + rng() * 182;
    ctx.beginPath();
    ctx.ellipse(x, y, range(rng, 16, 44), range(rng, 4, 8), 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  koiFish(ctx, 150, 470, 1.15, 0.25, B ? '#f8fafc' : '#f97316', B ? '#f97316' : '#fff7ed'); // diff
  koiFish(ctx, 420, 452, 0.95, Math.PI - 0.3, '#f8fafc', '#dc2626');
  koiFish(ctx, 250, 548, 1.0, -0.2, '#fbbf24', '#b45309');
  koiFish(ctx, 540, 556, 0.85, Math.PI + 0.4, '#f97316', '#7c2d12');
  koiFish(ctx, 96, 560, 0.8, 0.5, '#f8fafc', '#334155');

  // lily pads and the lotus
  for (const [lx, ly, lr] of [[330, 500, 34], [392, 534, 27], [452, 512, 36], [180, 516, 24], [560, 478, 26]]) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(lx, ly);
    ctx.closePath();
    ctx.fillStyle = '#2e9e5b';
    ctx.fill();
    outline(ctx, 2);
    ctx.strokeStyle = 'rgba(20,80,40,0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const a = 0.8 + i * 1.1;
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(a) * (lr - 4), ly + Math.sin(a) * (lr - 4)); ctx.stroke();
    }
  }
  if (!B) flower(ctx, 452, 500, 19, '#ff8fab', '#ffd94d', 8);        // diff: lotus gone
  flower(ctx, 330, 492, 13, '#ffffff', '#ffd94d', 8);

  if (B) duck(ctx, 378, 428, 1.05, -1);                              // diff: duck swam over
  else duck(ctx, 282, 448, 1.05, 1);

  stoneLantern(ctx, 84, 428, 1.15, !B);                              // diff: lantern unlit
  stone(ctx, 545, 556, 52, 24, '#8d9a94');
  stone(ctx, 500, 574, 38, 18, '#7c8a83');
  if (B) frog(ctx, 545, 532, 1.1);                                   // diff: frog appeared
  for (const rx of [18, 44, 596, 574]) {
    for (let i = 0; i < 5; i++) {
      leaf(ctx, rx + range(rng, -8, 8), 470, range(rng, 60, 104), -Math.PI / 2 + range(rng, -0.3, 0.3), pick(rng, GREENS));
    }
  }
  butterfly(ctx, 250, 170, 0.9, '#38bdf8', '#fff');
  butterfly(ctx, 452, 120, 0.8, '#ef476f', '#fff3b0');
  cornerFraming(ctx, rng, GREENS);
}

const koiPond = {
  id: 'koi-pond',
  name: 'Koi Pond Bridge',
  tagline: 'Eight changes ripple under the bridge.',
  seconds: 170,
  paint: paintKoiPond,
  diffs: [
    { id: 'maple', x: 122, y: 146, r: 66, label: 'The maple crown turned green' },
    { id: 'finial', x: 312, y: 292, r: 38, label: 'The golden bridge finial is gone' },
    { id: 'sign', x: 520, y: 356, r: 52, label: 'The sign now says FROG POND' },
    { id: 'lantern', x: 84, y: 368, r: 48, label: 'The stone lantern went dark' },
    { id: 'duck', x: 330, y: 438, r: 64, label: 'The duck swam to the other side' },
    { id: 'koi', x: 150, y: 470, r: 48, label: 'The orange koi turned white' },
    { id: 'lotus', x: 452, y: 500, r: 42, label: 'The pink lotus vanished' },
    { id: 'frog', x: 545, y: 532, r: 42, label: 'A frog appeared on the rock' },
  ],
};

// ---------------------------------------------------------------- scene 3
function sunflower(ctx, x, y, scale, petalColor) {
  ctx.strokeStyle = '#2e7d46';
  ctx.lineWidth = 6 * scale;
  ctx.beginPath(); ctx.moveTo(x, y + 150 * scale); ctx.quadraticCurveTo(x + 8 * scale, y + 70 * scale, x, y); ctx.stroke();
  leaf(ctx, x, y + 96 * scale, 52 * scale, -0.5, '#3d9957');
  leaf(ctx, x, y + 120 * scale, 46 * scale, Math.PI + 0.6, '#2e7d46');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    blob(ctx, x + Math.cos(a) * 30 * scale, y + Math.sin(a) * 30 * scale, 17 * scale, 9 * scale, petalColor);
  }
  circle(ctx, x, y, 24 * scale, '#6b4423');
  outline(ctx, 2);
  const rng = makeRng(77);
  for (let i = 0; i < 22; i++) {
    const a = rng() * Math.PI * 2;
    const d = rng() * 17 * scale;
    circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 2.4 * scale, '#4a2f16');
  }
}

function wheelbarrow(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  leafCluster(ctx, makeRng(9), 0, -26, 40, 10, GREENS);
  flower(ctx, -24, -38, 11, '#ef476f', '#fff3b0');
  flower(ctx, 22, -42, 12, '#ffd166', '#b45309');
  ctx.beginPath();
  ctx.moveTo(-58, -18); ctx.lineTo(58, -18); ctx.lineTo(38, 22); ctx.lineTo(-38, 22);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  outline(ctx, 2.4);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(-50, -14, 100, 8);
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(38, 16); ctx.lineTo(76, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, 22); ctx.lineTo(-34, 44); ctx.stroke();
  circle(ctx, -52, 38, 15, '#33302a');
  circle(ctx, -52, 38, 6, '#cbd5e1');
  ctx.restore();
}

function paintHerbSpiral(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(3303);
  skyGradient(ctx, '#bfe3f7', '#fdf3d8');
  sun(ctx, 84, 66, 34);
  cloud(ctx, 330, 54, 0.85);
  cloud(ctx, 540, 96, 0.6);
  // picket fence along the back
  ctx.fillStyle = '#e8dcc3';
  for (let x = 6; x < PANEL_W; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 238); ctx.lineTo(x + 11, 222); ctx.lineTo(x + 22, 238); ctx.lineTo(x + 22, 316); ctx.lineTo(x, 316);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 1.4);
  }
  ctx.fillStyle = '#d9c9a8';
  ctx.fillRect(0, 252, PANEL_W, 10);
  ctx.fillRect(0, 292, PANEL_W, 10);
  leafCluster(ctx, rng, 60, 226, 60, 14, GREENS);
  leafCluster(ctx, rng, 560, 230, 56, 12, GREENS);
  flowerBed(ctx, rng, 0, 300, 624, 26, 30, BLOOMS);

  if (!B) sunflower(ctx, 540, 168, 1.0, '#ffd166');                  // diff: sunflower gone
  sunflower(ctx, 452, 196, 0.78, '#f4a261');
  sunflower(ctx, 128, 182, 0.7, '#ffd166');

  if (B) bird(ctx, 296, 226, 0.95, '#e4572e', '#fff1e0', -1);        // diff: bird moved
  else bird(ctx, 212, 226, 0.95, '#e4572e', '#fff1e0');
  butterfly(ctx, 330, 160, 1.0, B ? '#a855f7' : '#f97316', '#fff7ed'); // diff: butterfly colour
  butterfly(ctx, 150, 300, 0.8, '#38bdf8', '#fff');
  bee(ctx, 420, 250, 0.9);
  bee(ctx, 96, 330, 0.85);

  // the spiral: concentric stone-edged herb terraces
  ctx.fillStyle = '#8fbf6f';
  ctx.fillRect(0, 326, PANEL_W, 274);
  const cx = 300;
  const cy = 468;
  const rings = [
    { r: 168, soil: '#7a5230', herb: '#3d9957' },
    { r: 132, soil: '#8a5f36', herb: '#57b06b' },
    { r: 96, soil: '#7a5230', herb: '#2e7d46' },
    { r: 60, soil: '#8a5f36', herb: '#74c69d' },
  ];
  for (const ring of rings) {
    blob(ctx, cx, cy, ring.r, ring.r * 0.62, ring.soil);
    outline(ctx, 2);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      stone(ctx, cx + Math.cos(a) * ring.r, cy + Math.sin(a) * ring.r * 0.62, 12, 8, '#a8b3ac');
    }
  }
  for (const ring of rings) {
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + ring.r;
      const x = cx + Math.cos(a) * (ring.r - 18);
      const y = cy + Math.sin(a) * (ring.r - 18) * 0.62;
      leaf(ctx, x, y, range(rng, 26, 44), range(rng, -2.5, -0.6), ring.herb);
      leaf(ctx, x, y, range(rng, 20, 34), range(rng, -2.2, -0.9), ring.herb);
      if (i % 4 === 0) flower(ctx, x, y - 14, 9, pick(rng, BLOOMS), '#fff3b0');
    }
  }
  pottedPlant(ctx, rng, cx, cy - 6, 1.05, '#c96f4a', '#ef476f');

  signBoard(ctx, 170, 392, 128, 40, B ? 'MINT' : 'BASIL');          // diff: herb label
  signBoard(ctx, 448, 408, 128, 40, 'THYME');
  signBoard(ctx, 300, 566, 150, 40, 'HERBS');

  // tomato trellis on the right
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(492, 452); ctx.lineTo(492, 330);
  ctx.moveTo(586, 452); ctx.lineTo(586, 330);
  ctx.moveTo(492, 356); ctx.lineTo(586, 356);
  ctx.moveTo(492, 404); ctx.lineTo(586, 404);
  ctx.stroke();
  leafCluster(ctx, rng, 539, 392, 58, 20, GREENS);
  for (const [tx, ty] of [[512, 368], [556, 352], [530, 404], [570, 420], [504, 428]]) {
    circle(ctx, tx, ty, 12, B ? '#7fb069' : '#e23b3b');              // diff: tomatoes unripe
    outline(ctx, 1.8);
    circle(ctx, tx - 4, ty - 4, 3.4, 'rgba(255,255,255,0.65)');
  }

  // stacked spare pots on the left (one fewer in the twin)
  pot(ctx, 84, 486, 62, 48, '#c96f4a');
  pot(ctx, 84, 452, 56, 44, '#b85c38');
  if (!B) pot(ctx, 84, 420, 50, 40, '#c96f4a');                      // diff: pot missing
  pottedPlant(ctx, rng, 150, 540, 1.1, '#4361ee', '#ffd166');
  if (B) wateringCan(ctx, 96, 556, 1.2, '#4361ee');                  // diff: can appeared
  wheelbarrow(ctx, 478, 520, 1.05, B ? '#c0392b' : '#2e7d46');       // diff: barrow colour
  cornerFraming(ctx, rng, GREENS);
}

const herbSpiral = {
  id: 'herb-spiral',
  name: 'The Herb Spiral',
  tagline: 'Eight changes sprout in the herb beds.',
  seconds: 170,
  paint: paintHerbSpiral,
  diffs: [
    { id: 'sunflower', x: 540, y: 168, r: 46, label: 'The tall sunflower vanished' },
    { id: 'bird', x: 254, y: 226, r: 58, label: 'The robin hopped along the fence' },
    { id: 'butterfly', x: 330, y: 160, r: 40, label: 'The butterfly turned purple' },
    { id: 'label', x: 170, y: 392, r: 48, label: 'The BASIL label now says MINT' },
    { id: 'tomatoes', x: 539, y: 392, r: 56, label: 'The tomatoes turned green' },
    { id: 'pots', x: 84, y: 436, r: 44, label: 'One stacked pot is missing' },
    { id: 'can', x: 96, y: 556, r: 44, label: 'A blue watering can appeared' },
    { id: 'barrow', x: 478, y: 512, r: 58, label: 'The wheelbarrow turned red' },
  ],
};

// ---------------------------------------------------------------- scene 4
function saguaro(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-26, -270, 52, 270, 26);
  ctx.fill();
  outline(ctx, 2.6);
  // arms
  ctx.beginPath(); ctx.roundRect(-74, -196, 34, 96, 17); ctx.fill(); outline(ctx, 2.4);
  ctx.beginPath(); ctx.roundRect(-74, -128, 58, 30, 15); ctx.fill(); outline(ctx, 2.4);
  ctx.beginPath(); ctx.roundRect(42, -226, 34, 108, 17); ctx.fill(); outline(ctx, 2.4);
  ctx.beginPath(); ctx.roundRect(16, -148, 58, 30, 15); ctx.fill(); outline(ctx, 2.4);
  ctx.strokeStyle = 'rgba(20,70,40,0.45)';
  ctx.lineWidth = 2.4;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath(); ctx.moveTo(dx, -258); ctx.lineTo(dx, -12); ctx.stroke();
  }
  for (const dx of [-57, 59]) {
    ctx.beginPath(); ctx.moveTo(dx, -186); ctx.lineTo(dx, -110); ctx.stroke();
  }
  ctx.restore();
}

function barrelCactus(ctx, x, y, scale, flowerColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  blob(ctx, 0, 0, 40, 44, '#3d9957');
  outline(ctx, 2.4);
  ctx.strokeStyle = 'rgba(20,70,40,0.5)';
  ctx.lineWidth = 2.2;
  for (const dx of [-26, -13, 0, 13, 26]) {
    ctx.beginPath();
    ctx.moveTo(dx * 0.6, -40);
    ctx.quadraticCurveTo(dx * 1.25, 0, dx * 0.6, 40);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f5e6b8';
  ctx.lineWidth = 1.8;
  const rng = makeRng(41);
  for (let i = 0; i < 26; i++) {
    const sx = range(rng, -34, 34);
    const sy = range(rng, -36, 36);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 5, sy - 5); ctx.stroke();
  }
  flower(ctx, 0, -46, 16, flowerColor, '#fff3b0', 8);
  ctx.restore();
}

function lizard(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, 2); ctx.quadraticCurveTo(-46, 12, -62, -6); ctx.stroke();
  blob(ctx, 0, 0, 26, 11, color);
  outline(ctx, 1.8);
  blob(ctx, 28, -3, 13, 9, color);
  outline(ctx, 1.8);
  circle(ctx, 32, -6, 2.6, '#1c1c1c');
  for (const [lx, ly] of [[-14, 9], [14, 9], [-12, -9], [16, -9]]) {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, ly * 0.5); ctx.lineTo(lx + (lx < 0 ? -8 : 8), ly + (ly > 0 ? 8 : -8)); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) circle(ctx, -14 + i * 9, -3, 2.6, 'rgba(255,255,255,0.55)');
  ctx.restore();
}

function paintCactusDome(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(4404);
  skyGradient(ctx, '#ffe3b3', '#fff3d6');
  sun(ctx, 548, 66, 36);
  cloud(ctx, 180, 58, 0.75, 'rgba(255,255,255,0.85)');
  // dunes
  blob(ctx, 110, 470, 300, 110, '#f2cf9a');
  blob(ctx, 540, 490, 320, 120, '#ecc084');
  ctx.fillStyle = '#eebd85';
  ctx.fillRect(0, 470, PANEL_W, 130);
  blob(ctx, 312, 600, 420, 90, '#e5b678');
  glassArch(ctx, PANEL_W, PANEL_H, 'rgba(150,110,60,0.55)');

  signBoard(ctx, 330, 108, 176, 44, B ? 'CACTUS' : 'DESERT');       // diff: sign text
  lantern(ctx, 96, 120, 0.85, '#f59e0b');
  lantern(ctx, 540, 170, 0.75, '#e23b3b');

  saguaro(ctx, 150, 520, 1.18, '#2e8b57');
  if (!B) flower(ctx, 150, 196, 19, '#ff8fab', '#fff3b0', 8);        // diff: crown flower gone
  flower(ctx, 84, 300, 13, '#ffd166', '#b45309', 8);
  flower(ctx, 238, 262, 13, '#ffffff', '#ffd94d', 8);
  if (B) {                                                            // diff: owl in the hollow
    blob(ctx, 150, 372, 21, 26, '#4a3520');
    circle(ctx, 142, 364, 7.5, '#ffd94d');
    circle(ctx, 158, 364, 7.5, '#ffd94d');
    circle(ctx, 142, 364, 3.2, '#1c1c1c');
    circle(ctx, 158, 364, 3.2, '#1c1c1c');
    ctx.beginPath(); ctx.moveTo(146, 374); ctx.lineTo(154, 374); ctx.lineTo(150, 381);
    ctx.closePath(); ctx.fillStyle = '#f59e0b'; ctx.fill();
  } else {
    blob(ctx, 150, 372, 21, 26, '#4a3520');
    blob(ctx, 150, 366, 14, 18, '#33241a');
  }

  // organ-pipe cluster right
  for (const [ox, oh] of [[486, 240], [524, 300], [562, 210], [596, 270]]) {
    ctx.fillStyle = '#3d9957';
    ctx.beginPath();
    ctx.roundRect(ox - 17, 520 - oh, 34, oh, 17);
    ctx.fill();
    outline(ctx, 2.4);
    ctx.strokeStyle = 'rgba(20,70,40,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ox, 528 - oh); ctx.lineTo(ox, 512); ctx.stroke();
  }
  flower(ctx, 524, 214, 14, '#ef476f', '#fff3b0', 8);
  bird(ctx, 452, 300, 0.9, '#b45309', '#fde68a', -1);

  barrelCactus(ctx, 330, 500, 1.05, '#ffd166');
  barrelCactus(ctx, 500, 452, 0.9, B ? '#e93fd8' : '#ffd166');       // diff: barrel bloom colour
  barrelCactus(ctx, 262, 548, 0.72, '#ff8fab');
  // agave rosettes
  for (const [ax, ay] of [[396, 556], [70, 566], [580, 560]]) {
    for (let i = 0; i < 9; i++) {
      leaf(ctx, ax, ay, range(rng, 40, 64), -Math.PI / 2 + (i - 4) * 0.34, pick(rng, ['#5aa897', '#74c6b5', '#3d8b7a']));
    }
  }
  stone(ctx, 430, 502, 58, 26, '#c9a877');
  stone(ctx, 392, 524, 36, 18, '#b8946a');
  if (!B) lizard(ctx, 430, 472, 1.05, '#e07a3f');                     // diff: lizard gone
  if (!B) {                                                           // diff: baby cactus gone
    ctx.fillStyle = '#57b06b';
    ctx.beginPath(); ctx.roundRect(226, 462, 24, 62, 12); ctx.fill();
    outline(ctx, 2.2);
    flower(ctx, 238, 456, 11, '#ffffff', '#ffd94d', 8);
  }
  pottedPlant(ctx, rng, 92, 520, 1.0, B ? '#4361ee' : '#c96f4a', '#ffd166'); // diff: pot colour
  if (B) butterfly(ctx, 520, 120, 1.0, '#38bdf8', '#ffffff');        // diff: extra butterfly
  butterfly(ctx, 300, 210, 0.85, '#f59e0b', '#7c2d12');
  for (let i = 0; i < 18; i++) {
    stone(ctx, rng() * PANEL_W, 520 + rng() * 70, range(rng, 8, 18), range(rng, 5, 9), '#d9b47f');
  }
  flowerBed(ctx, rng, 180, 556, 180, 34, 14, ['#ef476f', '#ffd166', '#ffffff']);
  cornerFraming(ctx, rng, ['#5aa897', '#3d8b7a', '#74c6b5']);
}

const cactusDome = {
  id: 'cactus-dome',
  name: 'The Cactus Dome',
  tagline: 'Eight changes bask in the desert dome.',
  seconds: 160,
  paint: paintCactusDome,
  diffs: [
    { id: 'sign', x: 330, y: 108, r: 52, label: 'The sign now says CACTUS' },
    { id: 'crown', x: 150, y: 196, r: 42, label: 'The saguaro crown flower vanished' },
    { id: 'butterfly', x: 520, y: 120, r: 40, label: 'A blue butterfly arrived' },
    { id: 'owl', x: 150, y: 372, r: 44, label: 'An owl moved into the hollow' },
    { id: 'barrel', x: 500, y: 412, r: 44, label: 'The barrel bloom turned magenta' },
    { id: 'lizard', x: 430, y: 472, r: 50, label: 'The lizard scurried away' },
    { id: 'baby', x: 238, y: 492, r: 44, label: 'The baby cactus is gone' },
    { id: 'pot', x: 92, y: 516, r: 44, label: 'The clay pot turned blue' },
  ],
};

// ---------------------------------------------------------------- scene 5
function fernFrond(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.55, -len * 0.22, len, 0);
  ctx.stroke();
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    const px = len * t;
    const py = -len * 0.22 * 2 * t * (1 - t) * 2 * 0.5;
    const ll = len * 0.3 * (1 - t * 0.75);
    leaf(ctx, px, py, ll, -0.9, color);
    leaf(ctx, px, py, ll, 0.9, color);
  }
  ctx.restore();
}

function paintFernGrotto(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(5505);
  skyGradient(ctx, '#0e3a3f', '#175e52');
  // rock walls
  blob(ctx, 40, 240, 150, 300, '#27555a');
  blob(ctx, 590, 230, 150, 310, '#27555a');
  blob(ctx, 312, 30, 360, 110, '#1d474d');
  for (let i = 0; i < 30; i++) {
    stone(ctx, rng() * PANEL_W, rng() * 300, range(rng, 16, 44), range(rng, 10, 24), 'rgba(90,140,140,0.35)');
  }
  // glowing opening behind the waterfall
  const glow = ctx.createRadialGradient(312, 260, 30, 312, 260, 300);
  glow.addColorStop(0, 'rgba(170,240,220,0.55)');
  glow.addColorStop(1, 'rgba(170,240,220,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PANEL_W, 560);

  // tree hollow with eyes, top right
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.roundRect(472, 56, 104, 226, 40); ctx.fill();
  outline(ctx, 2.4);
  blob(ctx, 524, 142, 27, 34, '#17100a');
  if (!B) {                                                           // diff: eyes gone
    circle(ctx, 514, 136, 6.5, '#ffd94d');
    circle(ctx, 534, 136, 6.5, '#ffd94d');
    circle(ctx, 514, 136, 2.8, '#1c1c1c');
    circle(ctx, 534, 136, 2.8, '#1c1c1c');
  }
  leafCluster(ctx, rng, 524, 56, 66, 14, ['#1d6f5a', '#2e8b6e', '#175e52']);

  signBoard(ctx, 312, 104, 176, 44, B ? 'FERNS' : 'GROTTO', '#4a3520'); // diff: sign text
  lantern(ctx, 120, 150, 0.9, '#f59e0b');
  lantern(ctx, 540, 380, 0.95, B ? '#6b7280' : '#e23b3b', !B);                        // diff: lantern unlit

  // waterfall
  const fall = ctx.createLinearGradient(0, 150, 0, 520);
  fall.addColorStop(0, 'rgba(190,240,250,0.95)');
  fall.addColorStop(1, 'rgba(110,200,225,0.9)');
  ctx.fillStyle = fall;
  ctx.beginPath();
  ctx.moveTo(258, 150); ctx.lineTo(366, 150); ctx.lineTo(388, 512); ctx.lineTo(236, 512);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = 268 + i * 11;
    ctx.beginPath();
    ctx.moveTo(x, 158);
    ctx.quadraticCurveTo(x + range(rng, -8, 8), 330, x + range(rng, -14, 14), 506);
    ctx.stroke();
  }
  stone(ctx, 240, 180, 52, 30, '#35666b');
  stone(ctx, 392, 180, 52, 30, '#35666b');
  leafCluster(ctx, rng, 206, 176, 42, 11, ['#2e8b6e', '#57b06b', '#1d6f5a']);
  leafCluster(ctx, rng, 418, 176, 42, 11, ['#2e8b6e', '#57b06b', '#1d6f5a']);

  // pool
  blob(ctx, 312, 548, 300, 62, '#1d7a8c');
  blob(ctx, 312, 536, 262, 46, '#2a9db8');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(80 + rng() * 460, 512 + rng() * 66, range(rng, 18, 46), 5, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  blob(ctx, 312, 514, 120, 18, 'rgba(255,255,255,0.55)');
  if (!B) {                                                           // diff: pool fish gone
    blob(ctx, 330, 548, 30, 12, '#f97316');
    outline(ctx, 1.8);
    ctx.beginPath(); ctx.moveTo(302, 548); ctx.lineTo(284, 536); ctx.lineTo(284, 560);
    ctx.closePath(); ctx.fillStyle = '#f97316'; ctx.fill(); outline(ctx, 1.6);
    circle(ctx, 350, 544, 3, '#1c1c1c');
  }
  frog(ctx, 176, 556, 1.15, B ? '#38bdf8' : '#4caf50');               // diff: frog colour
  stone(ctx, 176, 576, 54, 18, '#35666b');
  stone(ctx, 472, 566, 62, 20, '#35666b');

  // ferns everywhere
  for (const [fx, fy, s] of [[70, 470, 1.2], [130, 520, 1.0], [520, 500, 1.15], [566, 430, 0.95],
    [60, 340, 0.9], [210, 440, 0.85], [430, 440, 0.85], [96, 250, 0.8]]) {
    for (let i = 0; i < 6; i++) {
      fernFrond(ctx, fx, fy, 92 * s, -Math.PI / 2 + (i - 2.5) * 0.42, pick(rng, ['#2e8b6e', '#3da97e', '#57b06b']));
    }
  }
  if (B) {                                                            // diff: berry fern appeared
    for (let i = 0; i < 5; i++) fernFrond(ctx, 96, 300, 86, -Math.PI / 2 + (i - 2) * 0.4, '#7fb069');
    for (const [bx, by] of [[66, 252], [92, 236], [120, 250], [80, 272], [110, 274]]) {
      circle(ctx, bx, by, 8, '#e23b3b');
      outline(ctx, 1.6);
      circle(ctx, bx - 2, by - 3, 2.4, 'rgba(255,255,255,0.8)');
    }
  }
  // glowing mushrooms
  mushroom(ctx, 104, 500, 1.15, B ? '#e93fd8' : '#2dd4bf');           // diff: mushroom colour
  mushroom(ctx, 146, 512, 0.85, B ? '#e93fd8' : '#2dd4bf');
  mushroom(ctx, 70, 516, 0.7, '#f59e0b');
  mushroom(ctx, 520, 540, 1.0, '#c77dff');
  mushroom(ctx, 562, 552, 0.75, '#2dd4bf');
  if (!B) butterfly(ctx, 428, 300, 1.0, '#f8fafc', '#94a3b8');        // diff: white moth gone
  butterfly(ctx, 180, 330, 0.85, '#7dd3fc', '#ffffff');
  // fireflies
  for (let i = 0; i < 34; i++) {
    const x = rng() * PANEL_W;
    const y = 90 + rng() * 420;
    circle(ctx, x, y, range(rng, 2, 4), 'rgba(255,240,160,0.9)');
  }
  if (B) {                                                            // diff: giant firefly arrived
    const halo = ctx.createRadialGradient(472, 206, 4, 472, 206, 44);
    halo.addColorStop(0, 'rgba(255,240,160,0.8)');
    halo.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(428, 162, 88, 88);
    bee(ctx, 472, 206, 1.5);
  }
  cornerFraming(ctx, rng, ['#1d6f5a', '#2e8b6e', '#175e52']);
}

const fernGrotto = {
  id: 'fern-grotto',
  name: 'The Fern Grotto',
  tagline: 'Nine changes glow in the grotto dark.',
  seconds: 150,
  paint: paintFernGrotto,
  diffs: [
    { id: 'sign', x: 312, y: 104, r: 52, label: 'The sign now says FERNS' },
    { id: 'eyes', x: 524, y: 140, r: 44, label: 'The hollow eyes vanished' },
    { id: 'firefly', x: 472, y: 206, r: 44, label: 'A giant firefly arrived' },
    { id: 'berries', x: 94, y: 262, r: 50, label: 'A red-berry fern appeared' },
    { id: 'moth', x: 428, y: 300, r: 42, label: 'The white moth is gone' },
    { id: 'lantern', x: 540, y: 380, r: 46, label: 'The red lantern went dark' },
    { id: 'mushrooms', x: 108, y: 478, r: 48, label: 'The mushrooms turned pink' },
    { id: 'fish', x: 324, y: 548, r: 46, label: 'The pool fish vanished' },
    { id: 'frog', x: 176, y: 556, r: 44, label: 'The frog turned blue' },
  ],
};

// ---------------------------------------------------------------- scene 6
function beehive(ctx, x, y, scale, boxColor, roofColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-44, 58, 12, 26);
  ctx.fillRect(32, 58, 12, 26);
  for (let i = 0; i < 3; i++) {
    const by = 14 - i * 40;
    ctx.fillStyle = boxColor;
    ctx.beginPath(); ctx.roundRect(-56, by, 112, 40, 5); ctx.fill();
    outline(ctx, 2.4);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(-56, by + 30, 112, 7);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath(); ctx.roundRect(-16, by + 14, 32, 9, 4); ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-66, -104); ctx.lineTo(0, -140); ctx.lineTo(66, -104);
  ctx.closePath();
  ctx.fillStyle = roofColor;
  ctx.fill();
  outline(ctx, 2.4);
  ctx.restore();
}

function sittingCat(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(18, 26); ctx.quadraticCurveTo(52, 30, 48, -6); ctx.stroke();
  blob(ctx, 0, 8, 24, 30, color);
  outline(ctx, 2);
  blob(ctx, 0, 16, 13, 18, 'rgba(255,255,255,0.35)');
  circle(ctx, 0, -30, 19, color);
  outline(ctx, 2);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 15, -42); ctx.lineTo(side * 19, -62); ctx.lineTo(side * 4, -48);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    outline(ctx, 1.8);
  }
  circle(ctx, -7, -32, 3, '#ffd94d');
  circle(ctx, 7, -32, 3, '#ffd94d');
  circle(ctx, -7, -32, 1.4, '#1c1c1c');
  circle(ctx, 7, -32, 1.4, '#1c1c1c');
  blob(ctx, 0, -24, 3.4, 2.4, '#ef476f');
  ctx.restore();
}

function paintRooftopApiary(ctx, variant) {
  const B = variant === 'B';
  const rng = makeRng(6606);
  skyGradient(ctx, '#ffb37a', '#ffe9c9');
  sun(ctx, 92, 84, 36);
  cloud(ctx, 300, 60, 0.8, 'rgba(255,244,230,0.95)');
  cloud(ctx, 520, 110, 0.65, 'rgba(255,244,230,0.9)');
  // city skyline
  const towers = [[0, 210, 62], [66, 160, 54], [124, 240, 70], [198, 180, 52], [254, 226, 64],
    [322, 150, 56], [382, 214, 68], [454, 172, 54], [512, 232, 62], [578, 186, 46]];
  for (const [tx, th, tw] of towers) {
    ctx.fillStyle = '#8c6a8a';
    ctx.fillRect(tx, 392 - th, tw, th);
    ctx.fillStyle = '#ffd98a';
    for (let wy = 392 - th + 14; wy < 372; wy += 24) {
      for (let wx = tx + 9; wx < tx + tw - 12; wx += 20) {
        if (rng() > 0.45) ctx.fillRect(wx, wy, 10, 13);
      }
    }
  }
  // rooftop deck
  ctx.fillStyle = '#b07a4f';
  ctx.fillRect(0, 392, PANEL_W, 208);
  ctx.strokeStyle = 'rgba(90,55,25,0.45)';
  ctx.lineWidth = 2;
  for (let y = 416; y < 600; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  ctx.fillStyle = '#8a5a38';
  ctx.fillRect(0, 384, PANEL_W, 14);

  // pergola posts and vine
  for (const px of [206, 418]) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(px - 8, 128, 16, 264);
    outline(ctx, 2);
  }
  ctx.fillRect(178, 112, 268, 15);
  outline(ctx, 2);
  leafCluster(ctx, rng, 250, 112, 70, 16, GREENS);
  leafCluster(ctx, rng, 386, 108, 62, 14, GREENS);
  flower(ctx, 222, 128, 12, '#c77dff', '#fff3b0');
  flower(ctx, 408, 124, 12, '#ef476f', '#fff3b0');
  signBoard(ctx, 312, 168, 168, 44, B ? 'BEES!' : 'HONEY');          // diff: sign text
  // string lights
  ctx.strokeStyle = 'rgba(90,55,25,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(206, 140); ctx.quadraticCurveTo(312, 196, 418, 140); ctx.stroke();
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const x = 206 + t * 212;
    const y = 140 + Math.sin(t * Math.PI) * 28;
    circle(ctx, x, y + 9, 6.5, pick(rng, ['#ffd94d', '#ff8fab', '#7dd3fc']));
    outline(ctx, 1.4);
  }

  if (B) {                                                            // diff: kite appeared
    ctx.save();
    ctx.translate(120, 108);
    ctx.rotate(0.35);
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(30, 0); ctx.lineTo(0, 52); ctx.lineTo(-30, 0);
    ctx.closePath();
    ctx.fillStyle = '#e23b3b';
    ctx.fill();
    outline(ctx, 2.2);
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, 52); ctx.moveTo(-30, 0); ctx.lineTo(30, 0);
    ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,55,25,0.6)';
    ctx.beginPath(); ctx.moveTo(128, 156); ctx.quadraticCurveTo(170, 230, 150, 320); ctx.stroke();
  }
  if (B) bird(ctx, 286, 96, 1.0, '#94a3b8', '#f1f5f9', -1);          // diff: pigeon moved
  else bird(ctx, 196, 96, 1.0, '#94a3b8', '#f1f5f9');
  if (!B) sittingCat(ctx, 92, 344, 1.15, '#4a4a55');                  // diff: cat gone

  // clothesline with shirts, top right
  ctx.strokeStyle = 'rgba(90,55,25,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(448, 132); ctx.quadraticCurveTo(536, 158, 620, 126); ctx.stroke();
  const shirt = (x, y, color) => {
    ctx.beginPath();
    ctx.moveTo(x - 20, y); ctx.lineTo(x - 34, y + 16); ctx.lineTo(x - 22, y + 26);
    ctx.lineTo(x - 22, y + 58); ctx.lineTo(x + 22, y + 58); ctx.lineTo(x + 22, y + 26);
    ctx.lineTo(x + 34, y + 16); ctx.lineTo(x + 20, y);
    ctx.quadraticCurveTo(x, y + 12, x - 20, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    outline(ctx, 2);
  };
  shirt(492, 140, B ? '#4361ee' : '#e23b3b');                         // diff: shirt colour
  shirt(566, 134, '#f8fafc');

  beehive(ctx, 150, 472, 1.12, B ? '#a7e8bd' : '#f7c948', '#c96f4a'); // diff: hive colour
  beehive(ctx, 330, 486, 0.92, '#f2e3c6', '#2a9d8f');
  beehive(ctx, 492, 476, 1.02, '#ffd9a0', '#a63d2a');
  for (let i = 0; i < 12; i++) {
    bee(ctx, 90 + rng() * 460, 240 + rng() * 170, range(rng, 0.55, 0.85));
  }
  if (B) bee(ctx, 404, 252, 1.7);                                     // diff: giant bee arrived

  sunflower(ctx, 552, 356, 0.92, B ? '#e4572e' : '#ffd166');          // diff: sunflower colour
  sunflower(ctx, 66, 452, 0.66, '#ffd166');
  // long flower planter along the front
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(196, 548, 280, 40);
  outline(ctx, 2.4);
  for (let i = 0; i < 9; i++) {
    const fx = 222 + i * 29;
    leaf(ctx, fx, 548, 34, -1.9, '#3d9957');
    leaf(ctx, fx, 548, 34, -1.2, '#2e7d46');
    flower(ctx, fx, 528, 14, B ? '#c77dff' : '#ef476f', '#fff3b0');  // diff: planter blooms
  }
  pottedPlant(ctx, rng, 96, 562, 1.1, '#2a9d8f', '#ffffff');
  if (!B) wateringCan(ctx, 560, 548, 1.2, '#c0392b');                 // diff: can gone
  butterfly(ctx, 250, 300, 0.9, '#f59e0b', '#7c2d12');
  cornerFraming(ctx, rng, GREENS);
}

const rooftopApiary = {
  id: 'rooftop-apiary',
  name: 'The Rooftop Apiary',
  tagline: 'Ten changes buzz over the rooftops.',
  seconds: 150,
  paint: paintRooftopApiary,
  diffs: [
    { id: 'kite', x: 120, y: 108, r: 48, label: 'A red kite appeared' },
    { id: 'pigeon', x: 241, y: 96, r: 58, label: 'The pigeon shuffled along the beam' },
    { id: 'shirt', x: 492, y: 168, r: 44, label: 'The red shirt turned blue' },
    { id: 'sign', x: 312, y: 168, r: 52, label: 'The sign now says BEES!' },
    { id: 'bee', x: 404, y: 252, r: 44, label: 'A giant bee arrived' },
    { id: 'cat', x: 92, y: 330, r: 50, label: 'The rooftop cat vanished' },
    { id: 'sunflower', x: 552, y: 356, r: 48, label: 'The sunflower turned orange-red' },
    { id: 'hive', x: 150, y: 430, r: 60, label: 'The yellow hive turned mint' },
    { id: 'planter', x: 336, y: 532, r: 62, label: 'The planter blooms turned purple' },
    { id: 'can', x: 560, y: 548, r: 46, label: 'The red watering can is gone' },
  ],
};

export const SCENES = [orchidHouse, koiPond, herbSpiral, cactusDome, fernGrotto, rooftopApiary];
