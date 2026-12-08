(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { SEALS, SEAL_RULES } = RC.data.v3;

  // Seals (V3): the level set in the Foundry is saved, and a run is sealed at whatever was set
  // when it began. state.seal:
  //   level   0 for none, or 1..SEALS.length
  //   owed    the fraction of a mark the seal's bonus has not yet paid out
  function createSealState(level) {
    return { level, owed: 0 };
  }

  // How many seals have been broken open, which is the highest that can be set.
  proto.getSealsOpen = function () {
    let open = 0;
    while (open < SEALS.length && this.hasRecord(`seal:${open + 1}`)) {
      open += 1;
    }
    return open;
  };

  // Sets the seal later descents run under. Returns whether it was set.
  proto.setSeal = function (level) {
    if (!Number.isInteger(level) || level < 0 || level > SEALS.length) {
      throw new Error(`There is no seal level ${level}.`);
    }
    if (this.state.running || level > this.getSealsOpen() || level === this.v3.save.seal) {
      return false;
    }
    this.v3.save.seal = level;
    this.saveV3();
    return true;
  };

  // Called from recomputePlayerStats.
  proto.applySealStats = function (stats) {
    const seal = SEALS[this.state.seal.level - 1];
    if (seal) {
      stats.threatBudgetMultiplier *= 1 + seal.threat;
    }
  };

  RC.sim.wiring.push((sim) => {
    sim.state.seal = createSealState(0);
    sim.on("runReset", () => {
      sim.state.seal = createSealState(sim.v3.save.seal);
    });
    sim.on("waveStarted", () => {
      const { seal, wave } = sim.state;
      if (wave >= SEAL_RULES.openWave && seal.level < SEALS.length) {
        sim.record(`seal:${seal.level + 1}`);
      }
    });
    sim.on("enemyKilled", ({ enemy }) => {
      const state = sim.state;
      const seal = SEALS[state.seal.level - 1];
      if (!seal) {
        return;
      }
      // A hostile is worth a few marks, so the bonus is paid in whole marks as it adds up.
      state.seal.owed += enemy.points * seal.marks;
      const whole = Math.floor(state.seal.owed);
      if (whole > 0) {
        state.seal.owed -= whole;
        state.bankedPoints += whole;
        sim.saveMetaProgress();
      }
    });
  });
})();
