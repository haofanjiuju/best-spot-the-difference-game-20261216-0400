// Procedural painting primitives: every plant, pot, bird and lantern in the
// glasshouse is drawn with these small canvas helpers. No image assets at all.

import { range, pick } from './rng.js';

export const INK = 'rgba(24,42,30,0.55)';

export function outline(ctx, width = 2) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function blob(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  blob(ctx, x, y, r, r, color);
}

export function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,50,26,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

export function leafCluster(ctx, rng, x, y, spread, count, palette) {
  for (let i = 0; i < count; i++) {
    const a = range(rng, -Math.PI, Math.PI);
    const d = range(rng, 0, spread);
    leaf(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7,
      range(rng, 26, 58), range(rng, -2.6, -0.4), pick(rng, palette));
  }
}

export function flower(ctx, x, y, r, petal, center, petals = 6) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    blob(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.44, petal);
  }
  circle(ctx, x, y, r * 0.42, center);
  circle(ctx, x - r * 0.12, y - r * 0.12, r * 0.14, 'rgba(255,255,255,0.65)');
}

export function flowerBed(ctx, rng, x, y, w, h, count, palette) {
  for (let i = 0; i < count; i++) {
    const fx = x + rng() * w;
    const fy = y + rng() * h;
    leaf(ctx, fx, fy + 8, range(rng, 16, 30), range(rng, -2.4, -0.7), pick(rng, ['#2e7d46', '#3d9957', '#256b3a']));
    flower(ctx, fx, fy, range(rng, 7, 13), pick(rng, palette), '#ffd94d');
  }
}

export function pot(ctx, x, y, w, h, color, rimColor) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h);
  ctx.lineTo(x - w * 0.36, y + h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  outline(ctx, 2);
  ctx.fillStyle = rimColor || color;
  ctx.fillRect(x - w / 2 - 4, y - 9, w + 8, 12);
  ctx.strokeRect(x - w / 2 - 4, y - 9, w + 8, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x - w * 0.34, y + 6, w * 0.16, h - 12);
}

export function pottedPlant(ctx, rng, x, y, scale, potColor, flowerColor, leafPalette) {
  const greens = leafPalette || ['#2e7d46', '#3d9957', '#57b06b', '#256b3a'];
  for (let i = 0; i < 7; i++) {
    leaf(ctx, x, y - 4, range(rng, 34, 62) * scale, range(rng, -2.5, -0.6), pick(rng, greens));
  }
  if (flowerColor) {
    flower(ctx, x - 16 * scale, y - 34 * scale, 13 * scale, flowerColor, '#fff3b0');
    flower(ctx, x + 15 * scale, y - 44 * scale, 15 * scale, flowerColor, '#fff3b0');
    flower(ctx, x + 2 * scale, y - 22 * scale, 11 * scale, flowerColor, '#fff3b0');
  }
  pot(ctx, x, y, 52 * scale, 44 * scale, potColor);
}

export function butterfly(ctx, x, y, scale, wingColor, spotColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 13, -8, 15, 10, side * -0.6, 0, Math.PI * 2);
    ctx.fillStyle = wingColor;
    ctx.fill();
    outline(ctx, 1.6);
    ctx.beginPath();
    ctx.ellipse(side * 11, 8, 12, 8, side * 0.7, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 1.6);
    circle(ctx, side * 14, -8, 4, spotColor);
    circle(ctx, side * 10, 8, 3, spotColor);
  }
  blob(ctx, 0, 0, 4, 15, '#33241a');
  circle(ctx, 0, -16, 5, '#33241a');
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -18); ctx.quadraticCurveTo(-10, -30, -15, -28);
  ctx.moveTo(0, -18); ctx.quadraticCurveTo(10, -30, 15, -28);
  ctx.stroke();
  ctx.restore();
}

