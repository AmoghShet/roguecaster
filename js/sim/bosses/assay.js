(function () {
  "use strict";
  const RC = globalThis.RC;
  const { ASSAY_RULES: RULES } = RC.data.bosses;

  // Seconds a cast takes to come up out of the floor, during which it neither hurts nor is hurt.
  const RISE = 1.0;

  // The Assay (wave 15). boss.own:
  //   began    when the fight began, by the sim's clock
  //   record   where the frame has been: [{ time, x, y, angle }], `keep` seconds of it
  //   shots    every shot the frame has made in that time: [{ time, x, y, angle }]
  //   casts    one for each delay: { delay, mode, clock, body, health, x, y, angle, walked, aims, next }
  //     mode   "wait" (not yet called for), "rise" (coming up), "up", "down" (fallen, to be cast again)
  //     aims   the shots it is about to make: [{ x, y, angle, length, fireAt, fired }]
  //     next   the index in `shots` of the first it has not yet taken up
  //   touchWait  seconds until a cast walking into the frame may strike again

  // Where the frame was at a moment, as nearly as the record has it.
  function was(own, time) {
    const { record } = own;
    for (let i = 0; i < record.length; i += 1) {
      if (record[i].time >= time) {
        return record[i];
      }
    }
    return record[record.length - 1];
  }

  function nearLine(x, y, aim) {
    const dx = Math.cos(aim.angle);
    const dy = Math.sin(aim.angle);
    const along = Math.max(0, Math.min(aim.length, (x - aim.x) * dx + (y - aim.y) * dy));
    return Math.hypot(x - aim.x - dx * along, y - aim.y - dy * along);
  }

  function fall(sim, cast) {
    sim.state.enemies = sim.state.enemies.filter((enemy) => enemy !== cast.body);
    sim.emit("assayFell", { x: cast.x, y: cast.y });
    cast.body = null;
    cast.mode = "down";
    cast.clock = 0;
    cast.aims = [];
  }

  RC.sim.bosses.assay = {
    begin(sim, boss) {
      const { player, time } = sim.state;
      boss.own = {
        began: time + RC.data.bosses.BOSS_RULES.settle,
        record: [{ time, x: player.x, y: player.y, angle: player.angle }],
        shots: [],
        casts: RULES.delays.map((delay) => ({ delay, mode: "wait", clock: 0, body: null, health: RULES.castHealth, x: player.x, y: player.y, angle: player.angle, walked: 0, aims: [], next: 0 })),
        touchWait: 0,
      };
    },

    update(sim, boss, dt, fighting) {
      const state = sim.state;
      const { player, time } = state;
      const own = boss.own;
      own.record.push({ time, x: player.x, y: player.y, angle: player.angle });
      while (own.record[0].time < time - RULES.keep) {
        own.record.shift();
      }
      if (!fighting) {
        return;
      }
      own.touchWait -= dt;
      own.casts.forEach((cast, i) => {
        cast.clock += dt;
        const then = was(own, time - cast.delay);
        if (cast.mode === "up") {
          cast.walked += Math.hypot(then.x - cast.x, then.y - cast.y);
        }
        cast.x = then.x;
        cast.y = then.y;
        cast.angle = then.angle;
        if (cast.mode === "wait") {
          // It is called for once its delay has run and the Assay is worn down to its share.
          if (time - cast.delay >= own.began - RISE && boss.health / boss.maxHealth <= RULES.joins[i]) {
            cast.mode = "rise";
            cast.clock = 0;
            cast.next = own.shots.length;
            sim.emit("assayRise", { x: cast.x, y: cast.y });
          }
          return;
        }
        if (cast.mode === "down") {
          if (cast.clock >= RULES.recast) {
            cast.mode = "rise";
            cast.clock = 0;
            cast.next = own.shots.findIndex((shot) => shot.time > time - cast.delay);
            cast.next = cast.next < 0 ? own.shots.length : cast.next;
            sim.emit("assayRise", { x: cast.x, y: cast.y });
          }
          return;
        }
        if (cast.mode === "rise") {
          if (cast.clock >= RISE) {
            cast.mode = "up";
            cast.clock = 0;
            cast.health = RULES.castHealth;
            cast.body = sim.createBossBody("assay", cast.x, cast.y);
            state.enemies.push(cast.body);
          }
          return;
        }
        cast.body.x = cast.x;
        cast.body.y = cast.y;
        // Each shot the frame made is taken up `aim` seconds before the cast comes to where it was made.
        while (cast.next < own.shots.length && own.shots[cast.next].time + cast.delay - RULES.aim <= time) {
          const shot = own.shots[cast.next];
          cast.next += 1;
          const ray = RC.core.grid.castRay(state.map, shot.x, shot.y, shot.angle, RULES.reach, {});
          cast.aims.push({ x: shot.x, y: shot.y, angle: shot.angle, length: ray.distance, fireAt: shot.time + cast.delay, fired: false });
        }
        for (const aim of cast.aims) {
          if (!aim.fired && time >= aim.fireAt) {
            aim.fired = true;
            const hit = nearLine(player.x, player.y, aim) <= RULES.width;
            sim.emit("assayShot", { x: aim.x, y: aim.y, angle: aim.angle, length: aim.length, hit });
            if (hit) {
              sim.damagePlayer(RULES.shot, cast.body);
            }
          }
        }
        cast.aims = cast.aims.filter((aim) => time < aim.fireAt + 0.12);
        if (own.touchWait <= 0 && Math.hypot(player.x - cast.x, player.y - cast.y) <= RULES.touchWithin) {
          own.touchWait = RULES.touchRest;
          sim.damagePlayer(RULES.touch, cast.body);
        }
      });
      const oldest = time - RULES.delays[RULES.delays.length - 1] - 1;
      const dropped = own.shots.findIndex((shot) => shot.time >= oldest);
      const drop = dropped < 0 ? own.shots.length : dropped;
      if (drop > 0) {
        own.shots.splice(0, drop);
        for (const cast of own.casts) {
          cast.next = Math.max(0, cast.next - drop);
        }
      }
    },

    takes(sim, boss, body, amount) {
      const cast = boss.own.casts.find((each) => each.body === body);
      cast.health -= amount;
      if (cast.health <= 0) {
        fall(sim, cast);
      }
      return amount;
    },
  };

  RC.sim.wiring.push((sim) => {
    sim.on("shotFired", () => {
      const { boss, player, time } = sim.state;
      if (boss && boss.id === "assay" && boss.phase === "fight") {
        boss.own.shots.push({ time, x: player.x, y: player.y, angle: player.angle });
      }
    });
  });
})();
