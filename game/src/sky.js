// NightSky: the scene behind the puzzle — a dusk gradient, stars that wake
// one by one as petals settle, a crescent moon in the middle of the ring,
// and two soft hills along the bottom. Everything is drawn, nothing is an
// image, so the night costs no network and no files.

import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE, RING } from './config.js';

/** Build the night's fixed stars once, from the session's seeded random. */
export function makeStars(random, count = 90) {
  const stars = [];
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: random() * CANVAS_WIDTH,
      y: random() * CANVAS_HEIGHT * 0.62,
      radius: 0.6 + random() * 1.5,
      // Stars wake in order: the first few are out from the start.
      wakesAt: Math.floor(random() * 9),
      twinkle: random() * Math.PI * 2,
    });
  }
  return stars;
}

export class NightSky {
  constructor(random) {
    this.stars = makeStars(random);
    this.time = 0;
  }

  /** Advance the slow twinkle; `dt` is seconds since the last frame. */
  tick(dt) {
    this.time += dt;
  }

  /** Paint the sky, moon, hills and stars for a brightness of 0..1. */
  draw(ctx, brightness, settledCount) {
    this.drawGradient(ctx, brightness);
    this.drawStars(ctx, brightness, settledCount);
    this.drawMoon(ctx, brightness);
    this.drawHills(ctx, brightness);
  }

  drawGradient(ctx, brightness) {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, shade(PALETTE.skyTop, brightness));
    gradient.addColorStop(0.55, shade(PALETTE.skyMid, brightness));
    gradient.addColorStop(1, shade(PALETTE.skyBottom, brightness));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawStars(ctx, brightness, settledCount) {
    for (const star of this.stars) {
      if (star.wakesAt > settledCount) continue;
      const glow = 0.35 + 0.3 * Math.sin(this.time * 0.6 + star.twinkle);
      ctx.globalAlpha = Math.max(0.08, glow * (0.5 + brightness * 0.5));
      ctx.fillStyle = '#e8eaf6';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawMoon(ctx, brightness) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.65 * brightness;
    ctx.fillStyle = PALETTE.moonGlow;
    ctx.beginPath();
    ctx.arc(RING.x, RING.y, 132, 0, Math.PI * 2);
    ctx.fill();
    // Crescent: cut the shadow from the pale disc on a small offscreen
    // canvas, so the cut never touches the sky behind the moon.
    if (!this.moonCanvas) {
      this.moonCanvas = document.createElement('canvas');
      this.moonCanvas.width = 220;
      this.moonCanvas.height = 220;
      const moon = this.moonCanvas.getContext('2d');
      moon.fillStyle = PALETTE.moon;
      moon.beginPath();
      moon.arc(110, 110, 96, 0, Math.PI * 2);
      moon.fill();
      moon.globalCompositeOperation = 'destination-out';
      moon.beginPath();
      moon.arc(152, 88, 88, 0, Math.PI * 2);
      moon.fill();
    }
    ctx.drawImage(this.moonCanvas, RING.x - 110, RING.y - 110);
    ctx.restore();
  }

  drawHills(ctx, brightness) {
    ctx.fillStyle = shade(PALETTE.hillFar, brightness);
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 668);
    ctx.bezierCurveTo(300, 610, 520, 700, 820, 652);
    ctx.bezierCurveTo(1020, 622, 1160, 682, CANVAS_WIDTH, 648);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(PALETTE.hillNear, brightness);
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 726);
    ctx.bezierCurveTo(260, 690, 560, 756, 860, 716);
    ctx.bezierCurveTo(1060, 694, 1180, 730, CANVAS_WIDTH, 712);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
}

/** Darken a hex colour toward black by `brightness` (1 keeps it as-is). */
export function shade(hex, brightness) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  const mix = (value) => Math.round(value * brightness);
  return `rgb(${mix(red)}, ${mix(green)}, ${mix(blue)})`;
}
