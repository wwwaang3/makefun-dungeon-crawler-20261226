// Keyboard & mouse controller for Vespercrypt.
export function createInput(canvas, audio) {
  const held = new Set();
  let blocking = false;
  let queuedAttack = false;
  let queuedNova = false;
  let queuedPotion = false;
  let queuedDash = false;
  let queuedInteract = false;

  const onKeyDown = (e) => {
    audio.unlock();
    const k = e.code;
    held.add(k);
    if (k === 'Space') {
      e.preventDefault();
      queuedDash = true;
    } else if (k === 'KeyJ') queuedAttack = true;
    else if (k === 'KeyQ') queuedNova = true;
    else if (k === 'KeyE') queuedPotion = true;
    else if (k === 'KeyF') queuedInteract = true;
    else if (k === 'KeyK') blocking = true;
    else if (k === 'KeyM') audio.setMuted(!audio.isMuted());
  };

  const onKeyUp = (e) => {
    held.delete(e.code);
    if (e.code === 'KeyK') blocking = false;
  };

  const onMouseDown = (e) => {
    audio.unlock();
    if (e.button === 0) queuedAttack = true;
    if (e.button === 2) blocking = true;
  };

  const onMouseUp = (e) => {
    if (e.button === 2) blocking = false;
  };

  const onContextMenu = (e) => e.preventDefault();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  return {
    getMoveVector() {
      let x = 0;
      let z = 0;
      if (held.has('KeyW') || held.has('ArrowUp')) z -= 1;
      if (held.has('KeyS') || held.has('ArrowDown')) z += 1;
      if (held.has('KeyA') || held.has('ArrowLeft')) x -= 1;
      if (held.has('KeyD') || held.has('ArrowRight')) x += 1;
      return { x, z };
    },
    isBlocking: () => blocking,
    consumeAttack() {
      const v = queuedAttack;
      queuedAttack = false;
      return v;
    },
    consumeNova() {
      const v = queuedNova;
      queuedNova = false;
      return v;
    },
    consumePotion() {
      const v = queuedPotion;
      queuedPotion = false;
      return v;
    },
    consumeDash() {
      const v = queuedDash;
      queuedDash = false;
      return v;
    },
    consumeInteract() {
      const v = queuedInteract;
      queuedInteract = false;
      return v;
    },
  };
}
