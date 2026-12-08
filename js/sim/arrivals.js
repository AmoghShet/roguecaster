(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { RELAY_BREAK, ARRIVAL_COPY } = RC.data.v3;

  // How a wave arrives (V3). v1 puts a wave on the floor the instant the last one is cleared. Here
  // the Relay takes a few seconds to cast it in: the hostiles are placed as v1 places them, then
  // held aside while their places are marked on the floor, and they join the fight together.
  // state.arriving:
  //   hostiles   the wave being cast in (empty when none is)
  //   links      its Relay links, held with it
  //   timer      seconds until it lands
  function createArrivingState() {
    return { hostiles: [], links: [], timer: 0 };
  }

  // Puts the wave being cast in on the floor now.
  proto.landArrivals = function () {
    const state = this.state;
    const { hostiles, links } = state.arriving;
    if (!hostiles.length) {
      return;
    }
    state.arriving = createArrivingState();
    state.enemies.push(...hostiles);
    state.relayLinks.push(...links);
    this.emit("arrivalsLanded", { hostiles });
  };

  // Dazes a hostile: it crawls at `slow` for `seconds`, and a strike it was winding up is lost.
  proto.dazeEnemy = function (hostile, { seconds, slow }) {
    const state = this.state;
    hostile.slowFactor = hostile.slowUntil > state.time ? Math.min(hostile.slowFactor, slow) : slow;
    hostile.slowUntil = Math.max(hostile.slowUntil, state.time + seconds);
    if (hostile.attackState === "windup" || hostile.attackState === "burst_pause") {
      hostile.attackState = "recover";
      hostile.attackTimer = seconds;
    }
    hostile.flash = 0.3;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.arriving = createArrivingState();
    sim.on("runReset", () => {
      sim.state.arriving = createArrivingState();
    });
    // This file loads last, so whatever else reads the new wave as it starts has read it by now.
    sim.on("waveStarted", () => {
      const state = sim.state;
      const seconds = sim.v3.classic ? 0 : sim.v3.castIn;
      if (seconds <= 0 || !state.enemies.length) {
        return;
      }
      state.arriving = { hostiles: state.enemies, links: state.relayLinks, timer: seconds };
      state.enemies = [];
      state.relayLinks = [];
      sim.emit("arrivalsCast", { hostiles: state.arriving.hostiles, seconds });
    });
    sim.on("tick", ({ dt }) => {
      const { arriving } = sim.state;
      if (!arriving.hostiles.length) {
        return;
      }
      arriving.timer -= dt;
      if (arriving.timer <= 0) {
        sim.landArrivals();
      }
    });

    // A Relay's death dazes what it was feeding: they crawl, and a strike being wound up is lost.
    sim.on("enemyKilled", ({ enemy }) => {
      if (enemy.type !== "relay" || sim.v3.classic) {
        return;
      }
      const state = sim.state;
      const dazed = state.relayLinks.filter((link) => link.from === enemy && link.to.health > 0).map((link) => link.to);
      for (const hostile of dazed) {
        sim.dazeEnemy(hostile, RELAY_BREAK);
      }
      if (dazed.length) {
        sim.emit("relayBroken", { relay: enemy, dazed });
        sim.updateStatus(ARRIVAL_COPY.relayBroken(dazed.length));
      }
    });
  });
})();
