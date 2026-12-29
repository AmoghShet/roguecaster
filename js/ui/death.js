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
  // The frame cast in as a descent begins: the picture the death ends on, played back, over
  // play that is already live. The first descent since the page was opened is cast in full
  // (`first`), every one after it briefly (`again`), and on a device that asks for less motion
  // the picture only comes up out of black (`calm`). In seconds from the descent's first frame:
  //   black   the picture is out until the first, and clear by the second
  //   derez   its detail comes back between these, in the death's steps
  //   raise   the weapon comes up into view between these
  //   length  when the cast is over (the instruments' own timing is in styles/main.css)
  const CAST = {
    first: { black: [0.25, 0.7], derez: [0.35, 1.4], raise: [0.75, 1.25], length: 1.9 },
    again: { black: [0, 0.2], derez: [0.05, 0.55], raise: [0.1, 0.45], length: 0.9 },
    calm: { black: [0, 0.3], derez: null, raise: null, length: 0.3 },
    // Back from a refit: the picture and the weapon are as they were; only the instruments,
    // which the refit's screen put out, come on again.
    back: { black: null, derez: null, raise: null, length: 0.7 },
  };
  const through = (age, [from, to]) => clamp((age - from) / (to - from), 0, 1);

  // The frame's death, between the killing hit and the game-over screen: one clock that the
  // picture, the HUD, the sound and the menus all follow. The sim knows nothing of it; it ends the
  // run exactly as v1 did. The same picture is played back as the next descent begins (CAST).
  //   active   the death is playing
  //   fall     0..1, the frame slumping; stays at 1 while the game-over screen is up
  //   derez    0..1 in steps, the view losing detail; stays at 1 likewise. Coming back, in a cast
  //   black    0..1, the picture going out, or in a cast coming up
  //   lowered  0..1, how far the weapon is still down in a cast
  // "frameCast" { kind } is told as a cast begins, for whoever sounds it.
  function createDeath(sim) {
    const stage = requireElement("stage");
    const waiting = [];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let age = -1;
    let dead = false;
    // The cast under way, { kind, age }, or null; and whether a descent has begun on this page.
    let cast = null;
    let castBefore = false;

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
      cast = null;
      delete stage.dataset.cast;
    }

    // A key still held from the fight is not a press: the trigger's own repeats would cut every
    // death that came while firing down to SKIP_AFTER.
    function skip(event) {
      if (age >= SKIP_AFTER && !event.repeat && (event.type === "pointerdown" || SKIP_KEYS.has(event.code))) {
        finish();
      }
    }

    sim.on("runEnded", () => {
      age = 0;
      dead = true;
      stage.dataset.dead = "";
    });
    sim.on("runReset", clear);
    sim.on("runBegan", () => {
      cast = { kind: calm.matches ? "calm" : castBefore ? "again" : "first", age: 0 };
      castBefore = true;
      stage.dataset.cast = cast.kind;
      sim.emit("frameCast", { kind: cast.kind });
    });
    let screen = "hidden";
    sim.on("overlay", ({ mode }) => {
      if (mode !== "gameover") {
        clear();
      }
      if (mode === "hidden" && screen === "intermission" && sim.state.running && !calm.matches) {
        cast = { kind: "back", age: 0 };
        stage.dataset.cast = "back";
      }
      screen = mode;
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
        if (cast) {
          const { derez } = CAST[cast.kind];
          return derez ? Math.ceil((1 - through(cast.age, derez)) * DEREZ_STEPS) / DEREZ_STEPS : 0;
        }
        if (!dead) {
          return 0;
        }
        const k = age < 0 ? 1 : clamp((age - DEREZ_FROM) / (BLACK_FROM - DEREZ_FROM), 0, 1);
        return Math.ceil(k * DEREZ_STEPS) / DEREZ_STEPS;
      },
      get black() {
        if (cast) {
          const { black } = CAST[cast.kind];
          return black ? 1 - through(cast.age, black) : 0;
        }
        if (!dead) {
          return 0;
        }
        return age < 0 ? REST_BLACK : clamp((age - BLACK_FROM) / (DURATION - BLACK_FROM), 0, 1);
      },
      get lowered() {
        if (!cast || !CAST[cast.kind].raise) {
          return 0;
        }
        return 1 - through(cast.age, CAST[cast.kind].raise);
      },
      // dt: real seconds since the last frame.
      update(dt) {
        if (cast) {
          cast.age += dt;
          if (cast.age >= CAST[cast.kind].length) {
            cast = null;
            delete stage.dataset.cast;
          }
        }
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
