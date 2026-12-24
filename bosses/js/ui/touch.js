(function () {
  "use strict";
  const RC = globalThis.RC;
  const { TUNING } = RC.data.constants;
  const { TOUCH } = RC.data.copy;
  const { GRENADES, OVERHEAD_RULES } = RC.data.v3;
  const { requireElement, escapeHtml, trackStage } = RC.ui.dom;

  // On its side: a thumb landing in this share of the screen's width, from the left, starts the
  // move stick; anywhere else it turns the view.
  const MOVE_ZONE = 0.4;
  // Upright: a thumb on this share of the pad, from the left, takes the stick.
  const PAD_MOVE_ZONE = 0.5;
  // Upright: how far a roll from one end of the turn wheel to the other turns the view, in radians.
  const WHEEL_TURN = Math.PI;
  // Upright, the stick is at full tilt this share of its well's width from where the thumb landed.
  const WELL_REACH = 0.4;
  // Stick travel inside this share of its reach is rest.
  const DEAD_ZONE = 0.16;
  // How far a drag as long as a 16:9 stage is wide turns the view, in radians. Measured against
  // the stage's height, so a wider screen does not turn any slower under the thumb.
  const TURN_PER_STAGE = 3.6;
  const STAGE_SHAPE = 16 / 9;
  // Seen from overhead, a thumb on Fire aims once it has gone this many pixels from where it
  // came down. Inside that it is a press, and the frame keeps facing as it was.
  const FIRE_AIM_SLACK = 12;

  // Play by touch: a move stick under the left thumb, a drag to turn, and the controls marked
  // [data-touch]. On its side the drag is anywhere right of the stick's ground, and the controls
  // are Fire and Knife here, Pause and the weapon rack in the HUD. Upright the controls are the
  // handheld's own (js/ui/deck.js), and the drag is on its turn wheel, which rolls with the view.
  // Either way, a drag that starts on Fire turns too. Seen from overhead that drag points the
  // frame instead (aimFromFire).
  // Where the screen is what the hand points with (a phone, a tablet) it is on from the start:
  // such a device has no keys, and one played on a controller may never be touched at all, yet
  // still needs what touch play brings (the pause hold's line for typing a code). Anywhere else
  // it switches on at the first touch and stays on; until then the page is a mouse and keyboard
  // game.
  function createTouch(sim) {
    const { hold } = RC.ui;
    const state = sim.state;
    const frame = requireElement("frame");
    const layer = requireElement("touch");
    const pad = requireElement("deckPad");
    const stage = trackStage();
    layer.innerHTML = `<div class="touch-stick hidden" id="touchStick"><i></i></div>
      <div class="touch-button knife" data-touch="melee">${escapeHtml(TOUCH.melee)}</div>
      <div class="touch-button grenade frag" data-touch="frag" data-belt="none">${escapeHtml(GRENADES.frag.label)}</div>
      <div class="touch-button grenade shock" data-touch="shock" data-belt="none">${escapeHtml(GRENADES.shock.label)}</div>
      <div class="touch-button fire" data-touch="fire">${escapeHtml(TOUCH.fire)}</div>`;
    requireElement("rotateNotice").textContent = TOUCH.rotate;
    // On its side the stick appears where the thumb lands. Upright it is the one in the pad's
    // well: it stays there and tilts to a thumb that may be anywhere on the pad's left.
    const floatingStick = requireElement("touchStick");
    const wellStick = requireElement("deckStick");
    const wheel = requireElement("deckWheel");
    const dial = wheel.firstElementChild;
    const fireNodes = [...frame.querySelectorAll('[data-touch="fire"]')];
    const grenadeNodes = [...frame.querySelectorAll('[data-touch="frag"], [data-touch="shock"]')];
    const viewNodes = [...frame.querySelectorAll('[data-touch="view"]')];
    let viewOwned = "no";
    const swapKey = pad.querySelector('[data-touch="swap"]');

    let active = false;
    // Each is the pointer doing that job, or null: { id, x } and, for the stick, its centre, its
    // reach and what shows it. A new touch takes a job over from the old one, so a finger whose
    // lift the browser never reported cannot leave a control dead.
    let stick = null;
    let look = null;
    let fire = null;
    // The touch that holds a grenade, seen from overhead.
    let holding = null;
    // "none": no belt to throw from. "empty": a belt with nothing on it. "ready".
    let belt = "none";
    // Whether there is a second weapon for the Swap key to bring up: "none" or "ready".
    let spare = "";
    // How far the wheel's ridges have been rolled, in pixels.
    let roll = 0;

    function playing() {
      return state.running && !state.paused && state.overlayMode === "hidden" && !sim.isFilmPlaying();
    }

    function setStick(move, strafe) {
      state.stick.move = move;
      state.stick.strafe = strafe;
    }

    function restStick() {
      stick = null;
      setStick(0, 0);
      floatingStick.classList.add("hidden");
      wellStick.classList.remove("held");
      wellStick.firstElementChild.style.transform = "";
    }

    function restLook() {
      look = null;
      wheel.classList.remove("held");
    }

    function release() {
      restStick();
      restLook();
      fire = null;
      holding = null;
      for (const node of fireNodes) {
        node.classList.remove("held");
      }
    }

    function sync() {
      layer.classList.toggle("hidden", !active || !playing());
    }

    function switchOn() {
      active = true;
      document.documentElement.dataset.input = "touch";
      sync();
    }

    function pushStick(x, y) {
      let dx = (x - stick.x) / stick.reach;
      let dy = (y - stick.y) / stick.reach;
      const length = Math.hypot(dx, dy);
      if (length > 1) {
        dx /= length;
        dy /= length;
      }
      stick.knob.style.transform = `translate(${dx * stick.travel}px, ${dy * stick.travel}px)`;
      const tilt = Math.min(1, length);
      const push = tilt <= DEAD_ZONE ? 0 : (tilt - DEAD_ZONE) / (1 - DEAD_ZONE) / tilt;
      setStick(-dy * push, dx * push);
    }

    function startStick(event) {
      const node = hold.portrait ? wellStick : floatingStick;
      const knob = node.firstElementChild;
      stick = { id: event.pointerId, x: event.clientX, y: event.clientY, knob };
      if (hold.portrait) {
        node.classList.add("held");
        stick.reach = node.offsetWidth * WELL_REACH;
        stick.travel = (node.offsetWidth - knob.offsetWidth) / 2;
      } else {
        node.classList.remove("hidden");
        node.style.left = `${event.clientX}px`;
        node.style.top = `${event.clientY}px`;
        stick.reach = node.offsetWidth / 2;
        stick.travel = stick.reach;
      }
      pushStick(event.clientX, event.clientY);
    }

    function movesFrom(event) {
      return hold.portrait
        ? pad.contains(event.target) && event.clientX < window.innerWidth * PAD_MOVE_ZONE
        : event.clientX < window.innerWidth * MOVE_ZONE;
    }

    function shoot() {
      sim.applyMouseTurn();
      sim.fireActiveWeapon();
    }

    // Seen from overhead, Fire is also what aims: held and pushed, it points the frame the way
    // the thumb has gone from where it came down, as that way lies on the picture. The rifle
    // fires as it is aimed. A weapon that fires once fires when the thumb lifts, so that its one
    // shot goes where it was pointed and not where the frame happened to face at the press.
    function firesWhileHeld() {
      return !sim.overhead || state.activeWeaponId === "rifle";
    }

    // A grenade's button throws it. Seen from overhead it holds it, which shows where it will
    // land, and the thumb lifting throws it.
    function lob(event, type) {
      sim.applyMouseTurn();
      if (!sim.overhead) {
        sim.throwGrenade(type);
      } else if (sim.holdGrenade(type)) {
        holding = event.pointerId;
      }
    }

    function aimFromFire(event) {
      const across = event.clientX - fire.fromX;
      const down = event.clientY - fire.fromY;
      if (Math.hypot(across, down) < FIRE_AIM_SLACK) {
        return;
      }
      // The floor lies back from the lens, so a step up the picture is a longer step on it.
      const angle = OVERHEAD_RULES.yaw + Math.atan2(across, -down / Math.sin(OVERHEAD_RULES.pitch));
      sim.aimAt(state.player.x + Math.cos(angle), state.player.y + Math.sin(angle));
    }

    const actions = {
      pause() {
        sim.pauseRun();
      },
      // Once the view is open to the save: between the frame's own view and the one from overhead.
      view() {
        sim.switchView();
      },
      swap() {
        sim.cycleWeapons(1);
      },
      melee() {
        sim.applyMouseTurn();
        sim.performMelee();
      },
      frag(event) {
        lob(event, "frag");
      },
      // The plate that counts a muster down is also what calls the wave in.
      call() {
        sim.callWave();
      },
      shock(event) {
        lob(event, "shock");
      },
      turn(event) {
        look = { id: event.pointerId, x: event.clientX };
        wheel.classList.add("held");
      },
      fire(event) {
        fire = { id: event.pointerId, x: event.clientX, fromX: event.clientX, fromY: event.clientY };
        for (const node of fireNodes) {
          node.classList.add("held");
        }
        if (firesWhileHeld()) {
          shoot();
        }
      },
    };

    frame.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch") {
        return;
      }
      if (!active) {
        switchOn();
      }
      if (!playing()) {
        return;
      }
      const control = event.target.closest("[data-touch]");
      if (control) {
        actions[control.dataset.touch](event);
      } else if (movesFrom(event)) {
        startStick(event);
      } else if (!hold.portrait) {
        look = { id: event.pointerId, x: event.clientX };
      }
    });

    frame.addEventListener("pointermove", (event) => {
      if (stick?.id === event.pointerId) {
        pushStick(event.clientX, event.clientY);
        return;
      }
      if (sim.overhead && fire?.id === event.pointerId) {
        aimFromFire(event);
        return;
      }
      const turning = [look, fire].find((held) => held?.id === event.pointerId);
      if (turning) {
        const dragged = event.clientX - turning.x;
        const turn = hold.portrait ? (dragged / dial.offsetWidth) * WHEEL_TURN : (dragged / (stage.height * STAGE_SHAPE)) * TURN_PER_STAGE;
        state.mouseDelta += turn / TUNING.player.mouseTurnRate;
        turning.x = event.clientX;
        if (hold.portrait) {
          roll += dragged;
          wheel.style.setProperty("--roll", `${roll}px`);
        }
      }
    });

    function lift(event) {
      if (stick?.id === event.pointerId) {
        restStick();
      } else if (look?.id === event.pointerId) {
        restLook();
      } else if (holding === event.pointerId) {
        holding = null;
        sim.releaseGrenade();
      } else if (fire?.id === event.pointerId) {
        if (event.type === "pointerup" && !firesWhileHeld() && playing()) {
          shoot();
        }
        fire = null;
        for (const node of fireNodes) {
          node.classList.remove("held");
        }
      }
    }
    frame.addEventListener("pointerup", lift);
    frame.addEventListener("pointercancel", lift);

    // During play a touch is only ever a control. Cancelling it here stops the browser turning it
    // into a scroll, a zoom, a text selection or the late mouse click it sends for old pages, which
    // the canvas would take for a shot.
    frame.addEventListener(
      "touchstart",
      (event) => {
        if (playing()) {
          event.preventDefault();
        }
      },
      { passive: false },
    );

    sim.on("overlay", () => {
      release();
      sync();
    });

    if (window.matchMedia("(pointer: coarse)").matches) {
      switchOn();
    }

    // Turning the phone moves every control out from under the thumbs.
    hold.onChange(() => {
      release();
      if (active) {
        sim.pauseRun();
      }
    });

    return {
      get active() {
        return active;
      },
      // Once a frame: Fire held down keeps firing as fast as the weapon allows, and the controls
      // that have nothing to act on yet are shown dark.
      update() {
        if (fire && playing() && firesWhileHeld()) {
          shoot();
        }
        const next = !active || !sim.hasGrenadeBelt() ? "none" : state.grenades.belt === 0 ? "empty" : "ready";
        if (next !== belt) {
          belt = next;
          for (const node of grenadeNodes) {
            node.dataset.belt = next;
          }
        }
        const owned = sim.canSwitchView() ? "yes" : "no";
        if (owned !== viewOwned) {
          viewOwned = owned;
          for (const node of viewNodes) {
            node.dataset.owned = owned;
          }
        }
        const held = state.weaponInventory.length > 1 ? "ready" : "none";
        if (held !== spare) {
          spare = held;
          swapKey.dataset.spare = held;
        }
      },
    };
  }

  RC.ui.createTouch = createTouch;
})();
