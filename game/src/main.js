// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The session moves between four screens:
// title, play, the breathing cue, and rest.
//
// ?seed=N fixes the star field and the drift direction. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
//
// A session is one slow rotating puzzle: the piece turns at a gentle pace,
// the scene gradually dims and the sound gradually quiets as it goes, and
// the session closes on a short breathing cue. There is no score, no timer,
// no fail state and no fast action.
import { BREATHS, STEP } from './config.js';
import { createWorld, PHASE_BREATH, PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

function createRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.breath, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();
  let lastBreath = -1;

  function describe() {
    const state = world.state;
    if (state.phase === PHASE_TITLE) return 'Lullock, a bedtime puzzle. Press Enter to begin.';
    if (state.phase === PHASE_REST) return 'Goodnight. The session is over. Press Enter to turn the ring once more.';
    if (state.phase === PHASE_BREATH) {
      return `Breathe ${world.breathPhase() === 'in' ? 'in' : 'out'}, slowly. Breath ${state.breath + 1} of ${BREATHS}.`;
    }
    return state.aligned
      ? 'The piece has settled. Breathe slowly.'
      : 'Turn the ring slowly until the crescent meets the star.';
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const snap = input.snapshot();
    const state = world.state;

    if (snap.mute) audio.toggleMute();
    if (snap.interact) {
      audio.start();
      if (state.phase === PHASE_TITLE) world.begin();
      else if (state.phase === PHASE_REST) world.again();
    }
    if (input.dragging) audio.start();

    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const event = world.step(STEP, state.phase === PHASE_PLAY ? snap.turn : 0);
      if (event === 'aligned') {
        audio.chime();
        audio.breathTone(state.dim);
      } else if (event === 'rest') {
        audio.setDim(1);
      }
    }

    // A low tone at the start of each breath of the closing cue.
    if (state.phase === PHASE_BREATH && state.breath !== lastBreath) {
      lastBreath = state.breath;
      if (state.breath < BREATHS) audio.breathTone(state.dim);
    }
    audio.setDim(state.dim);

    renderer.draw(
      state,
      state.phase,
      { phase: world.breathPhase(), progress: world.breathProgress(), number: state.breath + 1, total: BREATHS },
      now / 1000,
    );
    status.textContent = describe();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
