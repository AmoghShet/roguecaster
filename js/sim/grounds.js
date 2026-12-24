(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DISTRICTS } = RC.data.v3;
  const { SETS, BOSSES } = RC.data.bosses;
  const { settledGround, overlaps, doorSites, settleDoors, dryWay, within } = RC.sim.growthInternals;

  // A boss's ground (V3, BOSS_PLAN.md 5.3): a block of map made for it, the same on every seed.
  // It is built against the outer edge of open ground as an annex is, and kept with the annexes
  // in state.growth.blocks, so every later stage of the map still holds it. A set may be laid
  // turned by quarter turns, so that there is somewhere it fits; the stage its film and its
  // fight are placed on turns with it.
  //
  // A ground's block is an annex's (sim/annexes.js) with:
  //   ground   the boss it is for
  //   spot     the cell its staging starts from, and `way` the direction that faces, as laid
  //   gate     the two cells of its one door (the first in the ground it leads from)
  // state.grounds: [{ boss, block, shut }], `shut` being whether that door is closed. A shut door
  // is wall in state.map and nowhere else: the stages keep it open, so that their own checks on
  // what can be reached still hold, and it is shut again each time a stage is taken.

  // A set's rows as cells, turned `turns` quarter turns clockwise. `place` is where a cell of the
  // set as drawn lies once turned, and `aim` where a direction points.
  function turnSet(rows, turns) {
    const drawn = { width: rows[0].length, height: rows.length };
    const width = turns % 2 ? drawn.height : drawn.width;
    const height = turns % 2 ? drawn.width : drawn.height;
    const place = (x, y) => [[x, y], [drawn.height - 1 - y, x], [drawn.width - 1 - x, drawn.height - 1 - y], [y, drawn.width - 1 - x]][turns];
    const aim = (dx, dy) => [[dx, dy], [-dy, dx], [-dx, -dy], [dy, -dx]][turns];
    const cells = new Uint8Array(width * height);
    const slag = new Uint8Array(width * height);
    rows.forEach((row, y) => {
      if (row.length !== drawn.width) {
        throw new Error("A set's rows are not all one length.");
      }
      [...row].forEach((mark, x) => {
        const [tx, ty] = place(x, y);
        cells[ty * width + tx] = mark === "#" ? 0 : 1;
        slag[ty * width + tx] = mark === "~" ? 1 : 0;
      });
    });
    return { width, height, cells, slag, place, aim };
  }

  // Lays a boss's ground against ground that is fully open, and returns its block. `ground` is
  // the stage as it stands without it.
  proto.layGround = function (bossId, ground) {
    const state = this.state;
    const rng = this.v3.growthRng;
    const { growth } = state;
    const boss = BOSSES[bossId];
    const settled = settledGround(state);
    const taken = [...settled, ...growth.blocks];
    // Never against another boss's ground: a hidden one is shut, and its door is not a way through.
    const hosts = [...settled.filter((block) => block.open), ...growth.blocks.filter((block) => !block.ground)];
    for (const turns of rng.shuffle([0, 1, 2, 3])) {
      const set = turnSet(SETS[boss.set], turns);
      const [doorX, doorY] = set.place(...boss.door);
      for (const host of rng.shuffle([...hosts])) {
        // The side of the host the block lies on is the side its door faces.
        const spots = [];
        if (doorX === 0 || doorX === set.width - 1) {
          for (let row = host.y + 1; row <= host.y + host.height - 2; row += 1) {
            spots.push({ x: doorX === 0 ? host.x + host.width : host.x - set.width, y: row - doorY, side: doorX === 0 ? "east" : "west" });
          }
        } else if (doorY === 0 || doorY === set.height - 1) {
          for (let column = host.x + 1; column <= host.x + host.width - 2; column += 1) {
            spots.push({ x: column - doorX, y: doorY === 0 ? host.y + host.height : host.y - set.height, side: doorY === 0 ? "south" : "north" });
          }
        } else {
          throw new Error(`The door of ${boss.label}'s ground is not in its edge.`);
        }
        for (const spot of rng.shuffle(spots)) {
          const block = { x: spot.x, y: spot.y, width: set.width, height: set.height, cells: set.cells, slag: set.slag };
          if (!taken.every((other) => !overlaps(block, other))) {
            continue;
          }
          const site = doorSites(ground, block, host).find((each) => each.cut[1].x === block.x + doorX && each.cut[1].y === block.y + doorY);
          if (!site) {
            continue;
          }
          const [spotX, spotY] = set.place(...boss.spot);
          const [wayX, wayY] = set.aim(...boss.way);
          const laid = {
            id: `ground:${bossId}`, ground: bossId, zone: DISTRICTS.findIndex((district) => district.id === boss.zone), cast: "ground", side: spot.side,
            ring: host.ring + 1, ...block, doors: [{ cut: site.cut, to: host.id }], dry: [], wave: state.wave,
            spot: { x: block.x + spotX, y: block.y + spotY }, way: { dx: wayX, dy: wayY }, gate: site.cut,
          };
          const district = settled.find((each) => each.id === host.id && each.id !== "foundry");
          if (district) {
            laid.dry.push(...dryWay(ground, district, site.behind));
          }
          growth.blocks.push(laid);
          for (const touched of growth.blocks.filter((each) => each.id === host.id)) {
            settleDoors(touched, growth.blocks);
          }
          return laid;
        }
      }
    }
    throw new Error(`There is nowhere to lay the ground of ${boss.label}.`);
  };

  // The bosses whose ground is to be laid as this wave begins: a capstone's on its own wave, and
  // a hidden boss's on the first wave of the descent that is not before its own.
  proto.groundsDue = function (wave) {
    if (this.v3.classic || this.state.formation.demo) {
      return [];
    }
    const laid = new Set(this.state.growth.blocks.filter((block) => block.ground).map((block) => block.ground));
    return Object.keys(BOSSES).filter((id) => !laid.has(id) && (BOSSES[id].wave === wave || (BOSSES[id].fromWave <= wave && this.hiddenBosses().includes(id))));
  };

  proto.groundOf = function (bossId) {
    const found = this.state.grounds.find((ground) => ground.boss === bossId);
    if (!found) {
      throw new Error(`${BOSSES[bossId].label} has no ground laid.`);
    }
    return found;
  };

  // The stage a ground's film and fight are placed on, in the map as it lies now: where its
  // spot's middle is, the unit step along its way and the one to the right of that, and the
  // angle its way points.
  proto.groundStage = function (ground) {
    const state = this.state;
    const { spot, way } = ground.block;
    return {
      x: spot.x - state.arenaOriginX + 0.5,
      y: spot.y - state.arenaOriginY + 0.5,
      way,
      side: { dx: -way.dy, dy: way.dx },
      facing: Math.atan2(way.dy, way.dx),
    };
  };

  // The point `f` cells along a ground's way from its spot and `s` to the right of that.
  proto.groundPoint = function (ground, f, s) {
    const stage = this.groundStage(ground);
    return { x: stage.x + stage.way.dx * f + stage.side.dx * s, y: stage.y + stage.way.dy * f + stage.side.dy * s };
  };

  // Whether a point of the map is on a ground's own floor, past its door.
  proto.inGround = function (ground, x, y) {
    const state = this.state;
    const { block } = ground;
    const cellX = Math.floor(x) + state.arenaOriginX;
    const cellY = Math.floor(y) + state.arenaOriginY;
    return cellX > block.x && cellY > block.y && cellX < block.x + block.width - 1 && cellY < block.y + block.height - 1;
  };

  // Whether a cell of the map lies in a ground whose door is shut.
  proto.inShutGround = function (cellX, cellY) {
    const state = this.state;
    return state.grounds.some((ground) => ground.shut && within(ground.block, cellX + state.arenaOriginX, cellY + state.arenaOriginY));
  };

  function setGate(sim, ground, shut) {
    const state = sim.state;
    for (const cell of ground.block.gate) {
      state.map.cells[(cell.y - state.arenaOriginY) * state.map.width + cell.x - state.arenaOriginX] = shut ? 0 : 1;
    }
    ground.shut = shut;
  }

  // Shuts or opens a ground's door, and tells everything that reads the map.
  proto.shutGround = function (ground, shut) {
    if (ground.shut === shut) {
      return;
    }
    setGate(this, ground, shut);
    this.refreshFloorCells();
    this.rebuildFlowField();
    this.emit("arenaChanged", { reason: "ground", offsetX: 0, offsetY: 0 });
  };

  // Whether a wall cell is the shut door of a ground, seen from outside it.
  proto.groundGateAt = function (cellX, cellY) {
    const state = this.state;
    const x = cellX + state.arenaOriginX;
    const y = cellY + state.arenaOriginY;
    return state.grounds.find((ground) => ground.shut && ground.block.gate[0].x === x && ground.block.gate[0].y === y) || null;
  };

  // Blocks of wall that come up out of the floor in a fight and go down again (BOSS_PLAN.md
  // 5.7). A block is wall in state.map for as long as it stands, so nothing walks or shoots
  // through it, and nothing else is told: the map is not redrawn, and whoever raised it draws
  // it. state.blocks: [{ x, y, up, down, sink }]: its cell, when it came up, when it began to go
  // down (or null), and how long that takes.
  proto.raiseBlock = function (cellX, cellY, sink, crush) {
    const state = this.state;
    const { map, player } = state;
    if (map.cells[cellY * map.width + cellX] !== 1) {
      throw new Error("A block can only come up out of floor.");
    }
    map.cells[cellY * map.width + cellX] = 0;
    state.blocks.push({ x: cellX, y: cellY, up: state.time, down: null, sink });
    // What stands there is hurt and put out of it.
    if (Math.floor(player.x) === cellX && Math.floor(player.y) === cellY) {
      this.damagePlayer(crush, null);
      this.unstickEntity(player, 0.2);
    }
    this.rebuildFlowField();
  };

  proto.sinkBlocks = function () {
    for (const block of this.state.blocks) {
      block.down = block.down ?? this.state.time;
    }
  };

  // Every block gone at once, as when the fight that raised them is over.
  proto.clearBlocks = function () {
    const state = this.state;
    for (const block of state.blocks) {
      state.map.cells[block.y * state.map.width + block.x] = 1;
    }
    if (state.blocks.length) {
      state.blocks = [];
      this.rebuildFlowField();
    }
  };

  // Floor that goes into the slag in a fight, and comes back when the fight is over (BOSS_PLAN.md
  // 5.7). A cell taken is slag in state.slag for as long, so it burns and slows as any slag, and
  // nothing else is told: the map is not redrawn, and whoever took it draws it.
  // state.bites: [{ x, y, at }]: the cell, and when it went.
  proto.biteCell = function (cellX, cellY) {
    const state = this.state;
    const at = cellY * state.mapWidth + cellX;
    if (state.map.cells[at] !== 1 || state.slag[at] === 1) {
      throw new Error("Only dry floor can go into the slag.");
    }
    state.slag[at] = 1;
    state.bites.push({ x: cellX, y: cellY, at: state.time });
  };

  proto.clearBites = function () {
    const state = this.state;
    for (const bite of state.bites) {
      state.slag[bite.y * state.mapWidth + bite.x] = 0;
    }
    state.bites = [];
  };

  RC.sim.wiring.push((sim) => {
    sim.state.grounds = [];
    sim.state.blocks = [];
    sim.state.bites = [];
    sim.on("runReset", () => {
      sim.state.grounds = [];
      sim.state.blocks = [];
      sim.state.bites = [];
    });
    sim.on("tick", () => {
      const state = sim.state;
      const gone = state.blocks.filter((block) => block.down !== null && state.time >= block.down + block.sink);
      if (gone.length) {
        for (const block of gone) {
          state.map.cells[block.y * state.map.width + block.x] = 1;
        }
        state.blocks = state.blocks.filter((block) => !gone.includes(block));
        sim.rebuildFlowField();
      }
    });
    // A stage just taken holds every ground with its door open. Each ground new to the map is
    // noted, and every door that was shut is shut again.
    sim.on("arenaChanged", ({ reason }) => {
      if (reason !== "stage") {
        return;
      }
      const state = sim.state;
      for (const block of state.growth.blocks) {
        if (block.ground && !state.grounds.some((ground) => ground.block === block)) {
          // A hidden boss's door is shut from the moment its ground is laid.
          state.grounds.push({ boss: block.ground, block, shut: Boolean(BOSSES[block.ground].fromWave) });
        }
      }
      const shut = state.grounds.filter((ground) => ground.shut);
      if (shut.length) {
        for (const ground of shut) {
          setGate(sim, ground, true);
        }
        sim.refreshFloorCells();
        sim.rebuildFlowField();
      }
    });
  });

  RC.sim.groundInternals = { turnSet };
})();
