// The painting: a night sky that falls from dusk to deep night, a moon disc
// with one slowly turning piece, and a breathing circle for the close.
//
// Everything is drawn, nothing is an image: the moon, the ring, the notch,
// the stars and the breathing circle are all canvas shapes, so the app needs
// no files beyond its own code.
import { DUSK, NIGHT, TARGET_ANGLE } from './config.js';
import { PHASE_BREATH, PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function drawStars(state, time) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (const s of state.stars) {
      // Stars brighten as dusk falls, then fade with the rest of the sky.
      const visibility = state.dim < 0.5 ? 0.35 + state.dim : 1.35 - state.dim * 0.9;
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.twinkle);
      ctx.globalAlpha = Math.max(0, Math.min(1, visibility * twinkle));
      ctx.fillStyle = mixColor(DUSK.star, NIGHT.star, state.dim);
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(state, time) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const cx = w / 2;
    const cy = h / 2 - 10;
    const R = Math.min(w, h) * 0.26;

    // The moon itself, softly lit, dimming with the night.
    const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.9);
    glow.addColorStop(0, `rgba(246, 238, 218, ${0.16 * (1 - state.dim * 0.75)})`);
    glow.addColorStop(1, 'rgba(246, 238, 218, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = mixColor(DUSK.moon, NIGHT.moon, state.dim);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Faint craters, for a moon that looks lived-in rather than flat.
    ctx.fillStyle = `rgba(120, 110, 90, ${0.16 * (1 - state.dim * 0.5)})`;
    for (const [ox, oy, r] of [[-0.35, -0.2, 0.16], [0.3, 0.25, 0.12], [0.05, -0.45, 0.09], [-0.1, 0.4, 0.07]]) {
      ctx.beginPath();
      ctx.arc(cx + ox * R, cy + oy * R, r * R, 0, Math.PI * 2);
      ctx.fill();
    }

    // The turning piece: a ring around the moon with a crescent notch and a
    // small star inlay. The notch is the part that must meet the marker.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.angle);
    ctx.strokeStyle = mixColor(DUSK.ring, NIGHT.ring, state.dim);
    ctx.lineWidth = Math.max(3, R * 0.045);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.18, 0, Math.PI * 2);
    ctx.stroke();

    // The notch: a small crescent cut out of the ring at angle zero.
    ctx.fillStyle = mixColor(DUSK.moon, NIGHT.moon, state.dim);
    ctx.beginPath();
    ctx.arc(R * 1.18, 0, R * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mixColor(DUSK.ring, NIGHT.ring, state.dim);
    ctx.beginPath();
    ctx.arc(R * 1.18 + R * 0.045, 0, R * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // A small star inlay on the ring, opposite the notch.
    ctx.fillStyle = mixColor(DUSK.star, NIGHT.star, state.dim);
    ctx.beginPath();
    const sx = -R * 1.18;
    ctx.moveTo(sx, -R * 0.06);
    ctx.quadraticCurveTo(sx, 0, sx - R * 0.06, 0);
    ctx.quadraticCurveTo(sx, 0, sx, R * 0.06);
    ctx.quadraticCurveTo(sx, 0, sx + R * 0.06, 0);
    ctx.quadraticCurveTo(sx, 0, sx, -R * 0.06);
    ctx.fill();
    ctx.restore();

    // The marker: a quiet star the notch must meet, glowing a little
    // brighter as the piece draws near.
    const mx = cx + Math.cos(TARGET_ANGLE) * R * 1.18;
    const my = cy + Math.sin(TARGET_ANGLE) * R * 1.18;
    const near = 1 - Math.min(1, Math.abs(((state.angle - TARGET_ANGLE + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / Math.PI);
    const pulse = 0.6 + 0.4 * Math.sin(time * 0.8);
    ctx.globalAlpha = 0.35 + 0.45 * near * pulse + (state.aligned ? 0.4 : 0);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? R * 0.09 : R * 0.035;
      const x = mx + Math.cos(a) * r;
      const y = my + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // A soft settled glow once the piece has clicked into place.
    if (state.aligned) {
      ctx.globalAlpha = 0.25 * Math.min(1, state.settleTime / 1.5);
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    return { cx, cy, R };
  }

  function text(str, x, y, size, alpha, weight = 300) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = mixColor(DUSK.text, NIGHT.text, 0.5);
    ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.globalAlpha = 1;
  }

  return {
    draw(state, screen, breath, time) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dim = state.dim;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, mixColor(DUSK.skyTop, NIGHT.skyTop, dim));
      sky.addColorStop(1, mixColor(DUSK.skyBottom, NIGHT.skyBottom, dim));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      drawStars(state, time);
      const moon = drawMoon(state, time);

      if (screen === PHASE_TITLE) {
        text('Lullock', w / 2, h * 0.085, 54, 0.95, 400);
        text('a bedtime puzzle', w / 2, h * 0.085 + 42, 20, 0.75);
        text('Turn the ring slowly until the crescent meets the star.', w / 2, h * 0.88, 19, 0.8);
        text('Drag around the moon, or use the arrow keys.  Press Enter to begin.', w / 2, h * 0.88 + 30, 17, 0.6);
        text('There is no score, no timer, nothing to win — only the night, getting quieter.', w / 2, h * 0.88 + 56, 15, 0.5);
      } else if (screen === PHASE_PLAY) {
        text('slowly…', w / 2, h * 0.1, 24, 0.55 + 0.25 * Math.sin(time * 0.5));
        text('drag the ring, or nudge it with the arrow keys', w / 2, h * 0.88, 16, 0.5);
      } else if (screen === PHASE_BREATH) {
        const phase = breath.phase;
        const p = breath.progress;
        // The breathing circle grows on the inhale, shrinks on the exhale.
        const radius = phase === 'in' ? lerp(moon.R * 0.35, moon.R * 0.95, p) : lerp(moon.R * 0.95, moon.R * 0.35, p);
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(moon.cx, moon.cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.arc(moon.cx, moon.cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        text(phase === 'in' ? 'breathe in…' : 'breathe out…', w / 2, h * 0.12, 30, 0.9);
        text(`breath ${breath.number} of ${breath.total}`, w / 2, h * 0.12 + 36, 16, 0.55);
      } else if (screen === PHASE_REST) {
        text('Goodnight.', w / 2, h * 0.12, 36, 0.9, 400);
        text('The night is quiet now. Close the tab when you are ready,', w / 2, h * 0.88, 18, 0.65);
        text('or press Enter to turn the ring once more.', w / 2, h * 0.88 + 28, 16, 0.5);
      }
    },
  };
}
