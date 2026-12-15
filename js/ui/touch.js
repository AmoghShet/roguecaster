(function () {
  "use strict";
  const RC = globalThis.RC;
  const { TUNING } = RC.data.constants;
  const { TOUCH } = RC.data.copy;
  const { GRENADES } = RC.data.v3;
  const { requireElement, escapeHtml, trackStage } = RC.ui.dom;

  // A thumb landing in this share of the screen's width, from the left, starts the move stick;
  // anywhere else it turns the view.
  const MOVE_ZONE = 0.4;
  // Stick travel inside this share of its reach is rest.
  const DEAD_ZONE = 0.16;
  // How far a drag as long as a 16:9 stage is wide turns the view, in radians. Measured against
  // the stage's height, so a wider screen does not turn any slower under the thumb.
  const TURN_PER_STAGE = 3.6;
  const STAGE_SHAPE = 16 / 9;

  // Play by touch: a move stick under the left thumb, drag to turn under the right, and the
  // controls marked [data-touch] (Fire and Knife here, Pause and the weapon rack in the HUD).
  // It switches on at the first touch and stays on; until then the page is a mouse and keyboard game.
  function createTouch(sim) {
    const state = sim.state;
    const frame = requireElement("frame");
    const layer = requireElement("touch");
    const stage = trackStage();
    layer.innerHTML = `<div class="touch-stick hidden" id="touchStick"><i></i></div>
      <div class="touch-button knife" data-touch="melee">${escapeHtml(TOUCH.melee)}</div>
      <div class="touch-button grenade frag hidden" data-touch="frag">${escapeHtml(GRENADES.frag.label)}</div>
      <div class="touch-button grenade shock hidden" data-touch="shock">${escapeHtml(GRENADES.shock.label)}</div>
      <div class="touch-button fire" data-touch="fire">${escapeHtml(TOUCH.fire)}</div>`;
    requireElement("rotateNotice").textContent = TOUCH.rotate;
    const stickNode = requireElement("touchStick");
    const knob = stickNode.firstElementChild;
    const fireNode = layer.querySelector('[data-touch="fire"]');
    const grenadeNodes = [...layer.querySelectorAll(".grenade")];

    let active = false;
    // Each is the pointer doing that job, or null: { id, x } and, for the stick, its centre and reach.
    // A new touch takes a job over from the old one, so a finger whose lift the browser never
    // reported cannot leave a control dead.
    let stick = null;
    let look = null;
    let fire = null;

    function playing() {
      return state.running && !state.paused && state.overlayMode === "hidden";
    }

    function setStick(move, strafe) {
      state.stick.move = move;
      state.stick.strafe = strafe;
    }

    function release() {
      stick = null;
      look = null;
      fire = null;
      setStick(0, 0);
      stickNode.classList.add("hidden");
      fireNode.classList.remove("held");
    }

    function sync() {
      layer.classList.toggle("hidden", !active || !playing());
    }

    function pushStick(x, y) {
      let dx = (x - stick.x) / stick.reach;
      let dy = (y - stick.y) / stick.reach;
      const length = Math.hypot(dx, dy);
      if (length > 1) {
        dx /= length;
        dy /= length;
      }
      knob.style.transform = `translate(${dx * stick.reach}px, ${dy * stick.reach}px)`;
      const tilt = Math.min(1, length);
      const push = tilt <= DEAD_ZONE ? 0 : (tilt - DEAD_ZONE) / (1 - DEAD_ZONE) / tilt;
      setStick(-dy * push, dx * push);
    }

    function startStick(event) {
      stickNode.classList.remove("hidden");
      stickNode.style.left = `${event.clientX}px`;
      stickNode.style.top = `${event.clientY}px`;
      stick = { id: event.pointerId, x: event.clientX, y: event.clientY, reach: stickNode.offsetWidth / 2 };
      pushStick(event.clientX, event.clientY);
    }

    function shoot() {
      sim.applyMouseTurn();
      sim.fireActiveWeapon();
    }

    const actions = {
      pause() {
        sim.pauseRun();
      },
      swap() {
        sim.cycleWeapons(1);
      },
      melee() {
        sim.applyMouseTurn();
        sim.performMelee();
      },
      frag() {
        sim.applyMouseTurn();
        sim.throwGrenade("frag");
      },
      // The plate that counts a muster down is also what calls the wave in.
      call() {
        sim.callWave();
      },
      shock() {
        sim.applyMouseTurn();
        sim.throwGrenade("shock");
      },
      fire(event) {
        fire = { id: event.pointerId, x: event.clientX };
        fireNode.classList.add("held");
        shoot();
      },
    };

    frame.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch") {
        return;
      }
      if (!active) {
        active = true;
        document.documentElement.dataset.input = "touch";
        sync();
      }
      if (!playing()) {
        return;
      }
      const control = event.target.closest("[data-touch]");
      if (control) {
        actions[control.dataset.touch](event);
      } else if (event.clientX < window.innerWidth * MOVE_ZONE) {
        startStick(event);
      } else {
        look = { id: event.pointerId, x: event.clientX };
      }
    });

    frame.addEventListener("pointermove", (event) => {
      if (stick?.id === event.pointerId) {
        pushStick(event.clientX, event.clientY);
        return;
      }
      const turning = [look, fire].find((held) => held?.id === event.pointerId);
      if (turning) {
        state.mouseDelta +=
          ((event.clientX - turning.x) / (stage.height * STAGE_SHAPE)) * (TURN_PER_STAGE / TUNING.player.mouseTurnRate);
        turning.x = event.clientX;
      }
    });

    function lift(event) {
      if (stick?.id === event.pointerId) {
        stick = null;
        setStick(0, 0);
        stickNode.classList.add("hidden");
      } else if (look?.id === event.pointerId) {
        look = null;
      } else if (fire?.id === event.pointerId) {
        fire = null;
        fireNode.classList.remove("held");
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

    window.matchMedia("(orientation: portrait)").addEventListener("change", (event) => {
      if (event.matches && active) {
        sim.pauseRun();
      }
    });

    return {
      get active() {
        return active;
      },
      // Once a frame: Fire held down keeps firing as fast as the weapon allows.
      update() {
        if (fire && playing()) {
          shoot();
        }
        // The grenade buttons are there only with a belt, and stand dim while it is empty.
        const belted = active && sim.hasGrenadeBelt();
        for (const node of grenadeNodes) {
          node.classList.toggle("hidden", !belted);
          node.classList.toggle("empty", state.grenades.belt === 0);
        }
      },
    };
  }

  RC.ui.createTouch = createTouch;
})();
