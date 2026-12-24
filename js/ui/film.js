(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { requireElement } = RC.ui.dom;
  const { BOSS_RULES, BOSS_COPY } = RC.data.bosses;
  const { PAD_COPY } = RC.data.v3;

  // The controller's bottom face button (A, or Cross), in the standard layout.
  const PAD_BOTTOM = 0;

  // What the interface does while a boss's film plays (render/bosses.js): the HUD goes, black
  // bars come in as the film was cut with, and nothing the player presses reaches the frame.
  //
  // A film is skipped by one control and no other, held for BOSS_RULES.skipHold seconds: Space
  // on a keyboard, the bottom face button on a controller, and on a touch screen the skip
  // control itself. It is on show for as long as the film plays, off the picture (in the lower
  // bar; under the screen on a phone held upright), says which control it is in the words of
  // the controls in use, and carries a bar that fills while it is held and empties when it is
  // let go. A press counts only if it began after the film did: the frame walks in to a boss,
  // so whatever was held on the way in (a key to walk, a button to fire) is not a hold to skip.
  function createFilm(sim, bosses) {
    const root = document.documentElement;
    const stage = requireElement("stage");
    const deckPad = requireElement("deckPad");
    const node = document.createElement("div");
    node.className = "film-skip";
    node.innerHTML = '<span class="film-skip-words label"></span><span class="film-skip-bar"><i></i></span>';
    const words = node.firstElementChild;
    stage.append(node);

    // What is holding it: Space, a finger on the control (its pointer id), the controller's button.
    let space = false;
    let finger = null;
    // Whether the controller's button has been seen up since the film began.
    let padFree = false;
    let held = 0;

    function padDown() {
      return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some((pad) => pad && pad.buttons[PAD_BOTTOM] && pad.buttons[PAD_BOTTOM].pressed);
    }

    function letGo() {
      space = false;
      finger = null;
      padFree = false;
      held = 0;
      root.style.setProperty("--film-skip", 0);
      delete root.dataset.filmHeld;
    }

    sim.on("filmBegan", () => {
      root.dataset.film = "";
      letGo();
    });
    sim.on("filmEnded", () => {
      delete root.dataset.film;
      letGo();
    });
    window.addEventListener("keydown", (event) => {
      if (bosses.filming && event.code === "Space" && !event.repeat) {
        space = true;
      }
    }, true);
    window.addEventListener("keyup", (event) => {
      if (event.code === "Space") {
        space = false;
      }
    }, true);
    node.addEventListener("pointerdown", (event) => {
      if (bosses.filming) {
        finger = event.pointerId;
        event.preventDefault();
      }
    });
    for (const lift of ["pointerup", "pointercancel"]) {
      window.addEventListener(lift, (event) => {
        if (event.pointerId === finger) {
          finger = null;
        }
      }, true);
    }
    window.addEventListener("blur", () => {
      space = false;
      finger = null;
    });

    return {
      update(frameDt) {
        if (!bosses.filming) {
          return;
        }
        // On its side the control is in the film's lower bar; upright it is in the pad's place.
        const home = "portrait" in root.dataset ? deckPad : stage;
        if (node.parentNode !== home) {
          home.append(node);
        }
        const { pad, input } = root.dataset;
        const said = pad ? BOSS_COPY.skip.pad(PAD_COPY.names[pad]) : input === "touch" ? BOSS_COPY.skip.touch : BOSS_COPY.skip.keys;
        if (words.textContent !== said) {
          words.textContent = said;
        }
        const button = padDown();
        padFree = padFree || !button;
        const holding = space || finger !== null || (button && padFree);
        held = holding ? held + frameDt : 0;
        root.style.setProperty("--film-skip", clamp(held / BOSS_RULES.skipHold, 0, 1));
        if (holding) {
          root.dataset.filmHeld = "";
        } else {
          delete root.dataset.filmHeld;
        }
        if (held >= BOSS_RULES.skipHold) {
          bosses.skip();
        }
      },
    };
  }

  RC.ui.createFilm = createFilm;
})();
