// SoftSound: all of Lullock's sound, made live with the Web Audio API —
// no audio files. A low two-note pad hums underneath the session and a
// single soft chime sounds when a petal settles. The pad's volume follows
// the night: as the scene dims, the sound quiets with it, smoothly.

import { FINAL_VOLUME } from './config.js';

/** The pad's base level, kept very quiet so it never startles. */
const PAD_LEVEL = 0.05;
/** The chime's peak level, a soft bell rather than a ping. */
const CHIME_LEVEL = 0.12;

export class SoftSound {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.muted = false;
    /** 1 at the bright opening, FINAL_VOLUME once every petal is home. */
    this.quietLevel = 1;
  }

  /** Start the audio graph on the first user gesture (browsers require one). */
  ensureStarted() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.padGain = this.context.createGain();
    this.padGain.gain.value = this.effectiveLevel();
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(this.padGain);
    this.padGain.connect(this.context.destination);
    // Two detuned sine voices a fifth apart, beating slowly: a warm hum.
    for (const [frequency, level] of [[110, 0.5], [164.81, 0.32], [220, 0.18]]) {
      const voice = this.context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      voice.detune.value = (Math.random() - 0.5) * 6;
      const voiceGain = this.context.createGain();
      voiceGain.gain.value = level;
      voice.connect(voiceGain);
      voiceGain.connect(filter);
      voice.start();
    }
  }

  effectiveLevel() {
    return this.muted ? 0 : PAD_LEVEL * this.quietLevel;
  }

  /** Slide the pad toward the level for `settled` of `total` petals. */
  setQuietLevel(settled, total) {
    const fraction = total === 0 ? 0 : settled / total;
    this.quietLevel = 1 - (1 - FINAL_VOLUME) * fraction;
    if (this.padGain && this.context) {
      this.padGain.gain.setTargetAtTime(this.effectiveLevel(), this.context.currentTime, 1.2);
    }
  }

  /** One soft chime when a petal settles: two sines fading over three seconds. */
  chime() {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(CHIME_LEVEL * this.quietLevel, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    gain.connect(this.context.destination);
    for (const frequency of [523.25, 783.99]) {
      const voice = this.context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      voice.connect(gain);
      voice.start(now);
      voice.stop(now + 3.1);
    }
  }

  /** A still softer breath tone that follows the breathing cue in and out. */
  breathTone(rising) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.035 * this.quietLevel, now + 1.2);
    gain.gain.linearRampToValueAtTime(0, now + (rising ? 4 : 6));
    gain.connect(this.context.destination);
    const voice = this.context.createOscillator();
    voice.type = 'sine';
    voice.frequency.setValueAtTime(rising ? 196 : 220, now);
    voice.frequency.linearRampToValueAtTime(rising ? 220 : 174.61, now + (rising ? 4 : 6));
    voice.connect(gain);
    voice.start(now);
    voice.stop(now + 6.2);
  }

  toggleMuted() {
    this.muted = !this.muted;
    if (this.padGain && this.context) {
      this.padGain.gain.setTargetAtTime(this.effectiveLevel(), this.context.currentTime, 0.4);
    }
    return this.muted;
  }
}
