(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;

  // Seconds a key, a button or a finger is held to skip a film.
  const HOLD = 0.5;

  // What the interface does while a boss's film plays (render/bosses.js): the HUD goes, black
  // bars come in as the film was cut with, and nothing the player presses reaches the frame.
  // A film a save has seen before is skipped by holding anything down for HOLD; a thin line in
  // the lower bar fills while it is held. Nothing is written on the picture.
  function createFilm(sim, bosses) {
    const root = document.documentElement;
    const down = new Set();
    let held = 0;

    function padHeld() {
      return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some((pad) => pad && pad.buttons.some((button) => button.pressed));
    }

    sim.on("filmBegan", () => {
      root.dataset.film = "";
      root.style.setProperty("--film-skip", 0);
      down.clear();
      held = 0;
    });
    sim.on("filmEnded", () => {
      delete root.dataset.film;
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
        held = bosses.skippable && (down.size > 0 || padHeld()) ? held + frameDt : 0;
        root.style.setProperty("--film-skip", clamp(held / HOLD, 0, 1));
        if (held >= HOLD) {
          bosses.skip();
        }
      },
    };
  }

  RC.ui.createFilm = createFilm;
})();
