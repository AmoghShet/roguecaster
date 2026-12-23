(function () {
  "use strict";
  const RC = globalThis.RC;
  const { PAD_RULES, PAD_COPY, OVERHEAD_RULES } = RC.data.v3;
  const { TUNING } = RC.data.constants;

  // A controller, read once a frame through the browser's Gamepad API. It feeds what keys and
  // touch feed: the sim's move stick, its turn, its overhead aim and its actions; in a menu it
  // moves the cursor as arrow keys do. It is taken up at its first press or push, and given up
  // when a key, a mouse or a finger is used: while it is in use the page's root carries
  // data-pad, its make ("xbox" or "playstation"), which is what the page's words go by.
  // The buttons of the browser's standard layout, by what this game does with each.
  const BUTTON = { confirm: 0, back: 1, call: 2, swap: 3, shock: 4, melee: 5, frag: 6, fire: 7, pause: 9, view: 11, up: 12, down: 13, left: 14, right: 15 };
  // A trigger is a button that reports how far it is pulled.
  const TRIGGERS = [BUTTON.frag, BUTTON.fire];
  const MENU_KEYS = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
  const GRENADES = { [BUTTON.frag]: "frag", [BUTTON.shock]: "shock" };

  // handleKey(press): the overlay's own key handler. goBack(): what Escape does in a menu.
  // takeAim(): the aim is the controller's now, not a cursor's. unlock(): sound may start.
  function createPad(sim, { handleKey, goBack, takeAim, unlock }) {
    const state = sim.state;
    const root = document.documentElement;
    let held = [];
    let moving = false;
    let make = null;
    // The button a grenade is held on, seen from overhead, or null.
    let grenade = null;
    // The menu direction held, and the seconds until it repeats.
    const repeat = { way: null, left: 0 };

    // The first controller with the standard layout: a browser that does not know a
    // controller's layout cannot say which of its buttons is which.
    function pick() {
      for (const pad of navigator.getGamepads()) {
        if (pad && pad.connected && pad.mapping === "standard") {
          return pad;
        }
      }
      return null;
    }

    // A stick's push past its rest, 0 to 1, with up as positive y.
    function stick(x, y) {
      const size = Math.hypot(x, y);
      if (size < PAD_RULES.dead) {
        return { x: 0, y: 0, push: 0, raw: size };
      }
      const push = (Math.min(size, 1) - PAD_RULES.dead) / (1 - PAD_RULES.dead);
      return { x: (x / size) * push, y: (-y / size) * push, push, raw: size };
    }

    function rest() {
      if (moving) {
        state.stick.move = 0;
        state.stick.strafe = 0;
        moving = false;
      }
      if (grenade !== null) {
        sim.releaseGrenade();
        grenade = null;
      }
      repeat.way = null;
    }

    function giveUp() {
      if (make === null) {
        return;
      }
      rest();
      make = null;
      delete root.dataset.pad;
    }

    function press(code) {
      handleKey({ code, repeat: false, preventDefault() {} });
    }

    function menu(pressed, down, left, dt) {
      rest();
      const way = ["up", "down", "left", "right"].find((each) => pressed[BUTTON[each]])
        ?? (left.push < 0.5 ? null : Math.abs(left.x) > Math.abs(left.y) ? (left.x > 0 ? "right" : "left") : left.y > 0 ? "up" : "down");
      if (way !== repeat.way) {
        repeat.way = way;
        repeat.left = PAD_RULES.repeat[0];
        if (way) {
          press(MENU_KEYS[way]);
        }
      } else if (way) {
        repeat.left -= dt;
        if (repeat.left <= 0) {
          repeat.left = PAD_RULES.repeat[1];
          press(MENU_KEYS[way]);
        }
      }
      if (down(BUTTON.confirm)) {
        press("Enter");
      }
      // Start leaves a pause as it entered it.
      if (down(BUTTON.back) || (down(BUTTON.pause) && state.paused)) {
        goBack();
      }
    }

    function play(pressed, down, up, left, right, dt) {
      const { player } = state;
      if (left.push > 0 || moving) {
        state.stick.move = left.y;
        state.stick.strafe = left.x;
        moving = left.push > 0;
      }
      if (!sim.overhead) {
        // A turn is asked for as a mouse asks for one, so the player's turn sensitivity scales it.
        state.mouseDelta += (Math.sign(right.x) * Math.abs(right.x) ** PAD_RULES.curve * PAD_RULES.turn * dt) / TUNING.player.mouseTurnRate;
      } else if (right.raw >= PAD_RULES.aim) {
        // The floor lies back from the lens, so a push up the picture is a longer step on it.
        const angle = OVERHEAD_RULES.yaw + Math.atan2(right.x, right.y / Math.sin(OVERHEAD_RULES.pitch));
        sim.aimAt(player.x + Math.cos(angle), player.y + Math.sin(angle));
        sim.lobReach = right.push * PAD_RULES.lob;
        takeAim();
      }
      // The rifle fires for as long as the trigger is held; every other weapon once a pull.
      if (down(BUTTON.fire) || (pressed[BUTTON.fire] && state.activeWeaponId === "rifle")) {
        sim.applyMouseTurn();
        sim.fireActiveWeapon();
      }
      if (down(BUTTON.melee)) {
        sim.applyMouseTurn();
        sim.performMelee();
      }
      for (const [button, type] of Object.entries(GRENADES)) {
        if (down(Number(button))) {
          sim.applyMouseTurn();
          // Seen from overhead the grenade is held, which shows where it will land, and letting
          // go throws it.
          if (!sim.overhead) {
            sim.throwGrenade(type);
          } else if (sim.holdGrenade(type)) {
            grenade = Number(button);
          }
        }
      }
      if (grenade !== null && up(grenade)) {
        sim.releaseGrenade();
        grenade = null;
      }
      if (down(BUTTON.swap)) {
        sim.cycleWeapons(1);
      }
      if (down(BUTTON.call)) {
        sim.callWave();
      }
      if (down(BUTTON.view)) {
        sim.switchView();
      }
      if (down(BUTTON.pause)) {
        sim.pauseRun();
      }
    }

    return {
      // Once a frame, after a cursor's aim has been taken.
      update(dt) {
        // A browser gives a page no controllers unless it was served securely.
        const pad = navigator.getGamepads ? pick() : null;
        if (!pad) {
          giveUp();
          held = [];
          return;
        }
        const pressed = pad.buttons.map((button, index) => (TRIGGERS.includes(index) ? button.value >= PAD_RULES.trigger : button.pressed));
        const down = (index) => pressed[index] && !held[index];
        const up = (index) => !pressed[index] && Boolean(held[index]);
        const left = stick(pad.axes[0], pad.axes[1]);
        const right = stick(pad.axes[2], pad.axes[3]);
        if (make === null && (pressed.some(Boolean) || left.push > 0 || right.push > 0)) {
          make = PAD_COPY.sony.test(pad.id) ? "playstation" : "xbox";
          root.dataset.pad = make;
          unlock();
        }
        if (make !== null) {
          if (!state.running || state.paused || state.overlayMode !== "hidden") {
            menu(pressed, down, left, dt);
          } else {
            play(pressed, down, up, left, right, dt);
          }
        }
        held = pressed;
      },
      // Another way of playing has been used.
      giveUp,
    };
  }

  RC.ui.createPad = createPad;
})();
