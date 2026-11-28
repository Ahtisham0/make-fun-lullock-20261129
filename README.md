# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Ahtisham0/make-fun-lullock-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Ahtisham0/make-fun-lullock-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a complete, original, playable web app for desktop Chrome — one
slow rotating puzzle that winds you down for sleep. Eight soft petals belong
in eight slots around a crescent moon. Turn each petal gently with the arrow
keys (or drag it, or use the on-screen buttons) and settle it when its tip
lines up with its slot. Every petal that comes home dims the night one step
and quiets the soft pad underneath one step, and stars wake one by one. When
the last petal is home, the session closes on a short breathing cue — four
slow breaths in and out with a growing, shrinking circle — and then a quiet
goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind-down for a tired adult.

## Run it

No install, no network, no build step — the game is static files under
`game/`:

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Any static server works:
serve `game/` and open `index.html`.

## How to play

- **← / →** or **A / D** — turn the loose petal, slowly.
- **Drag** around the ring — turn the petal by hand.
- **Space / Enter** or the **Settle** button — settle the petal when it fits
  (the petal glows softly when it is close enough).
- **M** — sound on or off. **R** — begin a fresh quiet puzzle.

The sound is made live with the Web Audio API — a low pad and a soft chime —
so there are no audio files and nothing to download.

## Layout

- `game/index.html` — the page shell.
- `game/styles/lullock.css` — the calm low-contrast styling around the canvas.
- `game/src/config.js` — palette, timings and the dimming steps.
- `game/src/random.js` — the seeded random generator (same seed, same night).
- `game/src/audio.js` — the soft pad and chime, quieting as the night dims.
- `game/src/puzzle.js` — the rotating-petal puzzle: turning, settling, progress.
- `game/src/sky.js` — the dusk sky, waking stars, crescent moon and hills.
- `game/src/render.js` — the ring, the petals, the progress dots, the breathing cue.
- `game/src/input.js` — keyboard, mouse and on-screen buttons.
- `game/src/shots.js` — the deterministic staging behind the screenshots.
- `game/src/main.js` — the session: title, play, breathing, goodnight.
- `screenshots/` — three real renders of the app: the bright opening, the
  dimmed night, and the closing breathing cue.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
