// The puzzle's state: one slow rotating piece, one quiet session.
//
// The piece is a moon disc with a crescent notch. It turns on its own at a
// gentle drift and the player can nudge it by dragging around the disc or
// with the arrow keys. When the notch lines up with the little star marker
// the piece settles into place and the session closes with a breathing cue.
//
// There is no score, no timer and no fail state: `dim` only ever deepens,
// `phase` only ever moves forward, and the session ends when the player is
// ready to sleep, not when a clock runs out.
import {
  ALIGN_TOLERANCE,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATHS,
  DRIFT_RADIANS_PER_SECOND,
  SESSION_SECONDS,
  START_OFFSET,
  TARGET_ANGLE,
  TURN_RADIANS_PER_SECOND,
} from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_REST = 'rest';

/** A small angle difference, wrapped to (-PI, PI]. */
export function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

export function createWorld(random) {
  const state = {
    phase: PHASE_TITLE,
    /** The piece's angle; the notch sits at this angle on the disc. */
    angle: TARGET_ANGLE + START_OFFSET,
    /** The piece's slow drift, in radians per second. */
    drift: DRIFT_RADIANS_PER_SECOND * (random() < 0.5 ? 1 : -1),
    /** 0 at dusk, 1 at deep night. Grows with the session, never shrinks. */
    dim: 0,
    /** Seconds since the session began (the title screen does not count). */
    elapsed: 0,
    /** The breathing cue: which breath, and how far through it. */
    breath: 0,
    breathTime: 0,
    /** True once the piece has settled into place. */
    aligned: false,
    /** Seconds since the piece settled, for the soft settle glow. */
    settleTime: 0,
    /** Stars placed once, so the sky never jumps between frames. */
    stars: [],
  };

  for (let i = 0; i < 90; i++) {
    state.stars.push({
      x: random(),
      y: random() * 0.72,
      r: 0.6 + random() * 1.5,
      twinkle: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.5,
    });
  }

  /** How far the notch is from its marker, in radians. */
  function distance() {
    return Math.abs(angleDiff(state.angle, TARGET_ANGLE));
  }

  /** The breathing cue's current phase: 'in', 'out' or 'done'. */
  function breathPhase() {
    const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
    const t = state.breathTime % cycle;
    return t < BREATH_IN_SECONDS ? 'in' : 'out';
  }

  /** How far through the current inhale or exhale, 0 to 1. */
  function breathProgress() {
    const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
    const t = state.breathTime % cycle;
    return t < BREATH_IN_SECONDS ? t / BREATH_IN_SECONDS : (t - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
  }

  return {
    state,

    /** Begin the session from the title screen. */
    begin() {
      if (state.phase !== PHASE_TITLE) return;
      state.phase = PHASE_PLAY;
      state.elapsed = 0;
      state.dim = 0;
    },

    /** Start over after the rest screen. */
    again() {
      state.phase = PHASE_PLAY;
      state.angle = TARGET_ANGLE + START_OFFSET;
      state.elapsed = 0;
      state.dim = 0;
      state.breath = 0;
      state.breathTime = 0;
      state.aligned = false;
      state.settleTime = 0;
    },

    /**
     * Advance the world one fixed step. `turn` is -1, 0 or 1 from the drag
     * or the arrow keys. Returns 'aligned' the step the piece settles.
     */
    step(dt, turn) {
      if (state.phase === PHASE_PLAY) {
        state.elapsed += dt;
        state.dim = Math.min(1, state.elapsed / SESSION_SECONDS);
        // The piece drifts on its own, gently, and the player nudges it.
        state.angle += (state.drift + turn * TURN_RADIANS_PER_SECOND) * dt;
        if (!state.aligned && distance() <= ALIGN_TOLERANCE) {
          state.aligned = true;
          state.angle = TARGET_ANGLE;
          state.phase = PHASE_BREATH;
          state.breath = 0;
          state.breathTime = 0;
          return 'aligned';
        }
      } else if (state.phase === PHASE_BREATH) {
        state.breathTime += dt;
        state.dim = Math.min(1, state.dim + dt / 40);
        if (state.aligned) state.settleTime += dt;
        const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
        if (state.breathTime >= cycle) {
          state.breathTime -= cycle;
          state.breath += 1;
          if (state.breath >= BREATHS) {
            state.phase = PHASE_REST;
            return 'rest';
          }
        }
      } else if (state.phase === PHASE_REST) {
        if (state.aligned) state.settleTime += dt;
        state.dim = Math.min(1, state.dim + dt / 60);
      }
      return null;
    },

    /** 0 to 1: how settled the piece looks (1 once it has clicked in). */
    settle() {
      return state.aligned ? Math.min(1, state.settleTime / 1.5) : 0;
    },

    breathPhase,
    breathProgress,
    distance,
  };
}
