// Lullock configuration: every number that sets the mood of the wind-down.
// One session is a single slow puzzle of PETAL_COUNT petals around the moon.
// Each settled petal dims the scene and quiets the sound one step, so the
// night deepens gradually and never jumps.

export const PETAL_COUNT = 8;

/** Degrees of slack when a petal is close enough to its slot to settle. */
export const SETTLE_TOLERANCE_DEG = 7;

/** Slowest and fastest turning speed, degrees per second. Gentle on purpose. */
export const TURN_SPEED_MIN_DEG = 12;
export const TURN_SPEED_MAX_DEG = 46;

/** How much of the light remains once every petal is home. */
export const FINAL_BRIGHTNESS = 0.42;

/** How much of the sound remains once every petal is home. */
export const FINAL_VOLUME = 0.3;

/** Canvas size the scene is drawn at (the page scales it to fit). */
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

/** Centre of the moon ring, and the ring's inner and outer radii. */
export const RING = { x: 640, y: 372, inner: 168, outer: 296 };

/** Breathing cue: slow breaths in and out, four of them, then goodnight. */
export const BREATHS = 4;
export const BREATH_IN_SECONDS = 4;
export const BREATH_HOLD_SECONDS = 1.5;
export const BREATH_OUT_SECONDS = 6;

/** Calm low-contrast palette: dusty dusk tones that stay readable as they darken. */
export const PALETTE = {
  skyTop: '#2b2f55',
  skyMid: '#23264a',
  skyBottom: '#3a2f52',
  hillFar: '#1d2040',
  hillNear: '#171a33',
  moon: '#efe6c8',
  moonGlow: 'rgba(239, 230, 200, 0.16)',
  ring: 'rgba(207, 211, 232, 0.30)',
  slot: 'rgba(207, 211, 232, 0.16)',
  text: '#d8dcea',
  textDim: '#9aa0bd',
  hint: '#b9bed6',
};

/** One soft colour per petal, muted so nothing ever shouts. */
export const PETAL_HUES = [
  '#c9a3b8', // dusty rose
  '#a8b8a0', // sage
  '#a9a8cc', // lavender
  '#cbb28a', // warm amber
  '#93b5b0', // soft teal
  '#cfa08e', // peach
  '#9fb2d4', // quiet sky
  '#bfa8d8', // lilac
];

/** The small mark each petal carries, so its slot can be recognised at a glance. */
export const PETAL_MARKS = [
  'crescent', 'star', 'droplet', 'leaf', 'wave', 'dot', 'spiral', 'feather',
];
