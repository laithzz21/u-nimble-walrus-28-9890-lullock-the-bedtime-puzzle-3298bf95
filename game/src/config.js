// Lullock — tuning for one slow, calm session.
//
// Everything here is gentle by design: the piece turns at a walking pace,
// the light takes two and a half minutes to fall, and nothing can fail.
export const STEP = 1 / 60;

/** How long, in seconds, a session takes to dim from dusk to deep night. */
export const SESSION_SECONDS = 150;
/** How fast the moon piece drifts on its own, radians per second. */
export const DRIFT_RADIANS_PER_SECOND = 0.045;
/** How fast a drag or an arrow key turns the piece, radians per second. */
export const TURN_RADIANS_PER_SECOND = 0.55;
/** The angle the notch must reach, in radians (up and a little to the right). */
export const TARGET_ANGLE = -Math.PI / 2 + 0.42;
/** How close to the target counts as aligned, in radians. */
export const ALIGN_TOLERANCE = 0.035;
/** How far off the target the piece starts, in radians. */
export const START_OFFSET = 2.4;
/** Breaths in the closing cue, and how long each inhale and exhale lasts. */
export const BREATHS = 3;
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;

/** The soft dusk palette the scene starts in, and the deep night it ends in. */
export const DUSK = {
  skyTop: '#2e3a5e',
  skyBottom: '#7d6b8f',
  star: '#f4ead8',
  moon: '#f6eeda',
  ring: '#cbb98f',
  text: '#efe6d2',
};
export const NIGHT = {
  skyTop: '#070a18',
  skyBottom: '#141a30',
  star: '#8f97b8',
  moon: '#cfc8b4',
  ring: '#7d7460',
  text: '#b9bdd0',
};

/** The key that saves a session's "best" (not a score — just whether it was finished). */
export const BEST_KEY = 'lullock.finished';
