(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;

  const { BOSS_COPY } = RC.data.bosses;

  // Seconds a key, a button or a finger is held to skip a film, and seconds the words that say
  // so stay once something has been pressed.
  const HOLD = 0.5;
  const TOLD = 2.5;

  // What the interface does while a boss's film plays (render/bosses.js): the HUD goes, black
  // bars come in as the film was cut with, and nothing the player presses reaches the frame.
  // Any film is skipped by holding anything down for HOLD. Nothing is written on the picture:
  // pressing anything brings up, in the lower bar, how to skip, in the words of the controls in
  // use, and a thin line there fills while it is held.
  function createFilm(sim, bosses) {
    const root = document.documentElement;
    const down = new Set();
    let held = 0;
    let told = 0;
    const words = document.createElement("p");
    words.className = "film-skip label";
    RC.ui.dom.requireElement("stage").append(words);

    function padHeld() {
      return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some((pad) => pad && pad.buttons.some((button) => button.pressed));
    }

    sim.on("filmBegan", () => {
      root.dataset.film = "";
      root.style.setProperty("--film-skip", 0);
      down.clear();
      held = 0;
      told = 0;
    });
    sim.on("filmEnded", () => {
      delete root.dataset.film;
      delete root.dataset.filmSkip;
    });
    window.addEventListener("keydown", (event) => bosses.filming && down.add(event.code), true);
    window.addEventListener("keyup", (event) => down.delete(event.code), true);
    window.addEventListener("pointerdown", (event) => bosses.filming && down.add(`pointer${event.pointerId}`), true);
    for (const lift of ["pointerup", "pointercancel"]) {
      window.addEventListener(lift, (event) => down.delete(`pointer${event.pointerId}`), true);
    }
    window.addEventListener("blur", () => down.clear());

    return {
      update(frameDt) {
        if (!bosses.filming) {
          return;
        }
        const pressing = down.size > 0 || padHeld();
        held = pressing ? held + frameDt : 0;
        told = pressing ? TOLD : Math.max(0, told - frameDt);
        if (told > 0) {
          const { pad, input } = root.dataset;
          words.textContent = BOSS_COPY.skip[pad ? "pad" : input === "touch" ? "touch" : "keys"];
          root.dataset.filmSkip = "";
        } else {
          delete root.dataset.filmSkip;
        }
        root.style.setProperty("--film-skip", clamp(held / HOLD, 0, 1));
        if (held >= HOLD) {
          bosses.skip();
        }
      },
    };
  }

  RC.ui.createFilm = createFilm;
})();
