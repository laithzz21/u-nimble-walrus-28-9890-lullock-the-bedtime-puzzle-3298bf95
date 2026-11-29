// The sound: nothing but soft tones made in the browser, no files, no network.
//
// A low pad hums underneath the session and quiets as the light falls. A
// single soft chime sounds when the piece settles, and a low tone marks each
// breath of the closing cue. Audio only starts after the player's first
// gesture, as browsers require, and M mutes it.
export function createAudio() {
  let ctx = null;
  let padGain = null;
  let padOscA = null;
  let padOscB = null;
  let muted = false;
  let started = false;

  /** The pad's loudness at a given dim: loudest at dusk, silent at deep night. */
  function padLevel(dim) {
    return muted ? 0 : 0.055 * (1 - dim);
  }

  function ensure() {
    if (ctx !== null) return;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext === undefined) return;
    ctx = new AudioContext();
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.connect(ctx.destination);
    // Two low sines a fifth apart, breathing slowly against each other.
    padOscA = ctx.createOscillator();
    padOscA.type = 'sine';
    padOscA.frequency.value = 110;
    padOscB = ctx.createOscillator();
    padOscB.type = 'sine';
    padOscB.frequency.value = 164.81;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    padOscA.connect(padGain);
    padOscB.connect(padGain);
    padOscA.start();
    padOscB.start();
    lfo.start();
  }

  /** Start the pad after the player's first gesture. */
  function start() {
    ensure();
    if (ctx === null || started) return;
    started = true;
    if (ctx.state === 'suspended') void ctx.resume();
    padGain.gain.setTargetAtTime(padLevel(0), ctx.currentTime, 1.5);
  }

  /** Let the pad follow the falling light. */
  function setDim(dim) {
    if (ctx === null || padGain === null) return;
    padGain.gain.setTargetAtTime(padLevel(dim), ctx.currentTime, 1.2);
  }

  /** One soft note that fades away on its own. */
  function note(freq, when, peak, seconds) {
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(muted ? 0 : peak, when + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + seconds + 0.1);
  }

  return {
    start,
    setDim,

    /** The chime when the piece settles: three slow notes, high and quiet. */
    chime() {
      if (ctx === null) return;
      const t = ctx.currentTime + 0.05;
      note(523.25, t, 0.09, 2.4);
      note(659.25, t + 0.35, 0.07, 2.6);
      note(783.99, t + 0.7, 0.05, 3.0);
    },

    /** A low tone at the start of each breath, quieter as the night deepens. */
    breathTone(dim) {
      if (ctx === null) return;
      note(196, ctx.currentTime + 0.05, 0.05 * (1 - dim * 0.7), 2.2);
    },

    /** M toggles the sound. Returns true when sound is on. */
    toggleMute() {
      muted = !muted;
      if (ctx !== null && padGain !== null) {
        padGain.gain.setTargetAtTime(muted ? 0 : 0.055, ctx.currentTime, 0.4);
      }
      return !muted;
    },

    get muted() {
      return muted;
    },
  };
}
