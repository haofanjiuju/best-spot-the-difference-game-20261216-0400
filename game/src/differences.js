// Pure spot-the-difference logic: hit-testing clicks against a scene's
// difference list, counting what remains, and grading a finished hunt.
// Kept free of DOM code so the node test suite can exercise it directly.

export function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

// The nearest still-unfound difference whose ring contains the point,
// or null when the click missed everything (or only hit a found ring).
export function hitTest(scene, x, y, foundIds) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (foundIds.has(diff.id)) continue;
    const d = distance(x, y, diff.x, diff.y);
    if (d <= diff.r && d < bestDist) {
      best = diff;
      bestDist = d;
    }
  }
  return best;
}

export function foundCount(scene, foundIds) {
  return scene.diffs.filter((d) => foundIds.has(d.id)).length;
}

export function remainingCount(scene, foundIds) {
  return scene.diffs.length - foundCount(scene, foundIds);
}

export function isComplete(scene, foundIds) {
  return remainingCount(scene, foundIds) === 0;
}

// A hint always points at a difference that is still hiding.
export function pickHint(scene, foundIds, rng) {
  const hiding = scene.diffs.filter((d) => !foundIds.has(d.id));
  if (hiding.length === 0) return null;
  return hiding[Math.floor(rng() * hiding.length) % hiding.length];
}

// Stars: a clean, quick hunt earns three; mistakes and hints cost stars.
export function starsFor({ mistakes, hintsUsed, secondsLeft, timed }) {
  let stars = 3;
  if (mistakes >= 3 || hintsUsed >= 2) stars -= 1;
  if (mistakes >= 7 || hintsUsed >= 3) stars -= 1;
  if (timed && secondsLeft <= 0) stars = Math.min(stars, 1);
  return Math.max(1, stars);
}

// Points for one find: base value, a combo multiplier for quick chains,
// and a small bonus for the last, hardest-to-spot differences.
export function pointsForFind(combo, remainingBefore) {
  const base = 100 + combo * 25;
  return remainingBefore <= 2 ? base + 50 : base;
}

export const WRONG_CLICK_PENALTY = 50;
export const WRONG_CLICK_SECONDS = 5;
export const HINTS_PER_SCENE = 3;
export const COMBO_WINDOW_MS = 6000;
