// Seeded pseudo-random numbers, so every glasshouse scene paints identically
// on both twin panels and in every screenshot render.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function intRange(rng, lo, hi) {
  return Math.floor(range(rng, lo, hi + 1));
}