export function bird(ctx, x, y, scale, bodyColor, bellyColor, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  // tail
  ctx.beginPath();
  ctx.moveTo(-14, 2); ctx.lineTo(-34, 14); ctx.lineTo(-30, 20); ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  outline(ctx, 1.6);
  blob(ctx, 0, 0, 21, 15, bodyColor);
  outline(ctx, 1.8);
  blob(ctx, 6, 6, 13, 9, bellyColor);
  // wing
  ctx.beginPath();
  ctx.ellipse(-3, -2, 13, 8, -0.45, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fill();
  circle(ctx, 17, -11, 11, bodyColor);
  outline(ctx, 1.8);
  circle(ctx, 20, -13, 2.6, '#1c1c1c');
  circle(ctx, 21, -14, 0.9, '#fff');
  ctx.beginPath();
  ctx.moveTo(27, -11); ctx.lineTo(38, -7); ctx.lineTo(27, -4);
  ctx.closePath();
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
  outline(ctx, 1.2);
  ctx.strokeStyle = '#7c4a21';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 14); ctx.lineTo(-2, 22);
  ctx.moveTo(6, 14); ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();
}

export function lantern(ctx, x, y, scale, color, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -46); ctx.lineTo(0, -22);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-52, -52, 104, 104);
  }
  blob(ctx, 0, 0, 24, 27, color);
  outline(ctx, 2);
  ctx.strokeStyle = 'rgba(90,40,20,0.45)';
  ctx.lineWidth = 1.6;
  for (const dx of [-15, -7, 0, 7, 15]) {
    ctx.beginPath();
    ctx.moveTo(dx * 0.55, -25);
    ctx.quadraticCurveTo(dx * 1.25, 0, dx * 0.55, 25);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-11, -30, 22, 7);
  ctx.fillRect(-11, 23, 22, 7);
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 30); ctx.lineTo(0, 44);
  ctx.stroke();
  ctx.restore();
}

