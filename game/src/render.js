// LullockRenderer: everything the player sees of the puzzle itself — the
// ring of slots around the moon, each petal with its small mark, the loose
// petal turning in the middle, the quiet progress dots, and the closing
// breathing cue. The sky behind it is NightSky's job.

import {
  BREATH_HOLD_SECONDS,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PALETTE,
  PETAL_COUNT,
  PETAL_HUES,
  PETAL_MARKS,
  RING,
} from './config.js';
import { shade } from './sky.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/** A petal is a soft teardrop pointing away from the ring's centre. */
export class LullockRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  /** Draw one whole frame for the given session state. */
  drawFrame(state) {
    const { ctx } = this;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    state.sky.draw(ctx, state.brightness, state.puzzle.settledCount);
    if (state.phase === 'title') {
      this.drawTitle(ctx, state.brightness);
      return;
    }
    this.drawRing(ctx, state);
    if (state.phase === 'play') this.drawLoosePetal(ctx, state);
    this.drawProgressDots(ctx, state);
    this.drawCaption(ctx, state);
    if (state.phase === 'breathing') this.drawBreathing(ctx, state);
    if (state.phase === 'goodnight') this.drawGoodnight(ctx, state.brightness);
    this.drawVignette(ctx, state.brightness);
  }

  drawTitle(ctx, brightness) {
    ctx.save();
    ctx.globalAlpha = 0.4 + 0.6 * brightness;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '52px Georgia, serif';
    ctx.fillText('Lullock', CANVAS_WIDTH / 2, 300);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '22px Georgia, serif';
    ctx.fillText('a bedtime puzzle', CANVAS_WIDTH / 2, 344);
    ctx.fillStyle = PALETTE.hint;
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Turn the petal slowly. Settle it when it feels right.', CANVAS_WIDTH / 2, 470);
    ctx.fillText('Eight petals, and the night dims as they come home.', CANVAS_WIDTH / 2, 502);
    ctx.fillText('Press any key, or click, to begin.', CANVAS_WIDTH / 2, 560);
    ctx.restore();
  }

  /** The ring: a faint circle, each slot a ghost of the petal that belongs there. */
  drawRing(ctx, state) {
    const { puzzle } = state;
    ctx.save();
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(RING.x, RING.y, (RING.inner + RING.outer) / 2, 0, TAU);
    ctx.stroke();
    for (let index = 0; index < puzzle.settled.length; index += 1) {
      this.drawPetal(ctx, puzzle.settled[index], 1, state.brightness);
    }
    for (let index = puzzle.settled.length; index < PETAL_COUNT; index += 1) {
      this.drawSlotGhost(ctx, puzzle.slotAngle(index), index, state.brightness);
    }
    ctx.restore();
  }

  /** A settled petal, at home in its slot. */
  drawPetal(ctx, petal, alpha, brightness) {
    const angle = petal.angle * DEG;
    const midRadius = (RING.inner + RING.outer) / 2;
    const x = RING.x + Math.cos(angle) * midRadius;
    const y = RING.y + Math.sin(angle) * midRadius;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.globalAlpha = alpha * (0.55 + 0.45 * brightness);
    this.petalShape(ctx, PETAL_HUES[petal.index], brightness);
    this.petalMark(ctx, PETAL_MARKS[petal.index], brightness);
    ctx.restore();
  }

  /** The faint outline of the petal a slot is waiting for. */
  drawSlotGhost(ctx, angleDeg, index, brightness) {
    const angle = angleDeg * DEG;
    const midRadius = (RING.inner + RING.outer) / 2;
    const x = RING.x + Math.cos(angle) * midRadius;
    const y = RING.y + Math.sin(angle) * midRadius;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.globalAlpha = 0.28 * brightness + 0.08;
    ctx.strokeStyle = PALETTE.textDim;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 6]);
    this.petalOutline(ctx);
    ctx.setLineDash([]);
    this.petalMark(ctx, PETAL_MARKS[index], brightness);
    ctx.restore();
  }

  /** The loose petal, floating in the middle of the ring, turning slowly. */
  drawLoosePetal(ctx, state) {
    const { puzzle } = state;
    if (!puzzle.current) return;
    const angle = puzzle.current.angle * DEG;
    ctx.save();
    ctx.translate(RING.x, RING.y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.scale(1.15, 1.15);
    const glow = puzzle.canSettle ? 1 : 0.85;
    ctx.globalAlpha = glow * (0.6 + 0.4 * state.brightness);
    // A soft halo while the petal is close enough to settle.
    if (puzzle.canSettle) {
      ctx.fillStyle = 'rgba(239, 230, 200, 0.14)';
      ctx.beginPath();
      ctx.arc(0, -52, 74, 0, TAU);
      ctx.fill();
    }
    this.petalShape(ctx, PETAL_HUES[puzzle.current.index], state.brightness);
    this.petalMark(ctx, PETAL_MARKS[puzzle.current.index], state.brightness);
    ctx.restore();
  }

  /** The teardrop body of a petal, filled with its soft colour. */
  petalShape(ctx, colour, brightness) {
    ctx.fillStyle = shade(colour, 0.45 + 0.55 * brightness);
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.bezierCurveTo(34, -62, 40, -18, 0, 6);
    ctx.bezierCurveTo(-40, -18, -34, -62, 0, -96);
    ctx.closePath();
    ctx.fill();
  }

  /** Just the teardrop's outline, for a slot's ghost. */
  petalOutline(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.bezierCurveTo(34, -62, 40, -18, 0, 6);
    ctx.bezierCurveTo(-40, -18, -34, -62, 0, -96);
    ctx.closePath();
    ctx.stroke();
  }

  /** The small mark near a petal's tip, drawn in a darker shade of its colour. */
  petalMark(ctx, mark, brightness) {
    ctx.save();
    ctx.fillStyle = shade('#5d5470', 0.5 + 0.5 * brightness);
    ctx.strokeStyle = shade('#5d5470', 0.5 + 0.5 * brightness);
    ctx.lineWidth = 2;
    if (mark === 'crescent') {
      ctx.beginPath();
      ctx.arc(0, -58, 11, 0.6, Math.PI * 1.7);
      ctx.stroke();
    } else if (mark === 'star') {
      this.starMark(ctx, 0, -58, 11);
    } else if (mark === 'droplet') {
      ctx.beginPath();
      ctx.moveTo(0, -70);
      ctx.quadraticCurveTo(10, -54, 0, -48);
      ctx.quadraticCurveTo(-10, -54, 0, -70);
      ctx.fill();
    } else if (mark === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, -58, 5, 12, 0.5, 0, TAU);
      ctx.fill();
    } else if (mark === 'wave') {
      ctx.beginPath();
      ctx.moveTo(-11, -58);
      ctx.quadraticCurveTo(-5, -66, 0, -58);
      ctx.quadraticCurveTo(5, -50, 11, -58);
      ctx.stroke();
    } else if (mark === 'dot') {
      ctx.beginPath();
      ctx.arc(0, -58, 6, 0, TAU);
      ctx.fill();
    } else if (mark === 'spiral') {
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 3.4; t += 0.25) {
        const r = 1 + t * 1.6;
        const x = Math.cos(t) * r;
        const y = -58 + Math.sin(t) * r;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (mark === 'feather') {
      ctx.beginPath();
      ctx.moveTo(0, -72);
      ctx.quadraticCurveTo(12, -58, 0, -44);
      ctx.quadraticCurveTo(-12, -58, 0, -72);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -70);
      ctx.lineTo(0, -46);
      ctx.stroke();
    }
    ctx.restore();
  }

  starMark(ctx, x, y, radius) {
    ctx.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const r = point % 2 === 0 ? radius : radius * 0.45;
      const a = -Math.PI / 2 + (point * Math.PI) / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (point === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  /** Eight small dots under the ring: one filled per petal home. No numbers. */
  drawProgressDots(ctx, state) {
    const { puzzle } = state;
    ctx.save();
    const gap = 26;
    const total = (8 - 1) * gap;
    for (let index = 0; index < 8; index += 1) {
      const x = CANVAS_WIDTH / 2 - total / 2 + index * gap;
      ctx.globalAlpha = 0.25 + 0.55 * state.brightness;
      ctx.fillStyle = index < puzzle.settledCount ? PETAL_HUES[index] : PALETTE.textDim;
      ctx.beginPath();
      ctx.arc(x, 742, index < puzzle.settledCount ? 5 : 3.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** One quiet line of guidance, low in the frame, never a score. */
  drawCaption(ctx, state) {
    const { puzzle } = state;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hint;
    ctx.globalAlpha = 0.55 + 0.45 * state.brightness;
    ctx.font = '19px Georgia, serif';
    let line = '';
    if (state.phase === 'play' && puzzle.current) {
      line = puzzle.canSettle
        ? 'It fits. Settle it when you are ready.'
        : 'Turn the petal slowly — ← → or drag — then settle it.';
    } else if (state.phase === 'play') {
      line = 'The last petal is home. Breathe now.';
    }
    ctx.fillText(line, CANVAS_WIDTH / 2, 712);
    ctx.restore();
  }

  /** The closing breathing cue: a circle that grows and shrinks with slow breaths. */
  drawBreathing(ctx, state) {
    const cue = state.breath;
    ctx.save();
    ctx.textAlign = 'center';
    const centreY = 330;
    const baseRadius = 74;
    const radius = baseRadius + cue.progress * 96;
    ctx.globalAlpha = 0.16 + 0.5 * state.brightness;
    ctx.strokeStyle = PALETTE.text;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2, centreY, radius, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 0.1 + 0.35 * state.brightness;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2, centreY, radius * 0.55, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.5 + 0.5 * state.brightness;
    ctx.fillStyle = PALETTE.text;
    ctx.font = '34px Georgia, serif';
    ctx.fillText(cue.word, CANVAS_WIDTH / 2, centreY + 12);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '19px Georgia, serif';
    ctx.fillText(`breath ${cue.number} of ${cue.total} — slow, in and out`, CANVAS_WIDTH / 2, 560);
    ctx.fillText('Let the night hold you.', CANVAS_WIDTH / 2, 592);
    ctx.restore();
  }

  drawGoodnight(ctx, brightness) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.4 + 0.6 * brightness;
    ctx.fillStyle = PALETTE.text;
    ctx.font = '44px Georgia, serif';
    ctx.fillText('Goodnight.', CANVAS_WIDTH / 2, 330);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The night is yours now. Sleep well.', CANVAS_WIDTH / 2, 380);
    ctx.fillText('Press R to begin another quiet puzzle.', CANVAS_WIDTH / 2, 560);
    ctx.restore();
  }

  /** A soft darkening at the frame's edges that deepens as the night dims. */
  drawVignette(ctx, brightness) {
    const gradient = ctx.createRadialGradient(
      CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.42,
      CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.95,
    );
    gradient.addColorStop(0, 'rgba(10, 11, 26, 0)');
    gradient.addColorStop(1, `rgba(10, 11, 26, ${0.25 + (1 - brightness) * 0.45})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}
