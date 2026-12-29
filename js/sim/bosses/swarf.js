(function () {
  "use strict";
  const RC = globalThis.RC;
  const { SWARF_RULES: RULES } = RC.data.bosses;
  const { clamp, normalizeAngle } = RC.core.math;

  // The Swarf (hidden). boss.own:
  //   mode     "chase", "draw" (drawn tight, its line on the floor), "lunge", "spent"
  //   clock    seconds in that mode; `next` seconds of chasing left before it draws
  //   body     its one body, as wide as what is left of it
  //   heading  the way it is going: it can only turn so fast
  //   line     the run it has marked: { x, y, angle, length }, and `run` how far along it is
  //   grazeWait  seconds until a frame inside it is ground again

  // How wide it is: its size is its health.
  function reach(boss) {
    return RULES.least + (RULES.most - RULES.least) * Math.sqrt(clamp(boss.health / boss.maxHealth, 0, 1));
  }

  function setMode(own, mode) {
    own.mode = mode;
    own.clock = 0;
  }

  RC.sim.bosses.swarf = {
    reach,

    begin(sim, boss) {
      const at = sim.groundPoint(boss.ground, 0.4, 0.3);
      const body = sim.createBossBody("swarf", at.x, at.y);
      sim.state.enemies.push(body);
      boss.own = { mode: "chase", clock: 0, next: RULES.every[0], body, heading: sim.groundStage(boss.ground).facing, line: null, run: 0, grazeWait: 0 };
    },

    update(sim, boss, dt, fighting) {
      const state = sim.state;
      const { player } = state;
      const own = boss.own;
      const { body } = own;
      const wide = reach(boss);
      body.size = wide;
      if (!fighting) {
        return;
      }
      own.clock += dt;
      own.grazeWait -= dt;
      const dx = player.x - body.x;
      const dy = player.y - body.y;
      const away = Math.hypot(dx, dy);
      const toward = Math.atan2(dy, dx);
      if (away <= wide * 0.8 && own.grazeWait <= 0) {
        own.grazeWait = 0.5;
        sim.damagePlayer(RULES.graze, body, "swarfGraze");
      }
      if (own.mode === "chase" || own.mode === "spent") {
        const pace = own.mode === "spent" ? 0.35 : 1;
        own.heading += clamp(normalizeAngle(toward - own.heading), -RULES.turn * dt, RULES.turn * dt);
        const mx = Math.cos(own.heading) * RULES.speed * pace * dt;
        const my = Math.sin(own.heading) * RULES.speed * pace * dt;
        if (sim.canOccupyPoint(body.x + mx, body.y + my, RULES.least)) {
          body.x += mx;
          body.y += my;
        } else {
          // Against a wall it comes round at once.
          own.heading = toward;
        }
        if (own.mode === "spent") {
          if (own.clock >= RULES.spent) {
            setMode(own, "chase");
            own.next = sim.v3.rng.range(RULES.every[0], RULES.every[1]);
          }
          return;
        }
        own.next -= dt;
        const length = own.next <= 0 && away >= 1.5 ? sim.clearRun(body.x, body.y, toward, RULES.least, RULES.lunge.most) : 0;
        // With no room to go at the frame from here, it keeps after it and tries again.
        if (length >= 0.5) {
          own.line = { x: body.x, y: body.y, angle: toward, length };
          own.run = 0;
          setMode(own, "draw");
          sim.emit("swarfDraw", { x: body.x, y: body.y, angle: toward, length: own.line.length });
        }
      } else if (own.mode === "draw") {
        own.heading = own.line.angle;
        if (own.clock >= RULES.warn) {
          setMode(own, "lunge");
          own.struck = false;
          sim.emit("swarfLunge", { x: body.x, y: body.y });
        }
      } else {
        own.run = Math.min(own.line.length, own.run + RULES.lunge.speed * dt);
        body.x = own.line.x + Math.cos(own.line.angle) * own.run;
        body.y = own.line.y + Math.sin(own.line.angle) * own.run;
        if (!own.struck && Math.hypot(player.x - body.x, player.y - body.y) <= wide + 0.15) {
          own.struck = true;
          sim.damagePlayer(RULES.lunge.strike, body, "swarfLunge");
        }
        if (own.run >= own.line.length) {
          own.line = null;
          setMode(own, "spent");
        }
      }
    },
  };
})();
