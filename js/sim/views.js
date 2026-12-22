(function () {
  "use strict";
  const RC = globalThis.RC;
  const { OVERHEAD_RULES } = RC.data.v3;
  const proto = RC.sim.proto;
  const LICENCE = "relaySight";

  // The view of a descent (V3): the frame's own, or overhead (OVERHEAD_RULES).
  //   sim.overhead       the view that steering and the rules go by
  //   state.viewSwitch   a switch under way: { to, left }, the view it is going to and the seconds
  //                      left of it, or null. Told as "viewSwitch" { to, seconds }.
  //   state.viewed       "overhead" once the descent has been seen from overhead, else "eye":
  //                      the table its best score and deepest wave go on
  // The overhead view is a licence. With it the view is switched at will and the descent counts
  // in full. Without it a test code opens the switch until the page is loaded again
  // (sim.v3.viewOpened), and a descent seen from overhead then sets no record.
  proto.ownsOverhead = function () {
    return this.hasLicence(LICENCE);
  };

  proto.canSwitchView = function () {
    return this.ownsOverhead() || this.v3.viewOpened;
  };

  // Switches the view. It takes OVERHEAD_RULES.switch.time seconds, the descent goes on through
  // them, and the frame cannot fire, cut or throw until they are over: a look from above is not
  // free. Steering changes half way. Returns whether a switch began.
  proto.switchView = function () {
    const state = this.state;
    if (!this.canSwitchView()) {
      return false;
    }
    // Between descents, and on the pause screen where a phone types its codes, there is no
    // moment to play out.
    if (!state.running || state.paused) {
      this.setOverhead(!this.overhead);
      return true;
    }
    if (state.gameOver || state.viewSwitch || state.armament.windUp !== null) {
      return false;
    }
    const { time } = OVERHEAD_RULES.switch;
    state.viewSwitch = { to: !this.overhead, left: time };
    state.player.fireCooldown = Math.max(state.player.fireCooldown, time);
    state.player.meleeCooldown = Math.max(state.player.meleeCooldown, time);
    state.grenades.readyAt = Math.max(state.grenades.readyAt, state.time + time);
    state.grenades.held = null;
    this.emit("viewSwitch", { to: state.viewSwitch.to, seconds: time });
    return true;
  };

  // The best score of the table the descent under way is on.
  proto.getStandingBest = function () {
    return this.state.viewed === "overhead" ? this.v3.save.bests.overhead.score : this.state.bestScore;
  };

  // A descent seen from overhead sets that view's best score, and leaves first person's alone.
  proto.saveOverheadScore = function () {
    const best = this.v3.save.bests.overhead;
    if (this.state.score > best.score) {
      best.score = this.state.score;
      this.saveV3();
    }
  };

  // The deepest wave of the view the descent is on. (state.deepestWave, which opens what waves
  // open, is the deepest in either.)
  proto.noteViewWave = function () {
    const state = this.state;
    if (state.overridden || this.v3.classic) {
      return;
    }
    const best = this.v3.save.bests[state.viewed];
    if (state.wave > best.wave) {
      best.wave = state.wave;
      this.saveV3();
    }
  };

  RC.sim.wiring.push((sim) => {
    sim.v3.viewOpened = false;
    sim.state.viewSwitch = null;
    sim.state.viewed = "eye";
    const seen = () => {
      sim.state.viewed = "overhead";
      if (!sim.ownsOverhead()) {
        sim.state.overridden = true;
      }
    };
    sim.on("runReset", () => {
      sim.state.viewSwitch = null;
      sim.state.viewed = "eye";
      if (sim.overhead && !sim.v3.classic) {
        seen();
      }
    });
    sim.on("view", ({ overhead }) => {
      if (overhead && sim.state.running) {
        seen();
      }
    });
    sim.on("tick", ({ dt }) => {
      const shift = sim.state.viewSwitch;
      if (!shift) {
        return;
      }
      const half = OVERHEAD_RULES.switch.time / 2;
      const before = shift.left;
      shift.left -= dt;
      if (before > half && shift.left <= half) {
        sim.setOverhead(shift.to);
      }
      if (shift.left <= 0) {
        sim.state.viewSwitch = null;
      }
    });
  });
})();
