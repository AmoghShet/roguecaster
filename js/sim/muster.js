(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { MUSTER_RULES } = RC.data.v3;

  // The muster (V3, MUSTER_RULES). state.muster:
  //   timer    seconds until the wave is cast in; 0 when no wave is being held back
  //   seconds  what the timer began at
  //   stage    what the ground did as the wave began, kept for the wave's status line
  // Events: "musterBegan" { seconds }, "musterEnded" { called } (called: by the player).
  function createMusterState() {
    return { timer: 0, seconds: 0, stage: null };
  }

  proto.isMustering = function () {
    return this.state.muster.timer > 0;
  };

  // Called as a wave begins, once the ground has grown. Returns whether the wave is held back.
  // With the Relay's cast-in at 0 (tests of other things) a wave arrives at once: no muster.
  proto.beginMuster = function (expandedStage) {
    const state = this.state;
    if (this.v3.classic || this.v3.castIn <= 0 || state.wave < MUSTER_RULES.firstWave) {
      return false;
    }
    state.muster = { timer: MUSTER_RULES.seconds, seconds: MUSTER_RULES.seconds, stage: expandedStage };
    this.rebuildFlowField();
    this.emit("musterBegan", { seconds: MUSTER_RULES.seconds });
    return true;
  };

  function endMuster(sim, called) {
    const { stage } = sim.state.muster;
    sim.state.muster = createMusterState();
    sim.emit("musterEnded", { called });
    sim.castWave(stage);
  }

  // The player calls the wave in now. Returns whether there was one to call.
  proto.callWave = function () {
    const state = this.state;
    if (!this.isMustering() || !state.running || state.paused || state.boss) {
      return false;
    }
    endMuster(this, true);
    return true;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.muster = createMusterState();
    for (const over of ["runReset", "runEnded"]) {
      sim.on(over, () => {
        sim.state.muster = createMusterState();
      });
    }
    sim.on("tick", ({ dt }) => {
      const { muster } = sim.state;
      // The clock stands while a hidden boss is fought (sim/bosses.js).
      if (muster.timer <= 0 || sim.state.boss) {
        return;
      }
      muster.timer -= dt;
      if (muster.timer <= 0) {
        endMuster(sim, false);
      }
    });
  });
})();
