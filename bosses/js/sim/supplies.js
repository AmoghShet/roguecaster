(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { pickupTypeForRoll } = RC.data.powerups;

  // Supplies (V3): field tools are carried into a wave, not rolled for at each kill as v1 rolls
  // (sim/combat.js, which still does with sim.v3.classic on). As a wave starts, as many of its
  // hostiles are given a tool to carry as the old chance would have dropped on average: the
  // number that may carry one (landsWithSupplies) times the frame's drop chance, rounded up or
  // down at random so that the average is exact. Marked hostiles are chosen first.
  //   hostile.carries   the field tool it carries (a key of POWERUP_DEFS), or not set
  // A carrier drops its tool where it dies, wherever that is. Nothing that joins a wave after it
  // has started carries one. The Hunter's is its own, on top of these (sim/twists.js).
  // Event: "suppliesCarried" { carriers } as a wave starts, with those chosen here.
  proto.loadSupplies = function () {
    const state = this.state;
    const rng = this.v3.supplyRng;
    const open = [...state.enemies, ...state.arriving.hostiles].filter((hostile) => !hostile.carries && this.landsWithSupplies(hostile));
    const wanted = open.length * state.player.pickupDropChance;
    const count = Math.min(open.length, Math.floor(wanted) + (rng.next() < wanted - Math.floor(wanted) ? 1 : 0));
    const carriers = [...rng.shuffle(open.filter((hostile) => hostile.isElite)), ...rng.shuffle(open.filter((hostile) => !hostile.isElite))].slice(0, count);
    for (const hostile of carriers) {
      hostile.carries = pickupTypeForRoll(rng.next());
    }
    this.emit("suppliesCarried", { carriers });
  };

  RC.sim.wiring.push((sim) => {
    // This file loads after whatever else changes a wave as it starts (the Hunter is made by
    // then) and before the wave is taken aside to be cast in.
    sim.on("waveStarted", () => {
      if (!sim.v3.classic) {
        sim.loadSupplies();
      }
    });
    sim.on("enemyKilled", ({ enemy }) => {
      if (enemy.carries) {
        sim.spawnPickup(enemy.x, enemy.y, enemy.carries);
      }
    });
  });
})();
