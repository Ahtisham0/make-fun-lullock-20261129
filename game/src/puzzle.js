// PetalPuzzle: the one slow rotating puzzle of a Lullock session.
// Eight petals belong in eight slots around the moon. One petal at a time
// floats loose in the middle, turned at a gentle pace by the player; when
// its tip lines up with its slot's ghost, settling it dims the night one
// step and quiets the sound one step. There is no score, no timer and no
// way to fail — a petal simply waits until it feels right.

import { PETAL_COUNT, SETTLE_TOLERANCE_DEG, TURN_SPEED_MAX_DEG, TURN_SPEED_MIN_DEG } from './config.js';

const FULL_CIRCLE_DEG = 360;

/** Smallest signed difference between two angles, in degrees. */
export function angleDifference(fromDeg, toDeg) {
  let diff = (toDeg - fromDeg) % FULL_CIRCLE_DEG;
  if (diff > 180) diff -= FULL_CIRCLE_DEG;
  if (diff < -180) diff += FULL_CIRCLE_DEG;
  return diff;
}

export class PetalPuzzle {
  constructor(random) {
    this.random = random;
    this.reset();
  }

  reset() {
    /** Petals already home in their slots, in order. */
    this.settled = [];
    /** The petal currently loose in the middle, or null once all are home. */
    this.current = null;
    /** Smooth turning speed, degrees per second, eased toward the target. */
    this.turnSpeed = 0;
    this.dealNextPetal();
  }

  /** How many petals are home: the session's only measure of progress. */
  get settledCount() {
    return this.settled.length;
  }

  get finished() {
    return this.settled.length >= PETAL_COUNT;
  }

  /** The angle a petal belongs at: slots are spread evenly around the ring. */
  slotAngle(petalIndex) {
    return (petalIndex * FULL_CIRCLE_DEG) / PETAL_COUNT - 90;
  }

  dealNextPetal() {
    if (this.finished) {
      this.current = null;
      return;
    }
    const index = this.settled.length;
    // Start turned away from home by a calm but visible amount.
    const offset = 55 + this.random() * 130;
    const direction = this.random() < 0.5 ? -1 : 1;
    this.current = {
      index,
      angle: this.slotAngle(index) + direction * offset,
      target: this.slotAngle(index),
      settled: false,
    };
    this.turnSpeed = 0;
  }

  /** Ease the loose petal's turn toward `direction` (-1, 0 or 1) over `dt`. */
  turn(direction, dt) {
    if (!this.current) return;
    const targetSpeed = direction * TURN_SPEED_MAX_DEG;
    const rate = direction === 0 ? 3.2 : 2.2;
    this.turnSpeed += (targetSpeed - this.turnSpeed) * Math.min(1, rate * dt);
    if (Math.abs(this.turnSpeed) < TURN_SPEED_MIN_DEG && direction !== 0) {
      this.turnSpeed = direction * TURN_SPEED_MIN_DEG;
    }
    this.current.angle = (this.current.angle + this.turnSpeed * dt) % FULL_CIRCLE_DEG;
  }

  /** Point the loose petal straight at an angle (for dragging with the mouse). */
  turnTo(angleDeg) {
    if (!this.current) return;
    this.current.angle = angleDeg;
    this.turnSpeed = 0;
  }

  /** How far, in degrees, the loose petal still is from home. */
  get offsetFromHome() {
    if (!this.current) return 0;
    return angleDifference(this.current.angle, this.current.target);
  }

  /** True when the petal is close enough to its slot to settle. */
  get canSettle() {
    return this.current !== null && Math.abs(this.offsetFromHome) <= SETTLE_TOLERANCE_DEG;
  }

  /** Settle the loose petal into its slot and deal the next one. */
  settle() {
    if (!this.canSettle) return null;
    const petal = this.current;
    petal.angle = petal.target;
    petal.settled = true;
    this.settled.push(petal);
    this.dealNextPetal();
    return petal;
  }
}
