(function () {
  "use strict";
  const RC = globalThis.RC;
  const { MILL_RULES: RULES } = RC.data.bosses;

  // The Mill (hidden). Everything is along its gallery: `f` cells from where it starts.
  // boss.own:
  //   f       how far it has come; its rolls are `face` ahead of that
  //   lamps   how many of its three are still lit; `dealt` the damage taken toward the next
  //   back    cells it has still to go back, thrown by a lamp going out
  //   stun    seconds it still stands after being thrown back
  //   body    its one body, at its face
  //   grindWait  seconds until its rolls bite again
  RC.sim.bosses.mill = {
    begin(sim, boss) {
      const at = sim.groundPoint(boss.ground, RULES.face, 0);
      const body = sim.createBossBody("mill", at.x, at.y);
      sim.state.enemies.push(body);
      boss.own = { f: 0, lamps: 3, dealt: 0, back: 0, stun: 0, body, grindWait: 0 };
    },

    update(sim, boss, dt, fighting) {
      const { player } = sim.state;
      const own = boss.own;
      const stage = sim.groundStage(boss.ground);
      if (fighting) {
        if (own.back > 0) {
          const step = Math.min(own.back, own.f, RULES.hurl * dt);
          own.f -= step;
          own.back = own.f > 0 ? own.back - step : 0;
        } else if (own.stun > 0) {
          own.stun -= dt;
        } else {
          const step = RULES.speeds[3 - own.lamps] * dt;
          const ahead = sim.groundPoint(boss.ground, own.f + RULES.face + step + 0.5, 0);
          // It stops against the far wall.
          if (sim.canOccupyPoint(ahead.x, ahead.y, 0.2)) {
            own.f += step;
          }
        }
      }
      const at = sim.groundPoint(boss.ground, own.f + RULES.face, 0);
      own.body.x = at.x;
      own.body.y = at.y;
      if (!fighting) {
        return;
      }
      // The frame cannot be where the Mill is: it is pushed on ahead of the rolls, and ground.
      own.grindWait -= dt;
      const along = (player.x - stage.x) * stage.way.dx + (player.y - stage.y) * stage.way.dy;
      if (along < own.f + RULES.hold) {
        const across = (player.x - stage.x) * stage.side.dx + (player.y - stage.y) * stage.side.dy;
        const to = sim.groundPoint(boss.ground, own.f + RULES.hold, across);
        if (sim.canOccupyPoint(to.x, to.y, 0.2)) {
          player.x = to.x;
          player.y = to.y;
        }
        if (own.grindWait <= 0) {
          own.grindWait = RULES.grindEvery;
          sim.damagePlayer(RULES.grind, own.body, "millGrind");
        }
      }
    },

    takes(sim, boss, body, amount) {
      const own = boss.own;
      own.dealt += amount;
      while (own.dealt >= RULES.lamp && own.lamps > 0) {
        own.dealt -= RULES.lamp;
        own.lamps -= 1;
        if (own.lamps > 0) {
          own.back += RULES.thrown;
          own.stun = RULES.stun;
        }
        sim.emit("millLamp", { lamps: own.lamps, x: body.x, y: body.y });
      }
      return amount;
    },
  };
})();
