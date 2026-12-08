(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { DISTRICTS } = RC.data.v3;

  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // Doors into a district are at least this many cells apart.
  const DOOR_SPACING = 4;

  // Districts (V3). The Foundry's three stages are v1's and are left alone. Each further district
  // adds one stage to the run's list: the map so far, the district's rectangle beside it, and
  // doors between the two. The stage carries the wave it opens at, and expandArena waits for it.
  // A stage's `zones` gives each cell's district (its index in DISTRICTS); v1's stages have none,
  // which means all Foundry.

  // An open hall: floor from wall to wall, a pillar every four cells with a few missing and a few
  // grown into short walls. Returns the cells of a width x height rectangle with a wall border.
  function quenchHall(rng, width, height) {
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
    return cells;
  }

  const GENERATORS = { quenchHall };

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

  function buildDistrictStage(sim, previous, district, zone) {
    const rng = sim.v3.rng;
    const place = layout(previous, district);
    const { width, height } = place;
    const cells = new Uint8Array(width * height);
    const zones = new Uint8Array(width * height);
    for (let y = 0; y < previous.height; y += 1) {
      for (let x = 0; x < previous.width; x += 1) {
        const to = (y + place.old.y) * width + x + place.old.x;
        cells[to] = previous.map.cells[y * previous.width + x];
        zones[to] = previous.zones ? previous.zones[y * previous.width + x] : 0;
      }
    }
    const hall = GENERATORS[district.id](rng, district.width, district.height);
    for (let y = 0; y < district.height; y += 1) {
      for (let x = 0; x < district.width; x += 1) {
        const to = (y + place.fresh.y) * width + x + place.fresh.x;
        cells[to] = hall[y * district.width + x];
        zones[to] = zone;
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
    wallOffUnreached(cells, width, height, { x: Math.floor(spawn.x), y: Math.floor(spawn.y) });
    return {
      map: { width, height, cells },
      zones,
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
      wave: district.wave,
      district: district.id,
      doors: doors.flatMap((door) => door.cut),
    };
  }

  // Called by setupRunArena once v1 has built the Foundry's stages.
  proto.appendDistrictStages = function () {
    if (!this.v3.districts) {
      return;
    }
    const stages = this.state.arenaStages;
    DISTRICTS.forEach((district, zone) => {
      if (district.wave) {
        stages.push(buildDistrictStage(this, stages[stages.length - 1], district, zone));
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

  RC.sim.wiring.push((sim) => {
    sim.state.zones = new Uint8Array(0);
    sim.on("arenaChanged", ({ reason }) => {
      if (reason !== "stage") {
        return;
      }
      const state = sim.state;
      const stage = state.arenaStages[state.arenaStageIndex];
      state.zones = stage.zones || new Uint8Array(stage.width * stage.height);
      if (stage.district) {
        const district = DISTRICTS.find((entry) => entry.id === stage.district);
        sim.emit("districtOpened", { district, first: sim.record(`district:${district.id}`) });
      }
    });
  });
})();
