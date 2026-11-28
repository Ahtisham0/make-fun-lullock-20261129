// LullockInput: keyboard and mouse for one slow puzzle.
// Arrow keys (or A / D) turn the loose petal gently; Space or Enter settles
// it when it fits; dragging around the ring turns it by hand. M toggles the
// sound, R begins a fresh session. Nothing here is fast: holding a key turns
// the petal at its calm maximum, never faster.

import { RING } from './config.js';

export class LullockInput {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    /** -1, 0 or 1: which way the player is holding the petal turning. */
    this.turnDirection = 0;
    this.dragging = false;
    this.keysHeld = new Set();
    this.attach();
  }

  attach() {
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.onKeyUp(event));
    this.canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    window.addEventListener('pointermove', (event) => this.onPointerMove(event));
    window.addEventListener('pointerup', () => this.onPointerUp());
    for (const [id, handler] of [
      ['turn-left', () => this.holdButton(-1)],
      ['turn-right', () => this.holdButton(1)],
      ['settle', () => this.callbacks.settle()],
      ['sound', () => this.callbacks.toggleSound()],
    ]) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        handler();
      });
      button.addEventListener('pointerup', () => this.releaseButton());
      button.addEventListener('pointerleave', () => this.releaseButton());
    }
  }

  holdButton(direction) {
    this.turnDirection = direction;
    this.callbacks.startSound();
  }

  releaseButton() {
    if (this.turnDirection !== 0) this.turnDirection = 0;
  }

  onKeyDown(event) {
    if (event.repeat) {
      this.updateHeldKeys();
      return;
    }
    this.keysHeld.add(event.key);
    this.updateHeldKeys();
    this.callbacks.startSound();
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.callbacks.settle();
    } else if (event.key === 'm' || event.key === 'M') {
      this.callbacks.toggleSound();
    } else if (event.key === 'r' || event.key === 'R') {
      this.callbacks.restart();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
    }
    this.callbacks.anyKey();
  }

  onKeyUp(event) {
    this.keysHeld.delete(event.key);
    this.updateHeldKeys();
  }

  updateHeldKeys() {
    const left = this.keysHeld.has('ArrowLeft') || this.keysHeld.has('a') || this.keysHeld.has('A');
    const right = this.keysHeld.has('ArrowRight') || this.keysHeld.has('d') || this.keysHeld.has('D');
    this.turnDirection = left && !right ? -1 : right && !left ? 1 : 0;
  }

  canvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  onPointerDown(event) {
    this.callbacks.startSound();
    this.callbacks.anyKey();
    const point = this.canvasPoint(event);
    const dx = point.x - RING.x;
    const dy = point.y - RING.y;
    if (Math.hypot(dx, dy) > 60) {
      this.dragging = true;
      this.callbacks.turnTo(Math.atan2(dy, dx) * (180 / Math.PI));
    }
  }

  onPointerMove(event) {
    if (!this.dragging) return;
    const point = this.canvasPoint(event);
    const dx = point.x - RING.x;
    const dy = point.y - RING.y;
    if (Math.hypot(dx, dy) > 60) {
      this.callbacks.turnTo(Math.atan2(dy, dx) * (180 / Math.PI));
    }
  }

  onPointerUp() {
    this.dragging = false;
  }
}
