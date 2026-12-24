(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { distance } = RC.core.math;
  const { SPAWN_SECTOR_COUNT, TUNING } = RC.data.constants;
  const { getChassis } = RC.data.v3;
  const { POWERUP_DEFS } = RC.data.powerups;
  const { TWIST_RULES, HUNTER_RULES, TWISTS } = RC.data.v3;
  const W = RC.data.waves;

  // Wave twists (V3). state.twists:
  //   active     ids in force this wave
  //   next       ids chosen for the next wave, shown on the directive screen
  //   marksAt    banked marks when the wave started, to work out its pay
  //   paid       marks the last cleared wave's twists added
  //   vents      the ground effects a vent cycle placed
  //   killbox    { x, y, radius, cells, inside } or null: cells is the marked floor, inside a
  //              Set of their "x,y" keys
  //   hunter     the hunted-by hostile or null; reinforceAt is when its next scout arrives
  // The Hunter is also a directive of its own waves, owned or not (HUNTER_RULES, isHunterWave).
  function createTwistState() {
    return { active: [], next: [], marksAt: 0, paid: 0, vents: [], killbox: null, hunter: null, reinforceAt: 0, run: 0 };
  }

  function isActive(sim, id) {
    return sim.state.twists.active.includes(id);
  }

  function floorAt(sim, x, y) {
    return sim.isFloorCell(x, y);
  }

  // Cells of a one-wide passage first (hostiles must cross them), then any other floor, all in
  // an order drawn from V3's stream.
  function ventCells(sim, rules) {
    const { player } = sim.state;
    const floorCells = sim.getArrivalDryCells();
    const far = floorCells.filter((cell) => distance(cell.x + 0.5, cell.y + 0.5, player.x, player.y) >= rules.clearOfFrame);
    const passage = (cell) => {
      const [n, s, e, w] = [floorAt(sim, cell.x, cell.y - 1), floorAt(sim, cell.x, cell.y + 1), floorAt(sim, cell.x + 1, cell.y), floorAt(sim, cell.x - 1, cell.y)];
      return (n && s && !e && !w) || (e && w && !n && !s);
    };
    const order = [
      ...sim.v3.rng.shuffle(far.filter(passage)),
      ...sim.v3.rng.shuffle(far.filter((cell) => !passage(cell))),
    ];
    const count = sim.v3.rng.int(rules.least, rules.most);
    const chosen = [];
    for (const cell of order) {
      if (chosen.length >= count) {
        break;
      }
      if (chosen.every((other) => distance(cell.x, cell.y, other.x, other.y) >= rules.spacing)) {
        chosen.push(cell);
      }
    }
    return chosen;
  }

  function startVents(sim) {
    const rules = TWISTS.ventCycle.vents;
    const twists = sim.state.twists;
    ventCells(sim, rules).forEach((cell, index) => {
      twists.vents.push(
        sim.spawnGroundEffect({
          kind: "vent",
          x: cell.x + 0.5,
          y: cell.y + 0.5,
          radius: rules.radius,
          color: rules.color,
          life: Infinity,
          // Two groups, half a period apart, so the floor is never safe everywhere at once.
          cycle: { period: rules.period, warn: rules.warn, burn: rules.burn, offset: index % 2 ? rules.period / 2 : 0 },
          frame: { damage: rules.frameDamage, interval: rules.period, slow: 1 },
          hostiles: { damage: rules.hostileDamage, interval: rules.period, slow: 1, slowFor: 0 },
        }),
      );
    });
  }

  // The most open ground away from the frame: the cell with the most floor around it.
  function startKillbox(sim) {
    const rules = TWISTS.killbox;
    const { player } = sim.state;
    const floorCells = sim.getArrivalDryCells();
    const scored = floorCells
      .filter((cell) => distance(cell.x + 0.5, cell.y + 0.5, player.x, player.y) >= rules.clearOfFrame)
      .map((cell) => {
        let open = 0;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            open += floorAt(sim, cell.x + dx, cell.y + dy) ? 1 : 0;
          }
        }
        return { cell, open };
      })
      .sort((a, b) => b.open - a.open);
    if (!scored.length) {
      return;
    }
    const pick = sim.v3.rng.pick(scored.slice(0, 6)).cell;
    sim.state.twists.killbox = sim.markRoom(pick, rules.radius);
  }

  // A marked room: the floor that can be walked to from a cell without leaving the radius, so
  // the far side of a wall is not part of it. { x, y, radius, cells, inside }, inside being a
  // Set of the cells' "x,y" keys.
  proto.markRoom = function (pick, radius) {
    const cells = [pick];
    const inside = new Set([`${pick.x},${pick.y}`]);
    for (let at = 0; at < cells.length; at += 1) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = { x: cells[at].x + dx, y: cells[at].y + dy };
        const key = `${next.x},${next.y}`;
        if (!inside.has(key) && floorAt(this, next.x, next.y) && distance(next.x, next.y, pick.x, pick.y) <= radius) {
          inside.add(key);
          cells.push(next);
        }
      }
    }
    return { x: pick.x + 0.5, y: pick.y + 0.5, radius, cells, inside };
  };

  function startHunter(sim) {
    const state = sim.state;
    let hunter = null;
    for (const enemy of state.enemies) {
      const chassis = getChassis(enemy.type);
      // The Hunter is an elite: a chassis that is never elite is never the Hunter.
      if (!chassis.eliteMods.length) {
        continue;
      }
      if (!hunter || chassis.threatCost > getChassis(hunter.type).threatCost) {
        hunter = enemy;
      }
    }
    if (!hunter) {
      return;
    }
    for (const mod of ["armored", "frenzied"]) {
      if (hunter.eliteMod !== mod) {
        sim.applyEliteMod(hunter, mod);
      }
    }
    hunter.eliteLabel = TWISTS.hunter.label;
    hunter.eliteAccent = TWISTS.hunter.accent;
    hunter.color = TWISTS.hunter.plating;
    hunter.size *= TWISTS.hunter.size;
    hunter.hunter = true;
    // It carries a field tool of its own, whatever ground it lands on, and drops it as any
    // carrier does (sim/supplies.js).
    hunter.carries = sim.v3.supplyRng.pick(Object.keys(POWERUP_DEFS));
    state.twists.hunterTold = false;
    state.twists.hunter = hunter;
    state.twists.reinforceAt = state.time + TWISTS.hunter.every;
  }

  function reinforce(sim) {
    const state = sim.state;
    const scout = sim.createEnemy("scout", 0, 0, state.wave);
    const occupied = [{ x: state.player.x, y: state.player.y }, ...state.enemies.map((enemy) => ({ x: enemy.x, y: enemy.y }))];
    const position = sim.findSpawnPoint(
      W.getEnemySpawnMinDistance(state.wave),
      occupied,
      scout.size + TUNING.waves.enemySpawnPadding,
      Array.from({ length: SPAWN_SECTOR_COUNT }, () => 0),
    );
    scout.x = position.x;
    scout.y = position.y;
    scout.attackTargetX = position.x;
    scout.attackTargetY = position.y;
    state.enemies.push(scout);
  }

  const STARTERS = { ventCycle: startVents, killbox: startKillbox, hunter: startHunter };

  // The next wave's twists become this wave's.
  function beginTwists(sim) {
    const twists = sim.state.twists;
    twists.active = twists.next;
    twists.next = [];
    twists.marksAt = sim.state.bankedPoints;
    for (const id of twists.active) {
      sim.record(`twist:${id}`);
      STARTERS[id]?.(sim);
    }
  }

  // The wave is cleared: its twists pay and are put away. Returns the ids that were in force.
  function endTwists(sim) {
    const state = sim.state;
    const twists = state.twists;
    const ended = twists.active;
    const share = ended.reduce((sum, id) => sum + TWISTS[id].pay, 0);
    twists.paid = Math.round((state.bankedPoints - twists.marksAt) * share);
    if (twists.paid > 0) {
      state.bankedPoints += twists.paid;
      sim.saveMetaProgress();
    }
    for (const vent of twists.vents) {
      sim.removeGroundEffect(vent);
    }
    twists.vents = [];
    twists.killbox = null;
    twists.hunter = null;
    twists.active = [];
    return ended;
  }

  // Whether the Hunter comes on `wave` unbidden (HUNTER_RULES). The demo issues no directive: a
  // Hunter's Scouts would not be its chassis.
  proto.isHunterWave = function (wave) {
    const { firstWave, every } = HUNTER_RULES;
    return !this.v3.classic && !this.state.formation.demo && wave >= firstWave && (wave - firstWave) % every === 0;
  };

  // Called when a wave has been cleared. Settles its twists and draws the next wave's from the
  // ones the player owns, never repeating what has just run. On one of the Hunter's own waves
  // the Hunter is the first of them, owned or not. Returns whether there is a directive to show
  // before the refit.
  proto.planDirective = function () {
    const state = this.state;
    const justRan = endTwists(this);
    const nextWave = state.wave + 1;
    // A capstone's wave has no directive (sim/bosses.js).
    if (this.capstoneAt(nextWave)) {
      state.twists.next = [];
      state.twists.run = 0;
      return false;
    }
    const hunted = this.isHunterWave(nextWave);
    if (!hunted && (nextWave < TWIST_RULES.firstWave || state.formation.demo)) {
      return false;
    }
    // The Hunter is not drawn for the wave before one of its own, which would be twice running.
    const huntedAfter = this.isHunterWave(nextWave + 1);
    const pool = Object.keys(TWISTS).filter((id) => id !== "hunter" || (!hunted && !huntedAfter)).filter((id) => this.hasLicence(`twist:${id}`) && !justRan.includes(id));
    // twists.run: how many waves running have had a directive. The wave before one of the
    // Hunter's own counts the Hunter's too.
    const { twists } = state;
    const most = TWIST_RULES.maxRun - (huntedAfter ? 1 : 0);
    let count = 0;
    if (nextWave >= TWIST_RULES.stackFromWave) {
      count = this.v3.rng.next() < TWIST_RULES.secondChance ? 2 : 1;
    } else if (nextWave >= TWIST_RULES.firstWave && twists.run < most && this.v3.rng.next() < TWIST_RULES.chance) {
      count = 1;
    }
    const drawn = this.v3.rng.shuffle(pool);
    twists.next = hunted ? ["hunter", ...drawn].slice(0, Math.max(count, 1)) : drawn.slice(0, count);
    twists.run = twists.next.length ? twists.run + 1 : 0;
    return twists.next.length > 0;
  };

  proto.acknowledgeDirective = function () {
    if (this.state.overlayMode === "directive") {
      this.showOverlay("intermission");
    }
  };

  proto.applyTwistStats = function (stats) {
    if (isActive(this, "dryCycle")) {
      stats.regenRate = 0;
      stats.killHeal += TWISTS.dryCycle.killHeal;
    }
  };

  proto.isInKillbox = function () {
    const { killbox } = this.state.twists;
    const { player } = this.state;
    return Boolean(killbox) && killbox.inside.has(`${Math.floor(player.x)},${Math.floor(player.y)}`);
  };

  RC.sim.wiring.push((sim) => {
    sim.state.twists = createTwistState();
    sim.on("runReset", () => {
      sim.state.twists = createTwistState();
    });
    sim.on("waveStarted", () => beginTwists(sim));
    sim.on("enemyKilled", ({ enemy }) => {
      const state = sim.state;
      const twists = state.twists;
      if (sim.isInKillbox()) {
        state.bankedPoints += enemy.points;
        sim.saveMetaProgress();
      }
      if (enemy === twists.hunter) {
        twists.hunter = null;
      }
    });
    // The Hunter is announced as it reaches the floor, not while its wave is still being cast in.
    sim.on("tick", () => {
      const { twists, enemies } = sim.state;
      if (twists.hunter && !twists.hunterTold && enemies.includes(twists.hunter)) {
        twists.hunterTold = true;
        sim.playSfx("hunterAlert");
        sim.emit("hunterLanded", { hunter: twists.hunter });
      }
    });
    sim.on("tick", () => {
      const state = sim.state;
      const twists = state.twists;
      if (twists.hunter && state.time >= twists.reinforceAt) {
        twists.reinforceAt = state.time + TWISTS.hunter.every;
        reinforce(sim);
      }
    });
  });
})();
