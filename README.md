[![Competition](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/laithzz21/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/laithzz21/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a bedtime puzzle

An entry for the make.fun bounty [Lullock, the bedtime puzzle](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95): a complete, original, playable web app that opens in desktop Chrome with no install and no network.

## How to play

A session is one slow rotating puzzle. A moon carries a ring with a crescent notch; turn the ring gently until the notch meets the little star. As the session goes, the scene gradually dims from dusk to deep night and the soft hum gradually quiets. When the piece settles, the session closes on a short breathing cue — three slow breaths — and then rests on "Goodnight."

There is no score, no timer, no fail state and no fast action. The whole point is a calm wind down for an adult who plays to switch off.

Controls: **drag around the moon** to turn the ring, or nudge it with the **arrow keys**; **Enter** to begin (and to play again after the rest screen); **M** to mute the sound.

## Run it

```sh
python3 -m http.server 8080 --directory game   # then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open `index.html`. No build step, no network requests, no libraries — just `game/index.html` and its ES modules. Screenshots are staged deterministically with `?shot=start|play|end&seed=2` (see `game/src/shots.js`).

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` holds one file per job: `config.js` (tuning), `world.js` (the puzzle and session rules), `render.js` (all drawn art), `input.js` (drag + keys), `audio.js` (the hum, chime and breath tones, all generated in the browser), `shots.js` (deterministic screenshot scenes), `main.js` (boot + loop).
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — real renders of the game's own code in a browser.

Laith Mohammad Alzughel ([@laithzz21](https://github.com/laithzz21))
