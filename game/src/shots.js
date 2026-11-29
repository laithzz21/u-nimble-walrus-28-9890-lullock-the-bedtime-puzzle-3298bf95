// Deterministic screenshot scenes: ?shot=start|play|end (with &seed=N) stages
// that moment instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BREATHS, TARGET_ANGLE } from './config.js';
import { PHASE_BREATH, PHASE_PLAY, PHASE_TITLE } from './world.js';

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    state.phase = PHASE_TITLE;
    state.dim = 0;
    return { screen: PHASE_TITLE, breath: { phase: 'in', progress: 0, number: 1, total: BREATHS } };
  }
  if (name === 'play') {
    state.phase = PHASE_PLAY;
    state.angle = TARGET_ANGLE + 0.9;
    state.dim = 0.45;
    state.elapsed = 67;
    return { screen: PHASE_PLAY, breath: { phase: 'in', progress: 0, number: 1, total: BREATHS } };
  }
  // end: the piece has settled and the closing breathing cue is mid-inhale.
  state.phase = PHASE_BREATH;
  state.angle = TARGET_ANGLE;
  state.aligned = true;
  state.settleTime = 1.5;
  state.dim = 0.9;
  state.elapsed = 135;
  state.breath = 1;
  state.breathTime = 2;
  return { screen: PHASE_BREATH, breath: { phase: 'in', progress: 0.5, number: 2, total: BREATHS } };
}
