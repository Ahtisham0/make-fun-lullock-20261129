// A tiny seeded random generator, so a screenshot seed always stages the
// same night: the same stars, the same starting angles, the same frame.

/** Mulberry32: a small deterministic generator from an integer seed. */
export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Read a `?seed=` query value, falling back to the default seed. */
export function seedFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const raw = Number.parseInt(params.get('seed') ?? '', 10);
  return Number.isFinite(raw) ? raw : 7;
}
