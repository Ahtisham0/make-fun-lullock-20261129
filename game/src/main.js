// Lullock's session: one slow rotating puzzle that dims and quiets as it
// goes, then closes on a short breathing cue. Phases:
//   title     — the invitation, before the first touch
//   play      — one petal at a time, turned gently and settled when it fits
//   breathing — four slow breaths in and out, the circle growing and shrinking
//   goodnight — the session's quiet end, with a fresh start on R
// Brightness and sound both follow the petals home: each settled petal dims
// the scene a step and quiets the pad a step, smoothly, never in a jump.

import {
  BREATHS,
  BREATH_HOLD_SECONDS,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  FINAL_BRIGHTNESS,
  PETAL_COUNT,
} from './config.js';
import { SoftSound } from './audio.js';
import { LullockInput } from './input.js';
import { PetalPuzzle } from './puzzle.js';
import { makeSeededRandom, seedFromLocation } from './random.js';
import { LullockRenderer } from './render.js';
import { stageShot } from './shots.js';
import { NightSky } from './sky.js';

const hintElement = document.getElementById('hint');
const settleButton = document.getElementById('settle');
const soundButton = document.getElementById('sound');

class LullockSession {
  constructor() {
    this.canvas = document.getElementById('night');
    this.ctx = this.canvas.getContext('2d');
    this.random = makeSeededRandom(seedFromLocation());
    this.sky = new NightSky(this.random);
    this.puzzle = new PetalPuzzle(this.random);
    this.sound = new SoftSound();
    this.renderer = new LullockRenderer(this.ctx);
    this.phase = 'title';
    /** The breathing cue's current breath: number, phase and slow progress. */
    this.breath = null;
    this.input = new LullockInput(this.canvas, {
      settle: () => this.settlePetal(),
      toggleSound: () => this.toggleSound(),
      restart: () => this.restart(),
      startSound: () => this.sound.ensureStarted(),
      turnTo: (angleDeg) => this.puzzle.turnTo(angleDeg),
      anyKey: () => this.beginFromTitle(),
    });
    this.lastFrameAt = performance.now();
    this.stageFromQuery();
    requestAnimationFrame((now) => this.frame(now));
  }

  /** A ?shot= query stages a screenshot scene; otherwise the title shows. */
  stageFromQuery() {
    const shot = new URLSearchParams(window.location.search).get('shot');
    if (shot) stageShot(shot, this);
  }

  /** How much light the scene keeps: full at the opening, dim at the end. */
  get brightness() {
    const fraction = this.puzzle.settledCount / PETAL_COUNT;
    return 1 - (1 - FINAL_BRIGHTNESS) * fraction;
  }

  beginFromTitle() {
    if (this.phase === 'title') this.phase = 'play';
  }

  restart() {
    this.puzzle.reset();
    this.sky = new NightSky(this.random);
    this.breath = null;
    this.phase = 'play';
    this.sound.setQuietLevel(0, PETAL_COUNT);
    this.updateHint();
  }

  settlePetal() {
    if (this.phase !== 'play') return;
    const settled = this.puzzle.settle();
    if (!settled) return;
    this.sound.chime();
    this.sound.setQuietLevel(this.puzzle.settledCount, PETAL_COUNT);
    if (this.puzzle.finished) this.beginBreathing();
    this.updateHint();
  }

  toggleSound() {
    this.sound.ensureStarted();
    const muted = this.sound.toggleMuted();
    soundButton.textContent = muted ? 'Sound: off' : 'Sound: on';
  }

  beginBreathing() {
    this.phase = 'breathing';
    this.breath = {
      number: 1,
      total: BREATHS,
      phaseName: 'in',
      elapsedInPhase: 0,
      word: 'breathe in…',
      progress: 0,
    };
    this.sound.breathTone(true);
    this.updateHint();
  }

  /** Advance the breathing cue through in, hold and out, breath by breath. */
  tickBreathing(dt) {
    const breath = this.breath;
    breath.elapsedInPhase += dt;
    if (breath.phaseName === 'in') {
      breath.progress = Math.min(1, breath.elapsedInPhase / BREATH_IN_SECONDS);
      if (breath.elapsedInPhase >= BREATH_IN_SECONDS) {
        breath.phaseName = 'hold';
        breath.elapsedInPhase = 0;
        breath.word = 'hold…';
        breath.progress = 1;
      }
    } else if (breath.phaseName === 'hold') {
      breath.progress = 1;
      if (breath.elapsedInPhase >= BREATH_HOLD_SECONDS) {
        breath.phaseName = 'out';
        breath.elapsedInPhase = 0;
        breath.word = 'breathe out…';
        this.sound.breathTone(false);
      }
    } else {
      breath.progress = Math.max(0, 1 - breath.elapsedInPhase / BREATH_OUT_SECONDS);
      if (breath.elapsedInPhase >= BREATH_OUT_SECONDS) {
        if (breath.number >= BREATHS) {
          this.phase = 'goodnight';
          this.breath = null;
          this.updateHint();
          return;
        }
        this.breath = {
          number: breath.number + 1,
          total: BREATHS,
          phaseName: 'in',
          elapsedInPhase: 0,
          word: 'breathe in…',
          progress: 0,
        };
        this.sound.breathTone(true);
      }
    }
  }

  updateHint() {
    if (!hintElement) return;
    if (this.phase === 'title') {
      hintElement.textContent = 'A quiet puzzle for the end of the day.';
    } else if (this.phase === 'play') {
      hintElement.textContent = this.puzzle.finished
        ? 'Every petal is home.'
        : 'Turn the petal gently. There is no hurry here.';
    } else if (this.phase === 'breathing') {
      hintElement.textContent = 'Breathe with the circle. Slow, in and out.';
    } else {
      hintElement.textContent = 'Goodnight.';
    }
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.lastFrameAt) / 1000);
    this.lastFrameAt = now;
    this.sky.tick(dt);
    if (this.phase === 'play') {
      this.puzzle.turn(this.input.turnDirection, dt);
    }
    if (settleButton) {
      settleButton.disabled = !(this.phase === 'play' && this.puzzle.canSettle);
    }
    if (this.phase === 'breathing') this.tickBreathing(dt);
    this.renderer.drawFrame(this);
    requestAnimationFrame((next) => this.frame(next));
  }
}

const session = new LullockSession();
session.updateHint();

// A handle for automated checks and debugging (used by the maker's own
// play-through test); the game itself never reads it.
window.__lullock = session;
