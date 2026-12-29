(function () {
  "use strict";
  const RC = globalThis.RC;

  const MOVES = {
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
  };
  const CONFIRM = new Set(["Enter", "NumpadEnter", "Space"]);
  const KEY_FIELDS = ["action", "setting", "offerId", "slotKey", "upgradeId", "licenceId", "licenceToggle", "calibrationToggle", "seal", "startWeapon", "startWave", "startBuy", "weaponSlot", "shelf", "controlSet", "wager", "temperLane", "category", "entry"];
  // Lists that show what an item holds as soon as the cursor lands on it.
  const PREVIEW_ON_MOVE = ".codex-tab, .codex-entry";
  // A screen that cuts into play ignores confirms this long: Space and Mouse 1 are also fire, and a
  // held or mashed shot would otherwise restart the run or seat a module the moment it appears.
  // The page's first screen cuts into nothing, and takes presses from its first moment.
  const ARMING_MS = 450;
  // A control straight ahead always beats one off to the side; among those off to the side, a step
  // sideways costs this much more than a step along the move.
  const ACROSS_COST = 4;
  const OFF_BEAM = 1e6;

  function gap(aStart, aEnd, bStart, bEnd) {
    return Math.max(0, bStart - aEnd, aStart - bEnd);
  }

  // Every control the cursor can rest on. One that cannot do what it says yet (aria-disabled:
  // something that cannot be paid for, or is still sealed) is among them, so that a press on it
  // can be answered; one that is only a readout (disabled) is not.
  const LIVE = "button:not(:disabled)";

  // One cursor for the overlay, shared by keyboard and mouse: the control carrying [data-cursor],
  // which the pointer moves too. `screen` names what is on show; the cursor goes to that screen's
  // [data-cursor-home] when the screen changes and otherwise stays on the control it was on.
  // adjust(control, direction, held): a control marked [data-setting] is a bar, and with the
  // cursor on one, left and right are a step down and a step up it, not a move (held: the key is
  // repeating). refused(control): a press that came before the screen takes presses.
  function createNav(root, sim, adjust, refused) {
    let screen = null;
    let cursorKey = null;
    let shownBefore = false;
    let armedAt = 0;
    let arming = 0;
    // A press shows on its control at once and for at least this long, whatever made it
    // (styles: .pressed, --move-press). A pointer's own :active lasts only as long as the finger
    // is down, which can be one frame, and a key has none. The control last pressed is kept by
    // its key: what a press does may redraw it, and the look is put back on whatever now stands
    // in its place (sync).
    const pressedMs = RC.ui.dom.motionMs("press");
    let pressedKey = null;
    let pressing = 0;

    function keyOf(node) {
      for (const field of KEY_FIELDS) {
        if (node.dataset[field] !== undefined) {
          return `${field}:${node.dataset[field]}`;
        }
      }
      throw new Error(`Overlay control has no cursor key: ${node.outerHTML.slice(0, 80)}`);
    }

    function controls() {
      return [...root.querySelectorAll(LIVE)].filter((node) => node.offsetParent !== null && !node.closest("[inert]"));
    }

    // The look hangs on the attribute, not on :focus, which stops matching whenever the window
    // itself is not focused.
    function place(node) {
      cursorKey = keyOf(node);
      for (const marked of root.querySelectorAll("[data-cursor]")) {
        if (marked !== node) {
          marked.removeAttribute("data-cursor");
        }
      }
      node.setAttribute("data-cursor", "");
      if (document.activeElement !== node) {
        node.focus();
      }
    }

    function current(list) {
      return list.find((node) => keyOf(node) === cursorKey);
    }

    function press(node) {
      pressedKey = keyOf(node);
      node.classList.add("pressed");
      clearTimeout(pressing);
      pressing = setTimeout(() => {
        pressedKey = null;
        for (const pressed of root.querySelectorAll("button.pressed")) {
          pressed.classList.remove("pressed");
        }
      }, pressedMs);
    }

    function sync(nextScreen) {
      const list = controls();
      const entering = nextScreen !== screen;
      if (entering && screen === null && shownBefore) {
        armedAt = performance.now() + ARMING_MS;
        // Shown: the cursor is unlit until a press counts (styles: .overlay[data-arming]).
        root.dataset.arming = "";
        clearTimeout(arming);
        arming = setTimeout(() => delete root.dataset.arming, ARMING_MS);
      }
      shownBefore = true;
      screen = nextScreen;
      const kept = entering ? null : list.find((node) => keyOf(node) === cursorKey);
      const target = kept || list.find((node) => node.dataset.cursorHome !== undefined) || list[0];
      if (!target) {
        throw new Error(`Overlay screen "${nextScreen}" has nothing to select.`);
      }
      place(target);
      if (pressedKey !== null) {
        list.find((node) => keyOf(node) === pressedKey)?.classList.add("pressed");
      }
    }

    function clear() {
      screen = null;
      cursorKey = null;
      root.querySelector("[data-cursor]")?.removeAttribute("data-cursor");
      clearTimeout(arming);
      delete root.dataset.arming;
      if (root.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }

    function move(dx, dy) {
      const list = controls();
      const from = current(list);
      if (!from) {
        return;
      }
      const a = from.getBoundingClientRect();
      let best = null;
      let bestScore = Infinity;
      for (const node of list) {
        if (node === from) {
          continue;
        }
        const b = node.getBoundingClientRect();
        const travel = dx
          ? (b.left + b.width / 2 - a.left - a.width / 2) * dx
          : (b.top + b.height / 2 - a.top - a.height / 2) * dy;
        if (travel <= 1) {
          continue;
        }
        const along = dx ? gap(a.left, a.right, b.left, b.right) : gap(a.top, a.bottom, b.top, b.bottom);
        const across = dx ? gap(a.top, a.bottom, b.top, b.bottom) : gap(a.left, a.right, b.left, b.right);
        const score = along + (across > 0 ? OFF_BEAM + across * ACROSS_COST : 0);
        if (score < bestScore) {
          best = node;
          bestScore = score;
        }
      }
      if (!best) {
        return;
      }
      // Stepping into a list lands on the item it has selected, not the one that happens to be level.
      if (best.parentElement !== from.parentElement) {
        best = best.parentElement.querySelector(`:scope > ${LIVE}[aria-pressed="true"]`) || best;
      }
      place(best);
      sim.playSfx("uiMove");
      if (best.matches(PREVIEW_ON_MOVE)) {
        best.click();
      }
    }

    root.addEventListener("pointerdown", (event) => {
      const control = event.target.closest(LIVE);
      if (control && root.contains(control) && performance.now() >= armedAt) {
        press(control);
      }
    });

    root.addEventListener("mousemove", (event) => {
      const control = event.target.closest(LIVE);
      if (control && root.contains(control) && !control.hasAttribute("data-cursor")) {
        place(control);
      }
    });

    // The confirm keys act on key-down through handleKey; this stops the browser's own activation.
    root.addEventListener("keyup", (event) => {
      if (CONFIRM.has(event.code)) {
        event.preventDefault();
      }
    });

    root.addEventListener(
      "click",
      (event) => {
        // detail is 0 for a click made by code (the confirm key), which has its own check.
        if (event.detail > 0 && performance.now() < armedAt) {
          event.stopPropagation();
          const control = event.target.closest(LIVE);
          if (control) {
            refused(control);
          }
        }
      },
      true,
    );

    return {
      sync,
      clear,
      // Brings the cursor to a control a finger has taken hold of: a touch sends no mouse move.
      place,
      // Returns whether the key belonged to the overlay.
      handleKey(event) {
        if (screen === null) {
          return false;
        }
        const step = MOVES[event.code];
        if (step) {
          event.preventDefault();
          const at = current(controls());
          if (step[0] !== 0 && at?.dataset.setting !== undefined) {
            adjust(at, step[0], event.repeat);
          } else {
            move(step[0], step[1]);
          }
          return true;
        }
        if (CONFIRM.has(event.code)) {
          event.preventDefault();
          const at = event.repeat ? null : current(controls());
          if (at && performance.now() < armedAt) {
            refused(at);
          } else if (at) {
            press(at);
            at.click();
          }
          return true;
        }
        return false;
      },
    };
  }

  RC.ui.createNav = createNav;
})();
