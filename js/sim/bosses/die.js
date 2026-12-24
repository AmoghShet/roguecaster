(function () {
  "use strict";
  const RC = globalThis.RC;
  const { DIE_RULES: RULES } = RC.data.bosses;
  const { clamp, normalizeAngle } = RC.core.math;

  // The Die (wave 20). boss.own:
  //   mode     "mark" (cells lit where blocks will come up), "aim" (blocks up, turning its mould
  //            to the frame), "warn" (the thin line), "pour", "open" (the mould still open, the
  //            strip burning), "sink" (blocks going down), "roll" (moving to where it pours next)
  //   clock    seconds in that mode; `cycle` how many it has begun
  //   body     its one body; `angle` the way its mould faces
  //   marks    the cells marked this cycle: [{ x, y }]
  //   line     where it pours: { x, y, angle, length }; `front` how far the metal has run
  //   strips   what still burns: [{ x, y, angle, length, until }]
  //   burnWait seconds until metal burns the frame again
  //   goal     where it is rolling to, or null

  function setMode(own, mode) {
    own.mode = mode;
    own.clock = 0;
  }

  function nearLine(x, y, line, length) {
    const dx = Math.cos(line.angle);
    const dy = Math.sin(line.angle);
    const along = clamp((x - line.x) * dx + (y - line.y) * dy, 0, length);
    return Math.hypot(x - line.x - dx * along, y - line.y - dy * along);
  }

  // The cells a cycle marks: the frame's own every other cycle, two on the way between the two
  // of them (the cover it gives), and the rest scattered round the frame.
  function chooseMarks(sim, boss) {
    const state = sim.state;
    const { player } = state;
    const { body, cycle } = boss.own;
    const wanted = [];
    if (cycle % 2 === 1) {
      wanted.push([player.x, player.y]);
    }
    for (const share of [0.45, 0.65]) {
      wanted.push([body.x + (player.x - body.x) * share, body.y + (player.y - body.y) * share]);
    }
    for (let i = 0; i < 24 && wanted.length < 24; i += 1) {
      wanted.push([player.x + sim.v3.rng.range(-5, 5), player.y + sim.v3.rng.range(-4, 4)]);
    }
    const marks = [];
    for (const [x, y] of wanted) {
      const cell = { x: Math.floor(x), y: Math.floor(y) };
      const open = sim.isFloorCell(cell.x, cell.y) && sim.inGround(boss.ground, cell.x + 0.5, cell.y + 0.5);
      const clear = Math.hypot(cell.x + 0.5 - body.x, cell.y + 0.5 - body.y) >= 1.8;
      if (open && clear && !marks.some((mark) => mark.x === cell.x && mark.y === cell.y) && marks.length < RULES.blocks) {
        marks.push(cell);
      }
    }
    return marks;
  }

  RC.sim.bosses.die = {
    begin(sim, boss) {
      const at = sim.groundPoint(boss.ground, 0, 0);
      const body = sim.createBossBody("die", at.x, at.y);
      sim.state.enemies.push(body);
      boss.own = { mode: "roll", clock: 0, cycle: 0, body, angle: sim.groundStage(boss.ground).facing, marks: [], line: null, front: 0, strips: [], burnWait: 0, goal: null, rested: true };
    },

    // Whether its mould is open to be hurt.
    open(boss) {
      return boss.own.mode === "pour" || boss.own.mode === "open";
    },

    update(sim, boss, dt, fighting) {
      const state = sim.state;
      const { player, time } = state;
      const own = boss.own;
      const { body } = own;
      if (!fighting) {
        return;
      }
      own.clock += dt;
      own.burnWait -= dt;
      const toward = Math.atan2(player.y - body.y, player.x - body.x);
      // Metal burns what stands in it: the run being poured, and every strip still hot.
      own.strips = own.strips.filter((strip) => time < strip.until);
      const burning = own.strips.some((strip) => nearLine(player.x, player.y, strip, strip.length) <= RULES.pour.width) ||
        (own.mode === "pour" && nearLine(player.x, player.y, own.line, own.front) <= RULES.pour.width);
      if (burning && own.burnWait <= 0) {
        own.burnWait = 0.5;
        sim.damagePlayer(RULES.burn, null);
      }
      if (own.mode === "roll") {
        if (!own.goal) {
          const stage = sim.groundStage(boss.ground);
          const across = sim.v3.rng.range(-RULES.roll.most, RULES.roll.most);
          own.goal = { x: body.x + stage.side.dx * across, y: body.y + stage.side.dy * across };
        }
        const gx = own.goal.x - body.x;
        const gy = own.goal.y - body.y;
        const left = Math.hypot(gx, gy);
        const step = RULES.roll.speed * dt;
        const moved = left > step && sim.canOccupyPoint(body.x + (gx / left) * step, body.y + (gy / left) * step, RULES.size + 0.1);
        if (moved) {
          body.x += (gx / left) * step;
          body.y += (gy / left) * step;
        }
        if (!moved || own.clock >= 2.5) {
          own.goal = null;
          own.cycle += 1;
          own.marks = chooseMarks(sim, boss);
          setMode(own, "mark");
          sim.emit("dieMark", { cells: own.marks });
        }
      } else if (own.mode === "mark") {
        if (own.clock >= RULES.mark) {
          for (const mark of own.marks) {
            if (sim.isFloorCell(mark.x, mark.y)) {
              sim.raiseBlock(mark.x, mark.y, RULES.sink, RULES.crush);
            }
          }
          own.marks = [];
          setMode(own, "aim");
          sim.emit("dieRise", {});
        }
      } else if (own.mode === "aim") {
        own.angle += clamp(normalizeAngle(toward - own.angle), -RULES.turn * dt, RULES.turn * dt);
        if (own.clock >= RULES.aim) {
          const from = { x: body.x + Math.cos(own.angle) * 0.7, y: body.y + Math.sin(own.angle) * 0.7 };
          const ray = RC.core.grid.castRay(state.map, from.x, from.y, own.angle, RULES.pour.most, {});
          own.line = { ...from, angle: own.angle, length: ray.distance };
          own.front = 0;
          setMode(own, "warn");
          sim.emit("dieWarn", { ...own.line });
        }
      } else if (own.mode === "warn") {
        if (own.clock >= RULES.warn) {
          setMode(own, "pour");
          sim.emit("diePour", { ...own.line });
        }
      } else if (own.mode === "pour") {
        own.front = Math.min(own.line.length, RULES.pour.speed * own.clock);
        if (own.clock >= RULES.pour.long) {
          own.strips.push({ ...own.line, until: time + RULES.strip });
          setMode(own, "open");
        }
      } else if (own.mode === "open") {
        if (own.clock >= RULES.open) {
          sim.sinkBlocks();
          setMode(own, "sink");
          sim.emit("dieSink", {});
        }
      } else if (own.clock >= RULES.sink + RULES.rest) {
        setMode(own, "roll");
      }
    },

    // It is hurt only at its open mould: from in front, while it pours and just after.
    takes(sim, boss, body, amount) {
      const { player } = sim.state;
      const own = boss.own;
      const bearing = Math.atan2(player.y - body.y, player.x - body.x);
      return RC.sim.bosses.die.open(boss) && Math.abs(normalizeAngle(bearing - own.angle)) <= RULES.front ? amount : 0;
    },
  };
})();
