(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { RELAY_BREAK, ARRIVAL_COPY, CALL_RULES } = RC.data.v3;

  // How a wave arrives (V3). v1 puts a wave on the floor the instant the last one is cleared. Here
  // the Relay takes a few seconds to cast it in: the hostiles are placed as v1 places them, then
  // held aside while their places are marked on the floor, and they join the fight together.
  // state.arriving:
  //   hostiles   the wave being cast in (empty when none is)
  //   links      its Relay links, held with it
  //   timer      seconds until it lands
  //   seconds    how long the cast is, for whoever draws it running out
  function createArrivingState() {
    return { hostiles: [], links: [], timer: 0, seconds: 0 };
  }

  // Casts one hostile in at a place mid-wave. It joins whatever else is being cast, and the
  // batch lands together, no sooner than `seconds` from now.
  proto.castHostile = function (type, x, y, seconds) {
    const state = this.state;
    const { arriving } = state;
    const hostile = this.createEnemy(type, x, y, state.wave);
    arriving.timer = arriving.hostiles.length ? Math.max(arriving.timer, seconds) : seconds;
    arriving.seconds = Math.max(arriving.seconds, arriving.timer);
    arriving.hostiles.push(hostile);
    this.emit("arrivalsCast", { hostiles: [hostile], seconds });
    return hostile;
  };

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

  // A staggered hostile all but stands still.
  const STAGGER_SPEED = 0.02;

  // Dazes a hostile for `seconds`: it stands still for the first `stagger` of them and crawls at
  // `slow` for the rest, and a strike it was winding up is lost. hostile.dazedUntil and
  // hostile.staggerUntil are when each ends; the crawl is put on as the stagger runs out (below).
  // A steady hostile (a Siegebound elite) is not dazed; the answer is whether this one was.
  proto.dazeEnemy = function (hostile, { seconds, stagger, slow }) {
    const state = this.state;
    if (hostile.steady) {
      return false;
    }
    hostile.dazedUntil = Math.max(hostile.dazedUntil || 0, state.time + seconds);
    hostile.staggerUntil = Math.max(hostile.staggerUntil || 0, state.time + stagger);
    hostile.dazeSlow = slow;
    const now = stagger > 0 ? STAGGER_SPEED : slow;
    hostile.slowFactor = hostile.slowUntil > state.time ? Math.min(hostile.slowFactor, now) : now;
    hostile.slowUntil = Math.max(hostile.slowUntil, state.time + (stagger > 0 ? stagger : seconds));
    if (hostile.attackState === "windup" || hostile.attackState === "burst_pause") {
      hostile.attackState = "recover";
      hostile.attackTimer = seconds;
    }
    hostile.flash = 0.3;
    return true;
  };

  proto.isDazed = function (hostile) {
    return hostile.dazedUntil > this.state.time;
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
      state.arriving = { hostiles: state.enemies, links: state.relayLinks, timer: seconds, seconds };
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

    // The wave's call (CALL_RULES). state.called: the wave whose call has been given.
    sim.state.called = 0;
    let callWait = 0;
    sim.on("runReset", () => {
      sim.state.called = 0;
      callWait = 0;
    });
    sim.on("tick", ({ dt }) => {
      const state = sim.state;
      if (sim.v3.classic || state.called === state.wave || !state.enemies.length) {
        return;
      }
      callWait -= dt;
      if (callWait > 0) {
        return;
      }
      callWait = CALL_RULES.every;
      const { player, twists } = state;
      const caller = state.enemies.find(
        (hostile) =>
          CALL_RULES.sounds[hostile.type] &&
          !hostile.boss &&
          hostile !== twists.hunter &&
          Math.hypot(hostile.x - player.x, hostile.y - player.y) <= CALL_RULES.within &&
          sim.hasClearPath(hostile.x, hostile.y, player.x, player.y),
      );
      if (caller) {
        state.called = state.wave;
        sim.playSfx(CALL_RULES.sounds[caller.type], {}, caller);
        sim.emit("waveCalled", { hostile: caller });
      }
    });

    // A stagger that has run out gives way to the crawl for what is left of the daze.
    sim.on("tick", () => {
      const state = sim.state;
      for (const hostile of state.enemies) {
        if (hostile.staggerUntil && hostile.staggerUntil <= state.time && hostile.dazedUntil > state.time) {
          hostile.staggerUntil = 0;
          hostile.slowFactor = hostile.dazeSlow;
          hostile.slowUntil = Math.max(hostile.slowUntil, hostile.dazedUntil);
        }
      }
    });

    // A Relay's death dazes what it was feeding: they stop, then crawl, and a strike being wound
    // up is lost.
    sim.on("enemyKilled", ({ enemy }) => {
      if (enemy.type !== "relay" || sim.v3.classic) {
        return;
      }
      const state = sim.state;
      const dazed = state.relayLinks
        .filter((link) => link.from === enemy && link.to.health > 0)
        .map((link) => link.to)
        .filter((hostile) => sim.dazeEnemy(hostile, RELAY_BREAK));
      if (dazed.length) {
        sim.playSfx("relayBreak", {}, enemy);
        sim.emit("relayBroken", { relay: enemy, dazed });
        sim.updateStatus(ARRIVAL_COPY.relayBroken(dazed.length));
      }
    });
  });
})();
