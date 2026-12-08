(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { requireElement } = RC.ui.dom;

  // Seconds from the killing hit.
  const DURATION = 1.6;
  const SKIP_AFTER = 0.5;
  const FALL_OVER = 0.9;
  const DEREZ_FROM = 0.15;
  const BLACK_FROM = 1.3;
  // The view loses detail in this many visible steps.
  const DEREZ_STEPS = 6;
  // How dark the frame's last picture stays behind the game-over screen.
  const REST_BLACK = 0.62;
  const SKIP_KEYS = new Set(["Enter", "NumpadEnter", "Space"]);

  // The frame's death, between the killing hit and the game-over screen: one clock that the
  // picture, the HUD, the sound and the menus all follow. The sim knows nothing of it; it ends the
  // run exactly as v1 did.
  //   active   the sequence is playing
  //   fall     0..1, the frame slumping; stays at 1 while the game-over screen is up
  //   derez    0..1 in steps, the view losing detail; stays at 1 likewise
  //   black    0..1, the picture going out
  function createDeath(sim) {
    const stage = requireElement("stage");
    const waiting = [];
    let age = -1;
    let dead = false;

    function finish() {
      age = -1;
      for (const callback of waiting.splice(0)) {
        callback();
      }
    }

    function clear() {
      age = -1;
      dead = false;
      waiting.length = 0;
      delete stage.dataset.dead;
    }

    function skip(event) {
      if (age >= SKIP_AFTER && (event.type === "pointerdown" || SKIP_KEYS.has(event.code))) {
        finish();
      }
    }

    sim.on("runEnded", () => {
      age = 0;
      dead = true;
      stage.dataset.dead = "";
    });
    sim.on("runReset", clear);
    sim.on("overlay", ({ mode }) => {
      if (mode !== "gameover") {
        clear();
      }
    });
    window.addEventListener("keydown", skip, true);
    window.addEventListener("pointerdown", skip, true);

    return {
      DURATION,
      get active() {
        return age >= 0;
      },
      get fall() {
        if (!dead) {
          return 0;
        }
        const k = age < 0 ? 1 : clamp(age / FALL_OVER, 0, 1);
        return k * k * (3 - 2 * k);
      },
      get derez() {
        if (!dead) {
          return 0;
        }
        const k = age < 0 ? 1 : clamp((age - DEREZ_FROM) / (BLACK_FROM - DEREZ_FROM), 0, 1);
        return Math.ceil(k * DEREZ_STEPS) / DEREZ_STEPS;
      },
      get black() {
        if (!dead) {
          return 0;
        }
        return age < 0 ? REST_BLACK : clamp((age - BLACK_FROM) / (DURATION - BLACK_FROM), 0, 1);
      },
      // dt: real seconds since the last frame.
      update(dt) {
        if (age < 0) {
          return;
        }
        age += dt;
        if (age >= DURATION) {
          finish();
        }
      },
      // Runs the callback when the sequence ends, or at once if none is playing.
      whenDone(callback) {
        if (age < 0) {
          callback();
        } else {
          waiting.push(callback);
        }
      },
    };
  }

  RC.ui.createDeath = createDeath;
})();