export function signBoard(ctx, x, y, w, h, text, boardColor = '#7c4a21', textColor = '#fff7e0') {
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(x - 4, y + h / 2, 8, 34);
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 7);
  ctx.fillStyle = boardColor;
  ctx.fill();
  outline(ctx, 2.4);
  ctx.strokeStyle = 'rgba(255,247,224,0.5)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10);
  ctx.fillStyle = textColor;
  ctx.font = `800 ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function wateringCan(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-20, -16); ctx.lineTo(20, -16); ctx.lineTo(16, 20); ctx.lineTo(-16, 20);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  outline(ctx, 2);
  // spout
  ctx.beginPath();
  ctx.moveTo(-18, 6); ctx.lineTo(-44, -14); ctx.lineTo(-38, -20); ctx.lineTo(-14, -4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 2);
  blob(ctx, -43, -18, 8, 5, color);
  // handle
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(24, 0, 14, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(-14, -12, 7, 28);
  ctx.restore();
}

export function bee(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  blob(ctx, -4, -11, 10, 6, 'rgba(220,240,255,0.85)');
  blob(ctx, 7, -12, 9, 5, 'rgba(220,240,255,0.7)');
  blob(ctx, 0, 0, 15, 11, '#f7c948');
  outline(ctx, 1.6);
  ctx.fillStyle = '#33241a';
  ctx.fillRect(-7, -10, 5, 20);
  ctx.fillRect(3, -11, 5, 22);
  circle(ctx, 14, -2, 2.2, '#1c1c1c');
  ctx.restore();
}

export function frog(ctx, x, y, scale, color = '#4caf50') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  blob(ctx, 0, 4, 20, 13, color);
  outline(ctx, 1.8);
  blob(ctx, 0, 10, 12, 7, '#d9f2c2');
  for (const dx of [-10, 10]) {
    circle(ctx, dx, -8, 7, color);
    circle(ctx, dx, -9, 4.4, '#fff');
    circle(ctx, dx, -9, 2.2, '#1c1c1c');
  }
  ctx.strokeStyle = '#256b3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0.25, Math.PI - 0.25);
  ctx.stroke();
  blob(ctx, -19, 12, 9, 5, color);
  blob(ctx, 19, 12, 9, 5, color);
  ctx.restore();
}

export function mushroom(ctx, x, y, scale, capColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f3e5cf';
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(-5, -20); ctx.lineTo(5, -20); ctx.lineTo(7, 0);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 1.6);
  ctx.beginPath();
  ctx.arc(0, -18, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = capColor;
  ctx.fill();
  outline(ctx, 1.8);
  circle(ctx, -9, -27, 3.4, 'rgba(255,255,255,0.9)');
  circle(ctx, 6, -33, 4.2, 'rgba(255,255,255,0.9)');
  circle(ctx, 12, -23, 2.6, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

export function stone(ctx, x, y, rx, ry, color = '#9aa5a1') {
  blob(ctx, x, y, rx, ry, color);
  outline(ctx, 1.8);
  blob(ctx, x - rx * 0.3, y - ry * 0.35, rx * 0.42, ry * 0.3, 'rgba(255,255,255,0.35)');
}

export function glassArch(ctx, w, h, frameColor) {
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    const x = (w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x, 130);
    ctx.quadraticCurveTo(x, 18, w / 2, 12);
    ctx.stroke();
  }
  for (const y of [70, 130, 210]) {
    ctx.beginPath();
    ctx.moveTo(0, y + 60);
    ctx.quadraticCurveTo(w / 2, y - 70, w, y + 60);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(60, 0); ctx.lineTo(190, 0); ctx.lineTo(70, h); ctx.lineTo(0, h); ctx.lineTo(0, 160);
  ctx.closePath();
  ctx.fill();
}

export function hangingBasket(ctx, rng, x, y, flowerColor) {
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y - 74); ctx.lineTo(x - 30, y);
  ctx.moveTo(x, y - 74); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 74); ctx.lineTo(x, y);
  ctx.stroke();
  leafCluster(ctx, rng, x, y - 8, 34, 9, ['#2e7d46', '#57b06b', '#3d9957']);
  flower(ctx, x - 22, y - 14, 11, flowerColor, '#fff3b0');
  flower(ctx, x + 20, y - 18, 12, flowerColor, '#fff3b0');
  flower(ctx, x, y - 30, 10, flowerColor, '#fff3b0');
  ctx.beginPath();
  ctx.arc(x, y, 34, 0.15, Math.PI - 0.15);
  ctx.closePath();
  ctx.fillStyle = '#8a5a2b';
  ctx.fill();
  outline(ctx, 2);
  for (let i = -2; i <= 2; i++) {
    leaf(ctx, x + i * 13, y + 26, 30, Math.PI / 2 + i * 0.28, '#3d9957');
  }
}

export function treeCanopy(ctx, rng, x, y, r, palette) {
  for (let i = 0; i < 16; i++) {
    const a = rng() * Math.PI * 2;
    const d = rng() * r * 0.72;
    circle(ctx, x + Math.cos(a) * d + 7, y + Math.sin(a) * d * 0.72 + 9,
      range(rng, r * 0.26, r * 0.44), 'rgba(60,30,20,0.28)');
  }
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2;
    const d = rng() * r * 0.78;
    circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72,
      range(rng, r * 0.24, r * 0.42), pick(rng, palette));
  }
  for (let i = 0; i < 10; i++) {
    leaf(ctx, x + range(rng, -r, r), y + range(rng, -r * 0.6, r * 0.6),
      range(rng, 24, 44), range(rng, -2.8, -0.3), pick(rng, palette));
  }
}

export function sun(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
  glow.addColorStop(0, 'rgba(255,220,110,0.75)');
  glow.addColorStop(1, 'rgba(255,220,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  circle(ctx, x, y, r, '#ffd94d');
  outline(ctx, 2.4);
  circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.34, 'rgba(255,255,255,0.55)');
}

export function cloud(ctx, x, y, scale, color = 'rgba(255,255,255,0.92)') {
  blob(ctx, x, y, 44 * scale, 20 * scale, color);
  blob(ctx, x - 30 * scale, y + 6 * scale, 30 * scale, 15 * scale, color);
  blob(ctx, x + 32 * scale, y + 6 * scale, 32 * scale, 16 * scale, color);
  blob(ctx, x + 4 * scale, y - 14 * scale, 28 * scale, 18 * scale, color);
}
