(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DISTRICTS, GROWTH_RULES, DISTRICT_RULES } = RC.data.v3;
  const { GENERATORS, CARDINALS, DOOR_SPACING, wallOffUnreached } = RC.sim.districtInternals;

  // Growth (V3): ground that never stops changing. Once the Foundry and the districts are open
  // the Relay keeps casting annexes: small blocks built against the outer edge of ground that is
  // already fully open, and joined to it by doors. Past GROWTH_RULES.cap it recasts one instead:
  // the same outline and the same doors, a new inside.
  //
  // Everything here is placed in the Foundry's frame: a stage's grid cell (x, y) lies at
  // (x + stage.originX, y + stage.originY), and no later stage moves that.
  //
  // state.growth:
  //   blocks      the annexes, oldest first
  //   lastRecast  the id of the annex recast last, or null
  //   count       annexes cast so far, for their ids
  // An annex: { id, zone, cast, side, ring, x, y, width, height, cells, slag, doors, dry, wave }
  //   zone   the district it belongs to (an index into DISTRICTS): its surfaces and its rules
  //   cast   whose layout it has: "foundry" or a district's id
  //   side   the side of the block it was built against that it lies on
  //   ring   how many annexes lie between it and a district: 1 for one built against a district
  //   doors  [{ cut: [cell, cell], to }]: the two wall cells a door is cut through (the first in
  //          the block it leads to, the second in the annex), and that block's id
  //   dry    slag in a district, paved so that a door does not open onto it
  //   wave   the wave it was cast or last recast for
  //
  // A stage this file builds carries `base` (the district stage under it), `sliced` (whether that
  // stage is new this wave) and `change` ({ kind: "annex" | "recast", block }, or null).
  function createGrowthState() {
    return { blocks: [], lastRecast: null, count: 0, planned: false };
  }

  const SIDES = ["east", "west", "south", "north"];

  // The Foundry's own kind of ground: halls one cell wide on every other row and column, some
  // walls between them knocked through, and one small room.
  function foundryHalls(rng, { width, height }) {
    const cells = new Uint8Array(width * height);
    const columns = (width - 1) / 2;
    const rows = (height - 1) / 2;
    const open = (x, y) => {
      cells[y * width + x] = 1;
    };
    const seen = new Uint8Array(columns * rows);
    const stack = [[rng.int(0, columns - 1), rng.int(0, rows - 1)]];
    seen[stack[0][1] * columns + stack[0][0]] = 1;
    open(1 + 2 * stack[0][0], 1 + 2 * stack[0][1]);
    while (stack.length) {
      const [column, row] = stack[stack.length - 1];
      const ways = rng.shuffle(
        CARDINALS.filter(([dx, dy]) => {
          const c = column + dx;
          const r = row + dy;
          return c >= 0 && r >= 0 && c < columns && r < rows && !seen[r * columns + c];
        }),
      );
      if (!ways.length) {
        stack.pop();
        continue;
      }
      const [dx, dy] = ways[0];
      open(1 + 2 * column + dx, 1 + 2 * row + dy);
      open(1 + 2 * (column + dx), 1 + 2 * (row + dy));
      seen[(row + dy) * columns + column + dx] = 1;
      stack.push([column + dx, row + dy]);
    }
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        if (column + 1 < columns && rng.next() < 0.22) {
          open(2 + 2 * column, 1 + 2 * row);
        }
        if (row + 1 < rows && rng.next() < 0.22) {
          open(1 + 2 * column, 2 + 2 * row);
        }
      }
    }
    const roomColumn = rng.int(0, columns - 2);
    const roomRow = rng.int(0, rows - 2);
    for (let dy = 0; dy < 3; dy += 1) {
      for (let dx = 0; dx < 3; dx += 1) {
        open(1 + 2 * roomColumn + dx, 1 + 2 * roomRow + dy);
      }
    }
    return { cells, slag: null };
  }

  const CASTS = { foundry: foundryHalls, ...GENERATORS };

  function castOf(zone) {
    return zone === 0 ? "foundry" : DISTRICTS[zone].id;
  }

  // A block's inside, laid out as `cast` lays ground out.
  function castInside(rng, cast, { width, height, side }) {
    if (width % 2 === 0 || height % 2 === 0) {
      throw new Error(`An annex needs odd sides, not ${width} by ${height}.`);
    }
    const { cells, slag } = CASTS[cast](rng, { width, height, side });
    return { cells, slag: slag || new Uint8Array(width * height) };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  }

  function within(rect, x, y) {
    return x >= rect.x && y >= rect.y && x < rect.x + rect.width && y < rect.y + rect.height;
  }

  // The Foundry and the districts, where they lie, and whether each is open to its last cell.
  function settledGround(state) {
    const bases = state.arenaStages.map((stage) => stage.base || stage);
    const foundry = bases.filter((stage) => !stage.district).pop();
    const settled = [{ id: "foundry", zone: 0, ring: 0, x: foundry.originX, y: foundry.originY, width: foundry.width, height: foundry.height, open: true }];
    DISTRICTS.forEach((district, zone) => {
      if (district.wave) {
        const { rect } = bases.find((stage) => stage.district === district.id);
        settled.push({ id: district.id, zone, ring: 0, ...rect, open: district.wave + district.stages - 1 <= state.wave });
      }
    });
    return settled;
  }

  // The district stage with every annex built onto it. A boss's ground that is placed but not
  // yet due (sim/grounds.js) is not in it.
  function compose(base, placed) {
    const blocks = placed.filter((block) => !block.dormant);
    let left = base.originX;
    let top = base.originY;
    let right = base.originX + base.width;
    let bottom = base.originY + base.height;
    for (const block of blocks) {
      left = Math.min(left, block.x);
      top = Math.min(top, block.y);
      right = Math.max(right, block.x + block.width);
      bottom = Math.max(bottom, block.y + block.height);
    }
    const width = right - left;
    const height = bottom - top;
    const cells = new Uint8Array(width * height);
    const zones = new Uint8Array(width * height);
    const slag = new Uint8Array(width * height);
    const at = (x, y) => (y - top) * width + x - left;
    for (let y = 0; y < base.height; y += 1) {
      for (let x = 0; x < base.width; x += 1) {
        const from = y * base.width + x;
        const to = at(x + base.originX, y + base.originY);
        cells[to] = base.map.cells[from];
        zones[to] = base.zones ? base.zones[from] : 0;
        slag[to] = base.slag ? base.slag[from] : 0;
      }
    }
    for (const block of blocks) {
      for (let y = 0; y < block.height; y += 1) {
        for (let x = 0; x < block.width; x += 1) {
          const to = at(x + block.x, y + block.y);
          cells[to] = block.cells[y * block.width + x];
          zones[to] = block.zone;
          slag[to] = block.slag[y * block.width + x];
        }
      }
    }
    for (const block of blocks) {
      for (const door of block.doors) {
        for (const cell of door.cut) {
          cells[at(cell.x, cell.y)] = 1;
          zones[at(cell.x, cell.y)] = block.zone;
          slag[at(cell.x, cell.y)] = 0;
        }
      }
      for (const cell of block.dry) {
        slag[at(cell.x, cell.y)] = 0;
      }
    }
    const shift = (point) => ({ x: point.x + base.originX - left, y: point.y + base.originY - top });
    const spawn = { ...shift(base.spawn), angle: base.spawn.angle };
    wallOffUnreached(cells, width, height, { x: Math.floor(spawn.x), y: Math.floor(spawn.y) });
    for (let i = 0; i < slag.length; i += 1) {
      slag[i] &= cells[i];
    }
    for (const block of blocks) {
      if (!block.doors.some((door) => door.cut.every((cell) => cells[at(cell.x, cell.y)] === 1))) {
        throw new Error(`Annex ${block.id} was cut off from the rest of the ground.`);
      }
    }
    return {
      map: { width, height, cells },
      zones,
      slag,
      width,
      height,
      originX: left,
      originY: top,
      secretRoutes: base.secretRoutes.map((route) => ({
        ...route,
        gate: shift(route.gate),
        cells: route.cells.map(shift),
        rewardCell: route.rewardCell ? shift(route.rewardCell) : null,
        opened: false,
      })),
      spawn,
      district: base.district,
      rect: base.rect,
      doors: (base.doors || []).map(shift),
      base,
    };
  }

  // Where a door could be cut between a block and the ground beside it: for each, the wall cell
  // in that ground, the wall cell in the block, and the floor behind the first. `ground` is the
  // stage as it stands; the block is not in it yet, or is about to be laid out afresh.
  function doorSites(ground, block, other) {
    const floor = (x, y) => {
      const gx = x - ground.originX;
      const gy = y - ground.originY;
      return gx >= 0 && gy >= 0 && gx < ground.width && gy < ground.height && ground.map.cells[gy * ground.width + gx] === 1;
    };
    const inside = (x, y) => block.cells[(y - block.y) * block.width + x - block.x] === 1;
    const sites = [];
    const add = (along, theirs, ours, step) => {
      const behind = { x: theirs.x - step.x, y: theirs.y - step.y };
      if (floor(behind.x, behind.y) && inside(ours.x + step.x, ours.y + step.y)) {
        sites.push({ along, cut: [theirs, ours], behind });
      }
    };
    // `step` points from the other ground into the block.
    if (block.x === other.x + other.width || block.x + block.width === other.x) {
      const east = block.x === other.x + other.width;
      const from = Math.max(block.y, other.y) + 1;
      const to = Math.min(block.y + block.height, other.y + other.height) - 2;
      for (let y = from; y <= to; y += 1) {
        add(y, { x: east ? block.x - 1 : other.x, y }, { x: east ? block.x : other.x - 1, y }, { x: east ? 1 : -1, y: 0 });
      }
    } else if (block.y === other.y + other.height || block.y + block.height === other.y) {
      const south = block.y === other.y + other.height;
      const from = Math.max(block.x, other.x) + 1;
      const to = Math.min(block.x + block.width, other.x + other.width) - 2;
      for (let x = from; x <= to; x += 1) {
        add(x, { x, y: south ? block.y - 1 : other.y }, { x, y: south ? block.y : other.y - 1 }, { x: 0, y: south ? 1 : -1 });
      }
    }
    return sites;
  }

  function pickDoors(rng, sites, most) {
    const doors = [];
    for (const site of rng.shuffle(sites)) {
      if (doors.length < most && doors.every((door) => Math.abs(door.along - site.along) >= DOOR_SPACING)) {
        doors.push(site);
      }
    }
    return doors;
  }

  // The cells from (fromX, fromY) to the nearest cell that `isGoal`, stepping only through cells
  // that are `passable`; the goal itself is left out. Empty when the start is a goal, or none can
  // be reached. `bounds` keeps the search inside a rectangle of the grid.
  function pathTo(width, bounds, fromX, fromY, isGoal, passable) {
    const start = fromY * width + fromX;
    if (isGoal(start)) {
      return [];
    }
    const came = new Map([[start, -1]]);
    const queue = [start];
    for (let head = 0; head < queue.length; head += 1) {
      const here = queue[head];
      const x = here % width;
      const y = (here - x) / width;
      for (const [dx, dy] of CARDINALS) {
        const nx = x + dx;
        const ny = y + dy;
        const next = ny * width + nx;
        if (nx < bounds.x || ny < bounds.y || nx >= bounds.x + bounds.width || ny >= bounds.y + bounds.height || came.has(next)) {
          continue;
        }
        if (isGoal(next)) {
          const path = [];
          for (let back = here; back !== -1; back = came.get(back)) {
            path.push(back);
          }
          return path;
        }
        if (passable(next)) {
          came.set(next, here);
          queue.push(next);
        }
      }
    }
    return [];
  }

  // Makes every door that touches an annex lead somewhere inside it: floor behind the door,
  // joined to the rest of its floor, and dry.
  function settleDoors(block, blocks) {
    const { width, height, cells, slag } = block;
    const inner = { x: 1, y: 1, width: width - 2, height: height - 2 };
    for (const each of blocks) {
      for (const door of each.doors) {
        for (const cell of door.cut) {
          if (!within(block, cell.x, cell.y)) {
            continue;
          }
          const x = Math.min(Math.max(cell.x - block.x, 1), width - 2);
          const y = Math.min(Math.max(cell.y - block.y, 1), height - 2);
          for (const at of pathTo(width, inner, x, y, (i) => cells[i] === 1, () => true)) {
            cells[at] = 1;
            slag[at] = 0;
          }
          for (const at of pathTo(width, inner, x, y, (i) => cells[i] === 1 && slag[i] === 0, (i) => cells[i] === 1)) {
            slag[at] = 0;
          }
        }
      }
    }
  }

  // The slag to pave in a district so that a door into it does not open onto slag.
  function dryWay(ground, district, behind) {
    const bounds = { x: district.x - ground.originX, y: district.y - ground.originY, width: district.width, height: district.height };
    const { cells } = ground.map;
    const path = pathTo(
      ground.width, bounds, behind.x - ground.originX, behind.y - ground.originY,
      (i) => cells[i] === 1 && ground.slag[i] === 0,
      (i) => cells[i] === 1,
    );
    return path.map((at) => ({ x: (at % ground.width) + ground.originX, y: Math.floor(at / ground.width) + ground.originY }));
  }

  // Slag needs this length for two platforms and a channel between.
  const SLAG_ALONG = Math.max(...GROWTH_RULES.along);

  // Whose layout a block cast now gets: its own district's, or from GROWTH_RULES.mixedFromWave
  // sometimes another's. `along` is the block's length along the edge it was built against, or
  // null when that is still to be chosen.
  function chooseCast(sim, zone, along) {
    const own = castOf(zone);
    if (sim.state.wave < GROWTH_RULES.mixedFromWave || sim.v3.growthRng.next() >= GROWTH_RULES.mixedChance) {
      return own;
    }
    const others = Object.keys(CASTS).filter((cast) => cast !== own && (cast !== "slagDeep" || along === null || along >= SLAG_ALONG));
    return sim.v3.growthRng.pick(others);
  }

  // Casts a new annex against ground that is fully open, and returns it; null when there is no
  // room left for one anywhere.
  function castAnnex(sim, ground) {
    const state = sim.state;
    const rng = sim.v3.growthRng;
    const { growth } = state;
    const settled = settledGround(state);
    const taken = [...settled, ...growth.blocks];
    // Nothing is built against a boss's ground (sim/grounds.js), or joined to it: its one door
    // is its own, so that shutting it shuts off that ground and nothing else.
    const hosts = [...settled.filter((block) => block.open), ...growth.blocks.filter((block) => !block.ground)];
    for (const zone of rng.shuffle([...new Set(hosts.map((block) => block.zone))])) {
      const cast = chooseCast(sim, zone, null);
      const along = cast === "slagDeep" ? SLAG_ALONG : rng.pick(GROWTH_RULES.along);
      const depth = rng.pick(GROWTH_RULES.depth);
      const places = [];
      for (const host of hosts.filter((block) => block.zone === zone)) {
        for (const side of SIDES) {
          const across = side === "east" || side === "west";
          const width = across ? depth : along;
          const height = across ? along : depth;
          const spots = [];
          for (let offset = GROWTH_RULES.share - along; offset <= (across ? host.height : host.width) - GROWTH_RULES.share; offset += 1) {
            const spot = {
              x: across ? (side === "east" ? host.x + host.width : host.x - width) : host.x + offset,
              y: across ? host.y + offset : side === "south" ? host.y + host.height : host.y - height,
              width,
              height,
            };
            if (taken.every((other) => !overlaps(spot, other))) {
              spots.push(spot);
            }
          }
          if (spots.length) {
            places.push({ host, side, spots });
          }
        }
      }
      // Ground against a district before ground against an annex, so the map fills in before it
      // reaches out.
      for (const { host, side, spots } of rng.shuffle(places).sort((a, b) => a.host.ring - b.host.ring)) {
        const inside = castInside(rng, cast, { width: spots[0].width, height: spots[0].height, side });
        for (const spot of rng.shuffle(spots)) {
          const block = { ...spot, ...inside };
          const doors = pickDoors(rng, doorSites(ground, block, host), GROWTH_RULES.doors).map((site) => ({ ...site, to: host.id }));
          if (!doors.length) {
            continue;
          }
          // From the wave ground begins to mix, an annex is joined to everything it touches.
          if (state.wave >= GROWTH_RULES.mixedFromWave) {
            for (const other of hosts.filter((each) => each !== host)) {
              doors.push(...pickDoors(rng, doorSites(ground, block, other), 1).map((site) => ({ ...site, to: other.id })));
            }
          }
          growth.count += 1;
          const annex = { id: `annex${growth.count}`, zone, cast, side, ring: host.ring + 1, ...block, doors: doors.map(({ cut, to }) => ({ cut, to })), dry: [], wave: state.wave };
          for (const door of doors) {
            const district = settled.find((each) => each.id === door.to);
            if (district) {
              annex.dry.push(...dryWay(ground, district, door.behind));
            }
          }
          growth.blocks.push(annex);
          for (const touched of growth.blocks.filter((each) => each === annex || doors.some((door) => door.to === each.id))) {
            settleDoors(touched, growth.blocks);
          }
          return annex;
        }
      }
    }
    return null;
  }

  function awayFrom(block, x, y) {
    return Math.hypot(Math.max(block.x - x, 0, x - (block.x + block.width)), Math.max(block.y - y, 0, y - (block.y + block.height)));
  }

  // Lays one annex out afresh: one of the nearest to the frame, but never one it stands in or
  // beside, nor the one recast last. Among those, the one cast longest ago. Null when there is
  // none to choose.
  function recastAnnex(sim) {
    const state = sim.state;
    const rng = sim.v3.growthRng;
    const { growth, player } = state;
    const x = player.x + state.arenaOriginX;
    const y = player.y + state.arenaOriginY;
    const near = growth.blocks
      // A boss's ground (sim/grounds.js) is never laid out afresh.
      .filter((block) => !block.ground && block.id !== growth.lastRecast && awayFrom(block, x, y) > GROWTH_RULES.keepClear)
      .sort((a, b) => awayFrom(a, x, y) - awayFrom(b, x, y))
      .slice(0, GROWTH_RULES.recastNearest);
    if (!near.length) {
      return null;
    }
    const block = near.reduce((oldest, each) => (each.wave < oldest.wave ? each : oldest));
    block.cast = chooseCast(sim, block.zone, block.side === "east" || block.side === "west" ? block.height : block.width);
    Object.assign(block, castInside(rng, block.cast, block));
    block.wave = state.wave;
    settleDoors(block, growth.blocks);
    growth.lastRecast = block.id;
    return block;
  }

  // Called as a wave begins, before the arena takes its next stage: casts or recasts an annex
  // when one is due, and puts the stage that holds it next in the run's list.
  proto.growGround = function () {
    if (this.v3.classic) {
      return;
    }
    const state = this.state;
    const { growth, wave } = state;
    const stages = state.arenaStages;
    const nextIndex = state.arenaStageIndex + 1;
    const next = stages[nextIndex];
    const due = next && !(next.wave > wave) && !this.isStageHeld() ? next : null;
    const current = stages[state.arenaStageIndex];
    const base = due || current.base || current;
    const grows = wave >= GROWTH_RULES.everyWaveFrom || (wave >= GROWTH_RULES.firstWave && (wave - GROWTH_RULES.firstWave) % GROWTH_RULES.every === 0);
    let change = null;
    // Every boss's ground is placed before anything else is built (sim/grounds.js), and goes
    // into the map on its wave. It takes no annex's place: the ground grows as it would have,
    // and the cap counts annexes alone.
    if (!growth.planned) {
      growth.planned = true;
      this.planGrounds();
    }
    for (const block of this.groundsDue(wave)) {
      block.dormant = false;
      block.wave = wave;
      change = { kind: "ground", block };
    }
    if (grows) {
      const annex = growth.blocks.filter((block) => !block.ground).length < GROWTH_RULES.cap ? castAnnex(this, compose(base, growth.blocks)) : null;
      const recast = annex ? null : recastAnnex(this);
      change = annex ? { kind: "annex", block: annex } : recast ? { kind: "recast", block: recast } : change;
    }
    if (!change && !(due && growth.blocks.some((block) => !block.dormant))) {
      return;
    }
    const stage = { ...compose(base, growth.blocks), wave, sliced: Boolean(due), opening: Boolean(due && due.opening), change };
    if (due) {
      stages[nextIndex] = stage;
    } else {
      stages.splice(nextIndex, 0, stage);
    }
  };

  // A district opens when the capstone before it dies (sim/bosses.js), not when its wave begins:
  // on a capstone's wave the stage that opens one is held back for as long as the capstone lives.
  proto.isStageHeld = function () {
    const state = this.state;
    const next = state.arenaStages[state.arenaStageIndex + 1];
    const capstone = this.capstoneAt(state.wave);
    return Boolean(next && next.opening && !next.base && !(next.wave > state.wave) && capstone && !state.metBosses.includes(capstone));
  };

  // The capstone is dead: the ground takes the stage that was held back for it, with everything
  // built since on it.
  proto.takeHeldStage = function () {
    const state = this.state;
    const index = state.arenaStageIndex + 1;
    const next = state.arenaStages[index];
    if (!next || !next.opening || next.wave > state.wave) {
      throw new Error("No stage is held back.");
    }
    state.arenaStages[index] = { ...compose(next, state.growth.blocks), wave: state.wave, sliced: true, opening: true, change: null };
    this.applyArenaStage(index, true);
  };

  RC.sim.wiring.push((sim) => {
    sim.state.growth = createGrowthState();
    sim.on("runReset", () => {
      sim.state.growth = createGrowthState();
    });
    sim.on("arenaChanged", ({ reason }) => {
      const state = sim.state;
      const stage = state.arenaStages[state.arenaStageIndex];
      if (reason !== "stage" || !stage.change) {
        return;
      }
      const { kind, block } = stage.change;
      // A boss's ground is not pointed out as new ground is.
      if (kind === "ground") {
        return;
      }
      const district = DISTRICTS[block.zone];
      const cells = state.floorCells.filter((cell) => within(block, cell.x + stage.originX, cell.y + stage.originY));
      // A district opening the same wave keeps the frame's attention.
      if (!stage.opening) {
        const doors = block.doors.flatMap((door) => door.cut).map((cell) => ({ x: cell.x - stage.originX, y: cell.y - stage.originY }));
        state.newGround = { cells, district, until: state.time + DISTRICT_RULES.newGround, doors };
      }
      sim.emit(kind === "annex" ? "groundAnnexed" : "groundRecast", { district, block, cells });
    });
  });

  RC.sim.growthInternals = { compose, settledGround, overlaps, doorSites, settleDoors, dryWay, within };
})();
