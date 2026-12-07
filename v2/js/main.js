(function () {
  "use strict";
  const RC = globalThis.RC;

  const canvas = document.getElementById("game");
  const debugNode = document.getElementById("debug");
  const fatalNode = document.getElementById("fatal");

  function fail(error) {
    fatalNode.textContent = error.message;
    fatalNode.classList.remove("hidden");
    throw error;
  }

  let renderer;
  let slice;
  const input = { keys: new Set(), mouseDelta: 0, fireQueued: 0, locked: false };
  try {
    renderer = RC.render.createRenderer(canvas);
    slice = RC.slice.createSlice(renderer, input);
  } catch (error) {
    fail(error);
  }

  window.addEventListener("keydown", (event) => {
    if (event.code === "Backquote") {
      debugNode.classList.toggle("hidden");
      return;
    }
    if (event.code === "Space") {
      event.preventDefault();
      if (!event.repeat) {
        input.fireQueued += 1;
      }
      return;
    }
    input.keys.add(event.code);
  });
  window.addEventListener("keyup", (event) => input.keys.delete(event.code));
  window.addEventListener("blur", () => input.keys.clear());
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  canvas.addEventListener("mousedown", (event) => {
    canvas.focus();
    if (!input.locked) {
      canvas.requestPointerLock?.();
      return;
    }
    if (event.button === 0) {
      input.fireQueued += 1;
    }
  });
  document.addEventListener("pointerlockchange", () => {
    input.locked = document.pointerLockElement === canvas;
  });
  document.addEventListener("mousemove", (event) => {
    if (input.locked) {
      input.mouseDelta += event.movementX;
    }
  });

  let last = 0;
  let smoothedMs = 16.7;
  function frame(timestamp) {
    const elapsed = last ? timestamp - last : 16.7;
    last = timestamp;
    const dt = Math.min(elapsed / 1000, 0.033);
    try {
      slice.update(dt);
      const stats = slice.render(dt);
      smoothedMs += (elapsed - smoothedMs) * 0.05;
      if (!debugNode.classList.contains("hidden")) {
        debugNode.textContent =
          `${(1000 / smoothedMs).toFixed(0)} fps  ${smoothedMs.toFixed(1)} ms\n` +
          `${stats.width}x${stats.height}  ${stats.drawCalls} draws\n` +
          `${renderer.worldParticles.count} particles`;
      }
    } catch (error) {
      fail(error);
    }
    requestAnimationFrame(frame);
  }

  RC.debug = { renderer, slice, input };
  requestAnimationFrame(frame);
})();
