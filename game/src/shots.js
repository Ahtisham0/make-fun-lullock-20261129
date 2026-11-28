// Shot staging: the three screenshots are real renders of the real game,
// staged deterministically from a fresh session — no editing, no compositing.
//   ?shot=start    — the bright opening, first petal loose, nothing settled
//   ?shot=dimmed   — five petals home, the night dimmed and quieted, one turning
//   ?shot=breathing — the closing cue, mid-breath, all petals home
// Any other value (or none) plays the game normally from the title screen.

import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS, PETAL_COUNT } from './config.js';
import { angleDifference } from './puzzle.js';

/** Stage `session` into the named scene and return its phase. */
export function stageShot(name, session) {
  const { puzzle } = session;
  if (name === 'dimmed') {
    settleQuietly(puzzle, 5);
    puzzle.current.angle = puzzle.current.target + 24;
    session.phase = 'play';
    return;
  }
  if (name === 'breathing') {
    settleQuietly(puzzle, PETAL_COUNT);
    session.phase = 'breathing';
    // Midway through the second breath's slow inhale, circle grown.
    session.breath = {
      number: 2,
      total: 4,
      word: 'breathe in…',
      progress: 0.55,
      elapsedInPhase: BREATH_IN_SECONDS * 0.55,
      phaseName: 'in',
    };
    return;
  }
  // start (and the default): a fresh session, first petal turned a little.
  puzzle.reset();
  puzzle.current.angle = puzzle.current.target + 38;
  session.phase = 'play';
}

/** Settle `count` petals by turning each one home first, as a player would. */
function settleQuietly(puzzle, count) {
  puzzle.reset();
  for (let settled = 0; settled < count; settled += 1) {
    // Turn the loose petal home in small gentle steps, then settle it.
    while (Math.abs(angleDifference(puzzle.current.angle, puzzle.current.target)) > 1) {
      const diff = angleDifference(puzzle.current.angle, puzzle.current.target);
      puzzle.current.angle += Math.sign(diff) * Math.min(3, Math.abs(diff));
    }
    puzzle.settle();
  }
}
