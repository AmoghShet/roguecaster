(function () {
  "use strict";
  const RC = globalThis.RC;
  const { PAD_RULES, PAD_COPY, OVERHEAD_RULES } = RC.data.v3;
  const { TUNING } = RC.data.constants;

  // A controller, read once a frame through the browser's Gamepad API. It feeds what keys and
  // touch feed: the sim's move stick, its turn, its overhead aim and its actions; in a menu it
  // moves the cursor as arrow keys do. It is taken up by a change: a button newly pressed or a
  // stick newly pushed from rest. A stick that rests off its centre, or a thumb left on one, is
  // not a change, so such a controller cannot keep the game from the keys or from touch. It is
  // given up when a key, a mouse or a finger is used. While it is in use the page's root carries
  // data-pad, its make ("xbox" or "playstation"): the page's words go by it, and the touch
  // controls stand down. data-pad-make stays after it is given up, so that the Controls screen
  // can go on naming that controller's buttons.
  // The buttons of the browser's standard layout, by what this game does with each.
  const BUTTON = { confirm: 0, back: 1, call: 2, swap: 3, fire: 5, frag: 6, shock: 7, pause: 9, view: 10, up: 12, down: 13, left: 14, right: 15 };
  // The knife is on two: the left bumper, and a press of the right stick.
  const MELEE = [4, 11];
  // A trigger is a button that reports how far it is pulled.
  const TRIGGERS = [6, 7];
  const WAYS = ["up", "down", "left", "right"];
  const MENU_KEYS = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
  const GRENADES = { [BUTTON.frag]: "frag", [BUTTON.shock]: "shock" };

  // handleKey(press): the overlay's own key handler. goBack(): what Escape does in a menu.
  // takeAim(): the aim is the controller's now, not a cursor's. unlock(): sound may start.
  function createPad(sim, { handleKey, goBack, takeAim, unlock }) {
    const state = sim.state;
    const root = document.documentElement;
    let held = [];
    // Whether each stick was off its rest on the last frame, and whether the controller in use
    // has anything pressed or pushed now.
    let leftOut = false;
    let rightOut = false;
    let busy = false;
    let moving = false;
    let make = null;
    // Where the controller last acted: "play", "menu", or null before it has.
    let mode = null;
    // The button a grenade is held on, seen from overhead, or null.
    let grenade = null;
    // A menu's cursor: the direction in force, the seconds until it repeats, the way the stick
    // is tilted, and whether the direction was already held when the menu came up.
    const cursor = { way: null, left: 0, tilt: null, carried: false };

    // A page gets no controllers unless it was served securely (the browser then has no way to
    // ask for them), and one framed by another site may be refused them: there the asking throws.
    function allowed() {
      try {
        navigator.getGamepads();
        return true;
      } catch {
        return false;
      }
    }
    const readable = Boolean(navigator.getGamepads) && allowed();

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

    function live() {
      return state.running && !state.paused && state.overlayMode === "hidden" && !sim.isFilmPlaying();
    }

    function leavePlay() {
      if (moving) {
        state.stick.move = 0;
        state.stick.strafe = 0;
        moving = false;
      }
      if (grenade !== null) {
        sim.releaseGrenade();
        grenade = null;
      }
    }

    // What the menu's cursor remembers is kept: a mouse that twitches while a direction is held
    // must not make that direction a new press.
    function giveUp() {
      if (make === null) {
        return;
      }
      leavePlay();
      make = null;
      busy = false;
      delete root.dataset.pad;
    }

    // repeat: a direction still held, pressed again by the stick's own repeat.
    function press(code, repeat = false) {
      handleKey({ code, repeat, preventDefault() {} });
    }

    // The way the left stick is tilted, for a menu: it has to be pushed well over to count, and
    // then counts until it is nearly home again.
    function tilt(left) {
      const { on, off, clear } = PAD_RULES.menu;
      if (left.push < (cursor.tilt === null ? on : off)) {
        return null;
      }
      const across = Math.abs(left.x);
      const along = Math.abs(left.y);
      // Near a diagonal it stays the way it was: a thumb's wobble there is not a change of mind.
      if (cursor.tilt !== null && Math.max(across, along) < Math.min(across, along) * clear) {
        return cursor.tilt;
      }
      return across > along ? (left.x > 0 ? "right" : "left") : left.y > 0 ? "up" : "down";
    }

    function menu(pressed, down, left, dt) {
      leavePlay();
      cursor.tilt = tilt(left);
      const way = WAYS.find((each) => pressed[BUTTON[each]]) ?? cursor.tilt;
      // The frame was walking when this screen came up: the stick has to come home before it
      // moves anything here.
      if (mode === "play") {
        cursor.carried = way !== null;
      }
      mode = "menu";
      cursor.carried = cursor.carried && way !== null;
      if (!cursor.carried && way !== null) {
        if (way !== cursor.way) {
          cursor.left = PAD_RULES.repeat[0];
          press(MENU_KEYS[way]);
        } else {
          cursor.left -= dt;
          if (cursor.left <= 0) {
            cursor.left = PAD_RULES.repeat[1];
            press(MENU_KEYS[way], true);
          }
        }
      }
      cursor.way = way;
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
      mode = "play";
      cursor.way = null;
      cursor.tilt = null;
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
      // The rifle fires for as long as its button is held; every other weapon once a press.
      if (down(BUTTON.fire) || (pressed[BUTTON.fire] && state.activeWeaponId === "rifle")) {
        sim.applyMouseTurn();
        sim.fireActiveWeapon();
      }
      if (MELEE.some(down)) {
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
        const pad = readable ? pick() : null;
        if (!pad) {
          // The controller being played on has gone (its battery, its radio): the fight is held
          // for its player rather than fought without them.
          if (make !== null && live()) {
            sim.pauseRun();
          }
          giveUp();
          held = [];
          leftOut = false;
          rightOut = false;
          busy = false;
          return;
        }
        const pressed = pad.buttons.map((button, index) => (TRIGGERS.includes(index) ? button.value >= PAD_RULES.trigger : button.pressed));
        const down = (index) => pressed[index] && !held[index];
        const up = (index) => !pressed[index] && Boolean(held[index]);
        const left = stick(pad.axes[0], pad.axes[1]);
        const right = stick(pad.axes[2], pad.axes[3]);
        const changed = pressed.some((on, index) => on && !held[index]) || (left.push > 0 && !leftOut) || (right.push > 0 && !rightOut);
        if (make === null && changed) {
          make = PAD_COPY.sony.test(pad.id) ? "playstation" : "xbox";
          root.dataset.pad = make;
          root.dataset.padMake = make;
          unlock();
        }
        if (make !== null) {
          if (live()) {
            play(pressed, down, up, left, right, dt);
          } else {
            menu(pressed, down, left, dt);
          }
        }
        held = pressed;
        leftOut = left.push > 0;
        rightOut = right.push > 0;
        busy = make !== null && (leftOut || rightOut || pressed.some(Boolean));
      },
      // Whether the controller is in use with something pressed or pushed.
      busy: () => busy,
      // Another way of playing has been used.
      giveUp,
    };
  }

  RC.ui.createPad = createPad;
})();
