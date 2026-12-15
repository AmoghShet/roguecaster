(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DISTRICTS, SLAG_FLOOR, ARRIVAL_RULES, LEARNED_GROUND, DISTRICT_RULES } = RC.data.v3;
  // How long a hostile stays slowed after its last step in slag: a little over a tick, so the
  // slow is continuous while it wades and gone as it steps out.
  const SLAG_WAKE = 0.1;

  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // Doors into a district are at least this many cells apart.
  const DOOR_SPACING = 4;

  // Districts (V3). The Foundry's three stages are v1's and are left alone. Each further district
  // adds `stages` stages to the run's list, one a wave from the wave it opens at: the map so far,
  // the district's rectangle beside it, and doors between the two. The rectangle is cast whole
  // and opened from the doors' side inward, a slice more each wave, as the Foundry grows; what
  // is not yet open stands as wall. A stage carries its wave, and expandArena waits for it.
  // A stage's `zones` gives each cell's district (its index in DISTRICTS); v1's stages have none,
  // which means all Foundry.

  // A generator returns { cells, slag } for a width x height rectangle with a wall border:
  // cells is 1 for floor, slag is 1 for floor that is slag (or null when it has none).

  // An open hall: floor from wall to wall, a pillar every four cells with a few missing and a few
  // grown into short walls.
  function quenchHall(rng, { width, height }) {
    const cells = new Uint8Array(width * height);
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        cells[y * width + x] = 1;
      }
    }
    for (let y = 3; y < height - 3; y += 4) {
      for (let x = 3; x < width - 3; x += 4) {
        if (rng.next() < 0.14) {
          continue;
        }
        cells[y * width + x] = 0;
        if (rng.next() < 0.28) {
          const [dx, dy] = rng.pick(CARDINALS);
          const length = rng.int(1, 2);
          for (let step = 1; step <= length; step += 1) {
            const wx = x + dx * step;
            const wy = y + dy * step;
            // The outermost ring of floor stays clear, so there is always a way round.
            if (wx > 1 && wy > 1 && wx < width - 2 && wy < height - 2) {
              cells[wy * width + wx] = 0;
            }
          }
        }
      }
    }
    return { cells, slag: null };
  }

  const SHORE = 3;
  // A lake of slag: a dry shore along the side it is entered from, dry platforms in rows and
  // columns, and causeways one cell wide between them. Every platform has a dry way to the shore
  // through its own column; the causeways across are there or not.
  function slagDeep(rng, { width, height, side }) {
    const cells = new Uint8Array(width * height);
    const slag = new Uint8Array(width * height);
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        cells[y * width + x] = 1;
        slag[y * width + x] = 1;
      }
    }
    // The lake, in its own frame: u runs along the shore, v away from it.
    const across = side === "north" || side === "south";
    const long = (across ? width : height) - 2;
    const deep = (across ? height : width) - 2 - SHORE;
    const cellAt = (u, v) => {
      const out = SHORE + v;
      const x = across ? 1 + u : side === "east" ? 1 + out : width - 2 - out;
      const y = across ? (side === "south" ? 1 + out : height - 2 - out) : 1 + u;
      return y * width + x;
    };
    const dry = (u, v) => {
      slag[cellAt(u, v)] = 0;
    };
    // Causeways are two cells wide: `along` says which way the causeway runs.
    const pave = (u, v, along) => {
      dry(u, v);
      if (along === "v" && u + 1 < long) {
        dry(u + 1, v);
      }
      if (along === "u" && v + 1 < deep) {
        dry(u, v + 1);
      }
    };
    for (let u = 0; u < long; u += 1) {
      for (let v = -SHORE; v < 0; v += 1) {
        dry(u, v);
      }
    }

    const columns = Math.max(2, Math.round(long / 8));
    const rows = Math.max(1, Math.round(deep / 7));
    const spanU = Math.floor(long / columns);
    const spanV = Math.floor(deep / rows);
    const platforms = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const w = rng.int(5, Math.max(5, spanU - 2));
        const h = rng.int(4, Math.max(4, spanV - 2));
        const u0 = column * spanU + rng.int(1, Math.max(1, spanU - w - 1));
        const v0 = row * spanV + rng.int(1, Math.max(1, spanV - h - 1));
        const platform = { row, column, u0, v0, w, h, midU: u0 + Math.floor(w / 2), midV: v0 + Math.floor(h / 2) };
        platforms.push(platform);
        for (let v = v0; v < v0 + h; v += 1) {
          for (let u = u0; u < u0 + w; u += 1) {
            dry(u, v);
          }
        }
      }
    }
    const find = (row, column) => platforms.find((platform) => platform.row === row && platform.column === column);
    for (const platform of platforms) {
      // Toward the shore: to the platform nearer it in the same column, or to the shore itself.
      const nearer = find(platform.row - 1, platform.column);
      for (let v = platform.v0 - 1; v >= (nearer ? nearer.midV : 0); v -= 1) {
        pave(platform.midU, v, "v");
      }
      if (nearer) {
        for (let u = Math.min(platform.midU, nearer.midU); u <= Math.max(platform.midU, nearer.midU); u += 1) {
          pave(u, nearer.midV, "u");
        }
      }
      // Across, to the next column, for most.
      const beside = find(platform.row, platform.column + 1);
      if (beside && rng.next() < 0.6) {
        for (let u = platform.u0 + platform.w; u <= beside.midU; u += 1) {
          pave(u, platform.midV, "u");
        }
        for (let v = Math.min(platform.midV, beside.midV); v <= Math.max(platform.midV, beside.midV); v += 1) {
          pave(beside.midU, v, "v");
        }
      }
    }
    // Cover: most platforms get a pillar on one corner, a corner no causeway comes in at.
    const isSlag = (u, v) => u >= 0 && v >= 0 && u < long && v < deep && slag[cellAt(u, v)] === 1;
    for (const { u0, v0, w, h } of platforms) {
      if (rng.next() >= 0.6) {
        continue;
      }
      const corners = rng.shuffle([[0, 0], [1, 0], [0, 1], [1, 1]]);
      const free = corners.find(([right, far]) => {
        const u = u0 + right * (w - 1);
        const v = v0 + far * (h - 1);
        return isSlag(u + (right ? 1 : -1), v) && isSlag(u, v + (far ? 1 : -1));
      });
      if (free) {
        cells[cellAt(u0 + free[0] * (w - 1), v0 + free[1] * (h - 1))] = 0;
      }
    }
    return { cells, slag };
  }

  const RING = 3;
  const CHAMBER = 4;
  const VAULT_FULL = 21;
  // A ring round the outside, a chamber in the middle, four spokes between them, and solid stone
  // in the quarters with a nook cut into some corners.
  function synodVault(rng, { width, height }) {
    const cells = new Uint8Array(width * height);
    const cx = Math.floor(width / 2);
    const cy = Math.floor(height / 2);
    // An annex is too small for the district's own ring and chamber.
    const small = Math.min(width, height) < VAULT_FULL;
    const ring = small ? 2 : RING;
    const chamber = small ? 1 : CHAMBER;
    const open = (x, y) => {
      cells[y * width + x] = 1;
    };
    const wall = (x, y) => {
      cells[y * width + x] = 0;
    };
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const edge = Math.min(x, y, width - 1 - x, height - 1 - y);
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        if (edge <= ring || (dx <= chamber && dy <= chamber && dx + dy <= chamber + 2)) {
          open(x, y);
        }
      }
    }
    // Spokes: two or three cells wide, each a little off the middle line or on it.
    for (const [sx, sy] of CARDINALS) {
      const wide = rng.int(2, 3);
      const offset = wide === 3 ? -1 : rng.int(-1, 0);
      const reach = (sx ? cx : cy) - ring;
      for (let step = chamber; step < reach; step += 1) {
        for (let lane = 0; lane < wide; lane += 1) {
          open(cx + sx * step + (sx ? 0 : offset + lane), cy + sy * step + (sy ? 0 : offset + lane));
        }
      }
    }
    // Nooks in the quarters, off the ring's corners.
    for (const qx of [-1, 1]) {
      for (const qy of [-1, 1]) {
        if (rng.next() < 0.7) {
          const w = rng.int(2, 3);
          const h = rng.int(2, 3);
          for (let j = 0; j < h; j += 1) {
            for (let i = 0; i < w; i += 1) {
              open(qx < 0 ? ring + 1 + i : width - ring - 2 - i, qy < 0 ? ring + 1 + j : height - ring - 2 - j);
            }
          }
        }
        // Pillars in the chamber, one toward each quarter.
        if (rng.next() < 0.75 && !small) {
          wall(cx + qx * 2, cy + qy * 2);
        }
      }
    }
    // Buttresses down the middle of the ring, clear of its corners and of the spokes' mouths.
    for (let along = ring + 3; along < Math.max(width, height) - ring - 3; along += 4) {
      for (const [x, y, middle] of [[along, 2, cx], [along, height - 3, cx], [2, along, cy], [width - 3, along, cy]]) {
        if (x < width - 1 && y < height - 1 && Math.abs(along - middle) > 3 && rng.next() < 0.55) {
          wall(x, y);
        }
      }
    }
    return { cells, slag: null };
  }

  const GENERATORS = { quenchHall, slagDeep, synodVault };

  // Where the old map and the new rectangle sit in the grid that holds both.
  function layout(previous, district) {
    const { side, width: dw, height: dh } = district;
    const across = side === "east" || side === "west";
    const width = across ? previous.width + dw : Math.max(previous.width, dw);
    const height = across ? Math.max(previous.height, dh) : previous.height + dh;
    const old = {
      x: side === "west" ? dw : across ? 0 : Math.floor((width - previous.width) / 2),
      y: side === "north" ? dh : across ? Math.floor((height - previous.height) / 2) : 0,
    };
    const fresh = {
      x: side === "east" ? previous.width : across ? 0 : Math.floor((width - dw) / 2),
      y: side === "south" ? previous.height : across ? Math.floor((height - dh) / 2) : 0,
    };
    return { width, height, old, fresh };
  }

  // Every pair of cells a door could be cut through: one in the old map's edge wall, one in the
  // district's, with floor behind each.
  function doorSites(cells, width, height, place, district) {
    const { side, width: dw, height: dh } = district;
    const floor = (x, y) => x >= 0 && y >= 0 && x < width && y < height && cells[y * width + x] === 1;
    const sites = [];
    if (side === "east" || side === "west") {
      const inner = side === "east" ? place.fresh.x - 1 : place.fresh.x + dw;
      const outer = side === "east" ? place.fresh.x : place.fresh.x + dw - 1;
      const step = side === "east" ? 1 : -1;
      for (let y = place.fresh.y + 1; y < place.fresh.y + dh - 1; y += 1) {
        if (floor(inner - step, y) && floor(outer + step, y)) {
          sites.push({ along: y, cut: [{ x: inner, y }, { x: outer, y }] });
        }
      }
    } else {
      const inner = side === "south" ? place.fresh.y - 1 : place.fresh.y + dh;
      const outer = side === "south" ? place.fresh.y : place.fresh.y + dh - 1;
      const step = side === "south" ? 1 : -1;
      for (let x = place.fresh.x + 1; x < place.fresh.x + dw - 1; x += 1) {
        if (floor(x, inner - step) && floor(x, outer + step)) {
          sites.push({ along: x, cut: [{ x, y: inner }, { x, y: outer }] });
        }
      }
    }
    return sites;
  }

  function wallOffUnreached(cells, width, height, from) {
    const reached = new Uint8Array(width * height);
    const queue = [from.x, from.y];
    reached[from.y * width + from.x] = 1;
    for (let at = 0; at < queue.length; at += 2) {
      for (const [dx, dy] of CARDINALS) {
        const x = queue[at] + dx;
        const y = queue[at + 1] + dy;
        if (x >= 0 && y >= 0 && x < width && y < height && cells[y * width + x] === 1 && !reached[y * width + x]) {
          reached[y * width + x] = 1;
          queue.push(x, y);
        }
      }
    }
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] === 1 && !reached[i]) {
        cells[i] = 0;
      }
    }
  }

  // The district's stages, first to last. The last is the whole district.
  function buildDistrictStages(sim, previous, district, zone) {
    const rng = sim.v3.rng;
    const { side } = district;
    const place = layout(previous, district);
    const { width, height } = place;
    const cells = new Uint8Array(width * height);
    const zones = new Uint8Array(width * height);
    const slag = new Uint8Array(width * height);
    for (let y = 0; y < previous.height; y += 1) {
      for (let x = 0; x < previous.width; x += 1) {
        const to = (y + place.old.y) * width + x + place.old.x;
        cells[to] = previous.map.cells[y * previous.width + x];
        zones[to] = previous.zones ? previous.zones[y * previous.width + x] : 0;
        slag[to] = previous.slag ? previous.slag[y * previous.width + x] : 0;
      }
    }
    const fresh = GENERATORS[district.id](rng, district);
    for (let y = 0; y < district.height; y += 1) {
      for (let x = 0; x < district.width; x += 1) {
        const to = (y + place.fresh.y) * width + x + place.fresh.x;
        cells[to] = fresh.cells[y * district.width + x];
        zones[to] = zone;
        slag[to] = fresh.slag ? fresh.slag[y * district.width + x] : 0;
      }
    }

    const sites = rng.shuffle(doorSites(cells, width, height, place, district));
    const doors = [];
    for (const site of sites) {
      if (doors.length >= district.doors) {
        break;
      }
      if (doors.every((door) => Math.abs(door.along - site.along) >= DOOR_SPACING)) {
        doors.push(site);
      }
    }
    if (!doors.length) {
      throw new Error(`No place for a door into ${district.id}.`);
    }
    for (const door of doors) {
      for (const cell of door.cut) {
        cells[cell.y * width + cell.x] = 1;
        zones[cell.y * width + cell.x] = zone;
      }
    }

    const shift = (point) => ({ x: point.x + place.old.x, y: point.y + place.old.y });
    const spawn = { x: previous.spawn.x + place.old.x, y: previous.spawn.y + place.old.y, angle: previous.spawn.angle };
    const start = { x: Math.floor(spawn.x), y: Math.floor(spawn.y) };
    wallOffUnreached(cells, width, height, start);
    for (let i = 0; i < slag.length; i += 1) {
      slag[i] &= cells[i];
    }
    const whole = {
      map: { width, height, cells },
      zones,
      slag,
      width,
      height,
      originX: previous.originX - place.old.x,
      originY: previous.originY - place.old.y,
      secretRoutes: previous.secretRoutes.map((route) => ({
        ...route,
        gate: shift(route.gate),
        cells: route.cells.map(shift),
        rewardCell: route.rewardCell ? shift(route.rewardCell) : null,
        opened: false,
      })),
      spawn,
      wave: district.wave + district.stages - 1,
      district: district.id,
      // Where the district lies in the Foundry's frame (grid cell + origin), which no stage moves.
      rect: { x: place.fresh.x + previous.originX - place.old.x, y: place.fresh.y + previous.originY - place.old.y, width: district.width, height: district.height },
      opening: district.stages === 1,
      doors: doors.flatMap((door) => door.cut),
    };

    // How far in from the side it is entered from a cell of the rectangle lies.
    const depth = side === "east" || side === "west" ? district.width : district.height;
    const inward = (x, y) => {
      const lx = x - place.fresh.x;
      const ly = y - place.fresh.y;
      return side === "east" ? lx : side === "west" ? district.width - 1 - lx : side === "south" ? ly : district.height - 1 - ly;
    };
    const stages = [];
    for (let step = 0; step < district.stages - 1; step += 1) {
      const open = Math.ceil(depth * (DISTRICT_RULES.firstShare + ((1 - DISTRICT_RULES.firstShare) * step) / (district.stages - 1)));
      const part = cells.slice();
      for (let y = place.fresh.y; y < place.fresh.y + district.height; y += 1) {
        for (let x = place.fresh.x; x < place.fresh.x + district.width; x += 1) {
          if (inward(x, y) >= open) {
            part[y * width + x] = 0;
          }
        }
      }
      // A nook whose only way in lies deeper stays shut until that opens.
      wallOffUnreached(part, width, height, start);
      stages.push({
        ...whole,
        map: { width, height, cells: part },
        slag: slag.map((flag, i) => flag & part[i]),
        secretRoutes: whole.secretRoutes.map((route) => ({ ...route })),
        wave: district.wave + step,
        opening: step === 0,
      });
    }
    stages.push(whole);
    return stages;
  }

  // Called by setupRunArena once v1 has built the Foundry's stages.
  proto.appendDistrictStages = function () {
    if (this.v3.classic) {
      return;
    }
    const stages = this.state.arenaStages;
    DISTRICTS.forEach((district, zone) => {
      if (district.wave) {
        stages.push(...buildDistrictStages(this, stages[stages.length - 1], district, zone));
      }
    });
  };

  // The district a point is in, as an index into DISTRICTS.
  proto.zoneAt = function (x, y) {
    const { zones, mapWidth, mapHeight } = this.state;
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    return cellX >= 0 && cellY >= 0 && cellX < mapWidth && cellY < mapHeight ? zones[cellY * mapWidth + cellX] : 0;
  };

  proto.isSlagCell = function (cellX, cellY) {
    const { slag, mapWidth, mapHeight } = this.state;
    return cellX >= 0 && cellY >= 0 && cellX < mapWidth && cellY < mapHeight && slag[cellY * mapWidth + cellX] === 1;
  };

  proto.isSlagAt = function (x, y) {
    return this.isSlagCell(Math.floor(x), Math.floor(y));
  };

  // Where a wave arrives, and where a twist marks its ground: floor within reach of the frame,
  // in whatever district that is. While the map is the Foundry alone it is small enough that
  // v1's own rule (anywhere on it) stands.
  proto.getArrivalCells = function () {
    const state = this.state;
    if (!state.arenaStages[state.arenaStageIndex].district) {
      return state.floorCells;
    }
    const { player } = state;
    return state.floorCells.filter((cell) => Math.hypot(cell.x + 0.5 - player.x, cell.y + 0.5 - player.y) <= ARRIVAL_RULES.reach);
  };

  // Whether a kill there may drop a field tool. Once there is somewhere else to fight, the
  // Foundry gives none: supplies are out in the districts.
  proto.dropsFieldTool = function (enemy) {
    const state = this.state;
    // A Mite carries nothing to drop (MITE_RULES).
    return enemy.type !== "mite" && (!state.arenaStages[state.arenaStageIndex].district || this.zoneAt(enemy.x, enemy.y) !== 0);
  };

  // Learned ground. state.learned:
  //   zone    the district the last wave was mostly fought in (an index into DISTRICTS), or null
  //   level   how many waves in a row before that were fought there too, 0..LEARNED_GROUND.maxLevel
  //   kills   this wave's kills by district
  //   live    the level bearing on the wave under way (the frame stood there when it was cast)
  //   fought  the district the wave just cleared was mostly fought in, or null: it shapes the
  //           refit that follows (DISTRICTS[n].refit)
  function createLearnedState() {
    return { zone: null, level: 0, kills: {}, live: 0, fought: null };
  }

  // Called when a wave is cleared: where it was fought.
  proto.settleLearnedGround = function () {
    const { learned } = this.state;
    const fought = Object.keys(learned.kills).sort((a, b) => learned.kills[b] - learned.kills[a] || (Number(a) === learned.zone ? -1 : 1))[0];
    learned.kills = {};
    learned.fought = fought === undefined ? null : Number(fought);
    if (fought === undefined) {
      return;
    }
    if (Number(fought) === learned.zone) {
      learned.level = Math.min(learned.level + 1, LEARNED_GROUND.maxLevel);
    } else {
      learned.zone = Number(fought);
      learned.level = 0;
    }
  };

  // What the ground the last wave was fought on does to the refit now open ({} for nothing).
  proto.getGroundRefit = function () {
    const { fought } = this.state.learned;
    return (fought !== null && DISTRICTS[fought].refit) || {};
  };

  // Called once v1 has drawn the refit's offers: ground that surfaces overclocked modules.
  proto.applyGroundToOffers = function () {
    const { MODULE_VARIANTS } = RC.data.modules;
    const overclocked = MODULE_VARIANTS.find((variant) => variant.id === "overclocked");
    const plain = this.state.intermissionChoices.filter((offer) => offer.kind === "module" && offer.variantId !== overclocked.id);
    for (const offer of this.v3.rng.shuffle(plain).slice(0, this.getGroundRefit().overclock || 0)) {
      offer.powerScale = overclocked.scale;
      offer.variantId = overclocked.id;
      offer.variantLabel = overclocked.label;
    }
  };

  // The level that would bear on a wave cast now: the frame is standing on learned ground.
  proto.getLearnedLevel = function () {
    const { learned, player } = this.state;
    return learned.level > 0 && this.zoneAt(player.x, player.y) === learned.zone ? learned.level : 0;
  };

  // Called from recomputePlayerStats, which runs as a refit is committed, before the wave is cast.
  proto.applyLearnedStats = function (stats) {
    stats.threatBudgetMultiplier *= 1 + LEARNED_GROUND.threat * this.getLearnedLevel();
  };

  // The same, less slag.
  proto.getArrivalDryCells = function () {
    return this.getArrivalCells().filter((cell) => !this.isSlagCell(cell.x, cell.y));
  };

  RC.sim.districtInternals = { GENERATORS, CARDINALS, DOOR_SPACING, wallOffUnreached };

  RC.sim.wiring.push((sim) => {
    sim.state.zones = new Uint8Array(0);
    sim.state.slag = new Uint8Array(0);
    // Seconds until slag next burns the frame, or null while it stands on none.
    sim.state.slagTimer = null;
    sim.state.learned = createLearnedState();
    sim.on("runReset", () => {
      sim.state.slagTimer = null;
      sim.state.learned = createLearnedState();
    });
    sim.on("waveStarted", () => {
      sim.state.learned.live = sim.getLearnedLevel();
    });
    // Counted only once there is more than one district to fight in.
    sim.on("enemyKilled", ({ enemy }) => {
      const state = sim.state;
      if (state.arenaStages[state.arenaStageIndex].district) {
        const zone = sim.zoneAt(enemy.x, enemy.y);
        state.learned.kills[zone] = (state.learned.kills[zone] || 0) + 1;
      }
    });
    // state.newGround: floor that has just opened, pointed out for a while:
    //   cells, district, until (game time), doors (the cells to make for, when a district or an
    //   annex has just opened; none where ground only widened)
    sim.state.newGround = null;
    sim.on("runReset", () => {
      sim.state.newGround = null;
    });
    sim.on("arenaChanged", ({ reason }) => {
      const state = sim.state;
      const stage = state.arenaStages[state.arenaStageIndex];
      if (reason === "stage") {
        state.zones = stage.zones || new Uint8Array(stage.width * stage.height);
        state.slag = stage.slag || new Uint8Array(stage.width * stage.height);
      }
      // What is new is the floor that the stage before had as wall. The two may be different
      // grids, so cells are matched by where they lie in the Foundry's frame.
      const before = state.arenaStages[state.arenaStageIndex - 1];
      const wasFloor = (cell) => {
        const x = cell.x + stage.originX - before.originX;
        const y = cell.y + stage.originY - before.originY;
        return x >= 0 && y >= 0 && x < before.width && y < before.height && before.map.cells[y * before.width + x] === 1;
      };
      // The Foundry growing, as it does in a descent's first waves.
      if (reason === "stage" && before && !stage.district && !sim.v3.classic) {
        state.newGround = { cells: state.floorCells.filter((cell) => !wasFloor(cell)), district: DISTRICTS[0], until: state.time + DISTRICT_RULES.foundryGrown, doors: [] };
      }
      // A stage with annexes on it (sim/annexes.js) says whether the district under it moved on.
      if (reason === "stage" && stage.district && (stage.base ? stage.sliced : true)) {
        const zone = DISTRICTS.findIndex((entry) => entry.id === stage.district);
        const { rect } = stage;
        const cells = state.floorCells.filter((cell) => {
          const x = cell.x + stage.originX;
          const y = cell.y + stage.originY;
          const inDistrict = x >= rect.x && y >= rect.y && x < rect.x + rect.width && y < rect.y + rect.height;
          return inDistrict && state.zones[cell.y * state.mapWidth + cell.x] === zone && !wasFloor(cell);
        });
        state.newGround = { cells, district: DISTRICTS[zone], until: state.time + DISTRICT_RULES.newGround, doors: stage.opening ? stage.doors : [] };
        if (!stage.opening && cells.length) {
          sim.emit("districtWidened", { district: DISTRICTS[zone], cells });
        }
      }
      if (reason === "stage" && stage.opening) {
        const district = DISTRICTS.find((entry) => entry.id === stage.district);
        sim.emit("districtOpened", { district, first: sim.record(`district:${stage.district}`) });
      }
    });
    sim.on("tick", ({ dt }) => {
      const state = sim.state;
      const { player } = state;
      if (state.newGround && state.time >= state.newGround.until) {
        state.newGround = null;
      }
      // Hostiles wade slag slowly; it does not burn them.
      for (const enemy of state.enemies) {
        if (sim.isSlagAt(enemy.x, enemy.y)) {
          enemy.slowFactor = enemy.slowUntil > state.time ? Math.min(enemy.slowFactor, SLAG_FLOOR.hostileSlow) : SLAG_FLOOR.hostileSlow;
          enemy.slowUntil = Math.max(enemy.slowUntil, state.time + SLAG_WAKE);
        }
      }
      if (!sim.isSlagAt(player.x, player.y)) {
        state.slagTimer = null;
        return;
      }
      state.slagTimer = state.slagTimer === null ? SLAG_FLOOR.grace : state.slagTimer - dt;
      if (state.slagTimer <= 0) {
        state.slagTimer += SLAG_FLOOR.interval;
        sim.damagePlayer(SLAG_FLOOR.damage, { kind: "slagFloor", x: player.x, y: player.y });
      }
    });
  });
})();
