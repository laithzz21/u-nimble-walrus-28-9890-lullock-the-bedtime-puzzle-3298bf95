// Input: drag around the moon to turn it, arrow keys to nudge it, Enter to
// begin, M to mute. A drag's angle is measured around the disc's centre, so
// turning the piece feels like turning a dial — slow and direct.
export function createInput(canvas) {
  const keys = new Set();
  let dragAngle = null;
  let dragging = false;
  let interactPressed = false;
  let mutePressed = false;

  function centre() {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.width / 2, y: rect.height / 2 };
  }

  function angleOf(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const c = centre();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    return Math.atan2(y - (c.y / rect.height) * canvas.height, x - (c.x / rect.width) * canvas.width);
  }

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragAngle = angleOf(e.clientX, e.clientY);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragAngle = angleOf(e.clientX, e.clientY);
  });
  const endDrag = () => {
    dragging = false;
    dragAngle = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      interactPressed = true;
      e.preventDefault();
    }
    if (e.key === 'm' || e.key === 'M') mutePressed = true;
    keys.add(e.key);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key));

  let lastAngle = null;

  return {
    /** -1, 0 or 1: how the player is turning the piece this frame. */
    snapshot() {
      let turn = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) turn -= 1;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) turn += 1;
      // A drag turns the piece by exactly the angle the pointer moved.
      if (dragging && dragAngle !== null && lastAngle !== null) {
        let d = dragAngle - lastAngle;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        turn = Math.max(-1, Math.min(1, d / 0.02));
      }
      if (dragAngle !== null) lastAngle = dragAngle;
      else lastAngle = null;
      const interact = interactPressed;
      interactPressed = false;
      const mute = mutePressed;
      mutePressed = false;
      return { turn, interact, mute };
    },

    get dragging() {
      return dragging;
    },
  };
}
