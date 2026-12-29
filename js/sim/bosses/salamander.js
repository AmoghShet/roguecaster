(function () {
  "use strict";
  const RC = globalThis.RC;
  const { SALAMANDER_RULES: RULES } = RC.data.bosses;
  const { clamp } = RC.core.math;
  const NEAR = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  // The Salamander. It is in the slag of its lake and nowhere else. boss.own:
  //   mode    "swim" (to the shore it will bite), "rear" (up over the cells it has marked),
  //           "slam" (taking them, one after another), "under" (dived, and away)
  //   clock   seconds in that mode
  //   head    where its lead is; `trail` where its lead has been: [{ x, y, gone }], `gone` being
  //           how far it had swum by then
  //   bodies  the parts of it that can be hit, front to back
  //   path    the cells it has still to swim through
  //   marks   the cells it is about to take; `taken` how many of them have gone
  //   strikes how many times it has struck
  //   depth   0 at its level, 1 dived
  //   gnashWait seconds until touching it hurts again

  const slag = (sim, boss, x, y) => sim.isSlagCell(x, y) && sim.inGround(boss.ground, x + 0.5, y + 0.5);
  const land = (sim, boss, x, y) => sim.isFloorCell(x, y) && !sim.isSlagCell(x, y) && sim.inGround(boss.ground, x + 0.5, y + 0.5);

  function cellsOf(sim, boss) {
    const { block } = boss.ground;
    const { arenaOriginX, arenaOriginY } = sim.state;
    const cells = [];
    for (let y = block.y + 1; y < block.y + block.height - 1; y += 1) {
      for (let x = block.x + 1; x < block.x + block.width - 1; x += 1) {
        cells.push({ x: x - arenaOriginX, y: y - arenaOriginY });
      }
    }
    return cells;
  }

  // How many cells of slag it is from a cell to every other it can swim to, and the way back.
  function swims(sim, boss, from) {
    const { mapWidth } = sim.state;
    const steps = new Map([[from.y * mapWidth + from.x, { x: from.x, y: from.y, far: 0, back: null }]]);
    const queue = [steps.get(from.y * mapWidth + from.x)];
    for (let i = 0; i < queue.length; i += 1) {
      const here = queue[i];
      for (const [dx, dy] of NEAR) {
        const key = (here.y + dy) * mapWidth + here.x + dx;
        if (!steps.has(key) && slag(sim, boss, here.x + dx, here.y + dy)) {
          const next = { x: here.x + dx, y: here.y + dy, far: here.far + 1, back: here };
          steps.set(key, next);
          queue.push(next);
        }
      }
    }
    return queue;
  }

  function pathTo(step) {
    const path = [];
    for (let each = step; each.back; each = each.back) {
      path.unshift({ x: each.x, y: each.y });
    }
    return path;
  }

  // The shore it makes for: ground with slag beside it, near the frame. Every third strike is
  // at a causeway, where there is one left. It swims to the slag beside the cell it picks.
  function seekShore(sim, boss) {
    const own = boss.own;
    const { player } = sim.state;
    const reach = swims(sim, boss, { x: Math.floor(own.head.x), y: Math.floor(own.head.y) });
    const berthOf = (cell) => reach.filter((step) => NEAR.some(([dx, dy]) => step.x === cell.x + dx && step.y === cell.y + dy)).sort((a, b) => a.far - b.far)[0];
    const shore = cellsOf(sim, boss)
      .filter((cell) => land(sim, boss, cell.x, cell.y))
      .map((cell) => ({
        ...cell,
        berth: berthOf(cell),
        far: Math.hypot(cell.x + 0.5 - player.x, cell.y + 0.5 - player.y),
        strait: (slag(sim, boss, cell.x + 1, cell.y) && slag(sim, boss, cell.x - 1, cell.y)) || (slag(sim, boss, cell.x, cell.y + 1) && slag(sim, boss, cell.x, cell.y - 1)),
      }))
      .filter((cell) => cell.berth)
      .sort((a, b) => a.far - b.far);
    own.marks = [];
    own.taken = 0;
    if (!shore.length) {
      // No ground is left: it goes where the frame is.
      const at = reach.find((step) => step.x === Math.floor(player.x) && step.y === Math.floor(player.y)) || sim.v3.rng.pick(reach);
      own.path = pathTo(at);
      return;
    }
    const straits = shore.filter((cell) => cell.strait);
    const first = sim.v3.rng.pick((own.strikes % 3 === 2 && straits.length ? straits : shore).slice(0, 3));
    const count = RULES.cells[Math.min(own.strikes, RULES.cells.length - 1)];
    own.marks = [first, ...shore.filter((cell) => cell !== first && Math.hypot(cell.x - first.x, cell.y - first.y) < 1.5).sort((a, b) => Math.hypot(a.x - first.x, a.y - first.y) - Math.hypot(b.x - first.x, b.y - first.y))]
      .slice(0, count)
      .map((cell) => ({ x: cell.x, y: cell.y }));
    own.path = pathTo(first.berth);
  }

  function setMode(own, mode) {
    own.mode = mode;
    own.clock = 0;
  }

  // Where the part of it `back` cells behind its lead is, and which way it heads there.
  function along(boss, back) {
    const { trail } = boss.own;
    const want = trail[trail.length - 1].gone - back;
    let j = trail.length - 1;
    while (j > 0 && trail[j].gone > want) {
      j -= 1;
    }
    const a = trail[j];
    const b = trail[Math.min(trail.length - 1, j + 1)];
    const u = b.gone > a.gone ? clamp((want - a.gone) / (b.gone - a.gone), 0, 1) : 0;
    const ahead = trail[Math.min(trail.length - 1, j + 9)];
    const behind = trail[Math.max(0, j - 9)];
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, angle: Math.atan2(ahead.y - behind.y, ahead.x - behind.x) };
  }

  function swim(sim, boss, speed, dt) {
    const own = boss.own;
    let left = speed * dt;
    while (left > 0 && own.path.length) {
      const to = { x: own.path[0].x + 0.5, y: own.path[0].y + 0.5 };
      const far = Math.hypot(to.x - own.head.x, to.y - own.head.y);
      const step = Math.min(left, far);
      if (far > 0) {
        own.head.x += ((to.x - own.head.x) / far) * step;
        own.head.y += ((to.y - own.head.y) / far) * step;
      }
      left -= step;
      if (step >= far) {
        own.path.shift();
      }
      const last = own.trail[own.trail.length - 1];
      own.trail.push({ x: own.head.x, y: own.head.y, gone: last.gone + step });
    }
    while (own.trail.length > 2 && own.trail[own.trail.length - 1].gone - own.trail[1].gone > RULES.long) {
      own.trail.shift();
    }
  }

  RC.sim.bosses.salamander = {
    along,

    begin(sim, boss) {
      const stage = sim.groundStage(boss.ground);
      const at = sim.groundPoint(boss.ground, RULES.start.f, RULES.start.s);
      const head = { x: Math.floor(at.x) + 0.5, y: Math.floor(at.y) + 0.5 };
      if (!slag(sim, boss, Math.floor(head.x), Math.floor(head.y))) {
        throw new Error("The Salamander does not begin in slag.");
      }
      // It begins with its length laid out behind it, the way its ground faces.
      const trail = [];
      for (let i = 0; i <= 40; i += 1) {
        const back = RULES.long * (1 - i / 40);
        trail.push({ x: head.x + stage.way.dx * back, y: head.y + stage.way.dy * back, gone: RULES.long - back });
      }
      const bodies = RULES.parts.map(() => sim.createBossBody("salamander", head.x, head.y));
      sim.state.enemies.push(...bodies);
      boss.own = { mode: "under", clock: RULES.under, head, trail, bodies, path: [], marks: [], taken: 0, strikes: 0, depth: 1, gnashWait: 0 };
    },

    update(sim, boss, dt, fighting) {
      const { player } = sim.state;
      const own = boss.own;
      own.bodies.forEach((body, i) => {
        const at = along(boss, RULES.parts[i]);
        body.x = at.x;
        body.y = at.y;
      });
      if (!fighting) {
        return;
      }
      own.clock += dt;
      own.gnashWait -= dt;
      own.depth = clamp(own.depth + (own.mode === "under" ? dt / 0.5 : -dt / 0.6), 0, 1);
      if (own.mode === "under") {
        swim(sim, boss, RULES.dive, dt);
        if (own.clock >= RULES.under || !own.path.length) {
          seekShore(sim, boss);
          setMode(own, "swim");
          sim.emit("salamanderRise", { x: own.head.x, y: own.head.y });
        }
      } else if (own.mode === "swim") {
        swim(sim, boss, RULES.speed, dt);
        if (!own.path.length) {
          // Ground it meant to take may have gone meanwhile.
          own.marks = own.marks.filter((mark) => land(sim, boss, mark.x, mark.y));
          setMode(own, "rear");
          sim.emit("salamanderRear", { cells: own.marks });
        }
      } else if (own.mode === "rear") {
        if (own.clock >= RULES.warn) {
          setMode(own, "slam");
        }
      } else {
        while (own.taken < own.marks.length && own.clock >= (own.taken * RULES.drag) / own.marks.length) {
          const mark = own.marks[own.taken];
          own.taken += 1;
          sim.biteCell(mark.x, mark.y);
          sim.emit("salamanderBite", { x: mark.x + 0.5, y: mark.y + 0.5 });
          if (Math.floor(player.x) === mark.x && Math.floor(player.y) === mark.y) {
            sim.damagePlayer(RULES.bite, null, "salamanderBite");
          }
        }
        if (own.clock >= RULES.drag + RULES.back) {
          own.strikes += 1;
          own.marks = [];
          const reach = swims(sim, boss, { x: Math.floor(own.head.x), y: Math.floor(own.head.y) });
          const away = reach.filter((step) => step.far >= RULES.away);
          own.path = pathTo(sim.v3.rng.pick(away.length ? away : reach));
          setMode(own, "under");
          sim.emit("salamanderDive", { x: own.head.x, y: own.head.y });
        }
      }
      const touching = own.depth < 0.5 && own.bodies.some((body) => Math.hypot(player.x - body.x, player.y - body.y) <= RULES.reach);
      if (touching && own.gnashWait <= 0) {
        own.gnashWait = RULES.gnashEvery;
        sim.damagePlayer(RULES.gnash, null, "salamanderGnash");
      }
    },

    // It is hurt whenever its back is above the slag.
    open(boss) {
      return boss.own.depth < 0.5;
    },

    takes(sim, boss, body, amount) {
      return boss.own.depth < 0.5 ? amount : 0;
    },
  };
})();
