(function () {
  "use strict";
  const RC = globalThis.RC;
  const { BLACKHEAT_RULES: RULES } = RC.data.bosses;
  const { clamp, normalizeAngle } = RC.core.math;

  // The Black Heat. boss.own:
  //   mode    "stalk" (round the frame, cold), "cold" (coming round to its back), "heat" (standing,
  //           heating, its line on the floor), "lunge" (running the line), "recover", "rear" (about
  //           to swipe), "swiped"
  //   clock   seconds in that mode; `until` when a stalk ends
  //   body    the body at its middle, which is where it is; `ends` the two at its head and
  //           tail; `angle` the way it faces; `heat` 0 to 1, how hot it shows
  //   line    the run it has marked: { x, y, angle, length }, and `run` how far along it is
  //   turn    which way round it stalks (1 or -1); `round` whether the next lunge is from behind
  //   swipeWait  seconds until it may swipe again
  // boss.dark: the lamps are out (render/scene.js).

  // Moves the body a step, sliding along what it cannot go through. Returns whether it moved at all.
  function step(sim, body, dx, dy) {
    for (const [mx, my] of [[dx, dy], [dx, 0], [0, dy]]) {
      if ((mx || my) && sim.canOccupyPoint(body.x + mx, body.y + my, RULES.clear)) {
        body.x += mx;
        body.y += my;
        return true;
      }
    }
    return false;
  }

  function face(own, angle, dt, rate = 6) {
    own.angle += clamp(normalizeAngle(angle - own.angle), -rate * dt, rate * dt);
  }

  function setMode(own, mode) {
    own.mode = mode;
    own.clock = 0;
  }

  // Its head and tail lie along the way it faces, and stop short of a wall it is nose to.
  function layEnds(sim, own) {
    own.ends.forEach((end, i) => {
      const along = RULES.ends[i];
      const way = own.angle + (along < 0 ? Math.PI : 0);
      const reach = sim.clearRun(own.body.x, own.body.y, way, 0.15, Math.abs(along));
      end.x = own.body.x + Math.cos(way) * reach;
      end.y = own.body.y + Math.sin(way) * reach;
    });
  }

  RC.sim.bosses.blackheat = {
    begin(sim, boss) {
      const at = sim.groundPoint(boss.ground, 6, 0);
      const body = sim.createBossBody("blackheat", at.x, at.y);
      const ends = RULES.ends.map(() => {
        const end = sim.createBossBody("blackheat", at.x, at.y);
        end.size = RULES.endSize;
        return end;
      });
      sim.state.enemies.push(body, ...ends);
      boss.dark = true;
      boss.own = { mode: "stalk", clock: 0, until: 1.2, body, ends, angle: sim.groundStage(boss.ground).facing + Math.PI, heat: 0, line: null, run: 0, turn: 1, round: false, swipeWait: 0 };
      layEnds(sim, boss.own);
    },

    update(sim, boss, dt, fighting) {
      if (fighting) {
        act(sim, boss, dt);
      }
      layEnds(sim, boss.own);
    },
  };

  // What it does in a tick of its fight.
  function act(sim, boss, dt) {
    const state = sim.state;
    const { player } = state;
    const own = boss.own;
    const { body } = own;
    own.clock += dt;
    own.swipeWait -= dt;
    const dx = player.x - body.x;
    const dy = player.y - body.y;
    const away = Math.hypot(dx, dy);
    const toward = Math.atan2(dy, dx);
    // Too close to something that is not running at it: it rears, and swipes.
    if ((own.mode === "stalk" || own.mode === "recover") && away <= RULES.swipe.within && own.swipeWait <= 0) {
      setMode(own, "rear");
      sim.emit("blackheatRear", { x: body.x, y: body.y });
    }
    if (own.mode === "stalk") {
      own.heat = Math.max(0, own.heat - dt * 1.5);
      // Round the frame at its distance: along the circle, and in or out toward it.
      const off = away - RULES.stalk.radius;
      const along = toward + own.turn * (Math.PI / 2);
      const mx = Math.cos(along) + Math.cos(toward) * clamp(off, -1, 1);
      const my = Math.sin(along) + Math.sin(toward) * clamp(off, -1, 1);
      const size = Math.hypot(mx, my) || 1;
      if (!step(sim, body, (mx / size) * RULES.stalk.speed * dt, (my / size) * RULES.stalk.speed * dt)) {
        own.turn = -own.turn;
      }
      face(own, Math.atan2(my, mx), dt);
      if (own.clock >= own.until) {
        own.round = !own.round;
        setMode(own, own.round ? "cold" : "heat");
        own.goal = null;
      }
    } else if (own.mode === "cold") {
      own.heat = Math.max(0, own.heat - dt * 3);
      // To a place behind the frame, by the way it is looking now.
      if (!own.goal) {
        const far = sim.v3.rng.range(RULES.cold.away[0], RULES.cold.away[1]);
        own.goal = { x: player.x - Math.cos(player.angle) * far, y: player.y - Math.sin(player.angle) * far };
        sim.emit("blackheatCold", { x: body.x, y: body.y });
      }
      const gx = own.goal.x - body.x;
      const gy = own.goal.y - body.y;
      const left = Math.hypot(gx, gy);
      const moved = left > 0.2 && step(sim, body, (gx / left) * RULES.cold.speed * dt, (gy / left) * RULES.cold.speed * dt);
      face(own, Math.atan2(gy, gx), dt, 9);
      if (!moved || own.clock >= RULES.cold.most) {
        setMode(own, "heat");
      }
    } else if (own.mode === "heat") {
      if (!own.line) {
        const length = sim.clearRun(body.x, body.y, toward, RULES.clear, RULES.lunge.most);
        // No room to run at the frame from here: it goes on stalking.
        if (length < 1) {
          setMode(own, "stalk");
          own.until = sim.v3.rng.range(RULES.stalk.time[0], RULES.stalk.time[1]);
          return;
        }
        own.line = { x: body.x, y: body.y, angle: toward, length };
        own.run = 0;
        sim.emit("blackheatHeat", { x: body.x, y: body.y, angle: toward, length: own.line.length });
      }
      face(own, own.line.angle, dt, 8);
      own.heat = clamp(own.clock / RULES.warn, 0, 1);
      if (own.clock >= RULES.warn) {
        setMode(own, "lunge");
        own.struck = false;
        sim.emit("blackheatLunge", { x: body.x, y: body.y });
      }
    } else if (own.mode === "lunge") {
      own.heat = 1;
      own.run = Math.min(own.line.length, own.run + RULES.lunge.speed * dt);
      body.x = own.line.x + Math.cos(own.line.angle) * own.run;
      body.y = own.line.y + Math.sin(own.line.angle) * own.run;
      if (!own.struck && Math.hypot(player.x - body.x, player.y - body.y) <= RULES.lunge.reach) {
        own.struck = true;
        sim.damagePlayer(RULES.lunge.strike, body, "blackheatLunge");
      }
      if (own.run >= own.line.length) {
        own.line = null;
        setMode(own, "recover");
      }
    } else if (own.mode === "recover") {
      own.heat = Math.max(0, 1 - own.clock / RULES.recover);
      if (own.clock >= RULES.recover) {
        setMode(own, "stalk");
        own.until = sim.v3.rng.range(RULES.stalk.time[0], RULES.stalk.time[1]);
      }
    } else if (own.mode === "rear") {
      face(own, toward, dt, 8);
      own.heat = Math.max(own.heat, 0.6 * clamp(own.clock / RULES.swipe.warn, 0, 1));
      if (own.clock >= RULES.swipe.warn) {
        const hit = away <= RULES.swipe.reach;
        sim.emit("blackheatSwipe", { x: body.x, y: body.y, hit });
        if (hit) {
          sim.damagePlayer(RULES.swipe.strike, body, "blackheatSwipe");
        }
        own.swipeWait = RULES.swipe.rest;
        setMode(own, "swiped");
      }
    } else if (own.clock >= 0.4) {
      setMode(own, "stalk");
      own.until = sim.v3.rng.range(RULES.stalk.time[0], RULES.stalk.time[1]);
    }
  }
})();
