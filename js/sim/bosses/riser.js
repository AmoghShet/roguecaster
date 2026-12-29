(function () {
  "use strict";
  const RC = globalThis.RC;
  const { RISER_RULES } = RC.data.bosses;

  // The Riser. It lives under the floor. boss.own:
  //   mode    "under" (travelling), "crack" (the floor is breaking where it will come up),
  //           "up" (out, and the only time it can be hurt), "sink" (going back under)
  //   clock   seconds in that mode
  //   x, y    where it is: under the floor, or the middle of the cell it came up through
  //   wait    seconds still to rest before it hunts again
  //   trail   where the frame has been: [{ time, x, y }], no older than it needs
  //   body    its body while it is out of the floor, or null
  //   bend    seconds it has been bending to snap, or null; `biteWait` seconds until it may again
  function quick(boss) {
    return boss.health / boss.maxHealth < RISER_RULES.quickBelow ? RISER_RULES.quick : 1;
  }

  RC.sim.bosses.riser = {
    begin(sim, boss) {
      const at = sim.groundPoint(boss.ground, 0, 0);
      boss.own = { mode: "under", clock: 0, x: at.x, y: at.y, wait: RISER_RULES.rest, trail: [], body: null, bend: null, biteWait: 0 };
    },

    update(sim, boss, dt, fighting) {
      const state = sim.state;
      const { player } = state;
      const own = boss.own;
      own.trail.push({ time: state.time, x: player.x, y: player.y });
      while (own.trail[0].time < state.time - RISER_RULES.lag - 0.5) {
        own.trail.shift();
      }
      if (!fighting) {
        return;
      }
      own.clock += dt;
      if (own.mode === "under") {
        own.wait -= dt;
        if (own.wait > 0) {
          return;
        }
        const then = own.trail.find((point) => point.time >= state.time - RISER_RULES.lag);
        const away = Math.hypot(then.x - own.x, then.y - own.y);
        const step = RISER_RULES.speed * dt;
        if (away > step) {
          own.x += ((then.x - own.x) / away) * step;
          own.y += ((then.y - own.y) / away) * step;
          return;
        }
        own.x = Math.floor(then.x) + 0.5;
        own.y = Math.floor(then.y) + 0.5;
        own.mode = "crack";
        own.clock = 0;
        sim.emit("riserCrack", { x: own.x, y: own.y });
      } else if (own.mode === "crack") {
        if (own.clock < RISER_RULES.crack * quick(boss)) {
          return;
        }
        own.mode = "up";
        own.clock = 0;
        own.bend = null;
        own.biteWait = RISER_RULES.biteRest;
        own.body = sim.createBossBody("riser", own.x, own.y);
        state.enemies.push(own.body);
        sim.emit("riserBreach", { x: own.x, y: own.y });
        if (Math.hypot(player.x - own.x, player.y - own.y) <= RISER_RULES.reach) {
          sim.damagePlayer(RISER_RULES.strike, own.body, "riserStrike");
        }
      } else if (own.mode === "up") {
        const near = Math.hypot(player.x - own.x, player.y - own.y) <= RISER_RULES.biteReach;
        own.biteWait -= dt;
        if (own.bend === null && near && own.biteWait <= 0 && own.clock < RISER_RULES.up - RISER_RULES.biteWarn) {
          own.bend = 0;
          sim.emit("riserBend", { x: own.x, y: own.y });
        } else if (own.bend !== null) {
          own.bend += dt;
          if (own.bend >= RISER_RULES.biteWarn) {
            own.bend = null;
            own.biteWait = RISER_RULES.biteRest;
            sim.emit("riserBite", { x: own.x, y: own.y, hit: near });
            if (near) {
              sim.damagePlayer(RISER_RULES.bite, own.body, "riserBite");
            }
          }
        }
        if (own.clock >= RISER_RULES.up && own.bend === null) {
          own.mode = "sink";
          own.clock = 0;
          sim.emit("riserSink", { x: own.x, y: own.y });
        }
      } else if (own.clock >= RISER_RULES.sink) {
        sim.retireBossBody(own.body);
        own.body = null;
        own.mode = "under";
        own.clock = 0;
        own.wait = RISER_RULES.rest * quick(boss);
      }
    },

    // It can be hurt only while it is out of the floor.
    open(boss) {
      return boss.own.mode === "up";
    },

    takes(sim, boss, body, amount) {
      return boss.own.mode === "up" ? amount : 0;
    },
  };
})();
