(function () {
  "use strict";
  const RC = globalThis.RC;
  const grid = RC.core.grid;
  const { clamp, distance, normalizeAngle } = RC.core.math;
  const { PLAYER_RADIUS, TUNING } = RC.data.constants;
  const { STATUS } = RC.data.copy;
  const proto = RC.sim.proto;

  // Transcribed from v1 game.js 1615-1710 (map helpers), 1712-2404 (generation), 2910-3048 (stages
  // and secrets). Generation works on v1's row arrays (map[y][x]); everything stored in sim state
  // is a core grid.
  const SECRET_BURST_COLOR = "#ffd166";
  const ROOM_KINDS = ["chamber", "gallery", "cross", "split", "pillars", "dogleg"];
  const CARDINALS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const OPEN_START = 2;

  // Shuffles mutate their input, so every shuffle gets its own copy: a shared array would carry
  // its order from one arena to the next and break seed reproducibility.
  function cardinalList() {
    return CARDINALS.map((direction) => [...direction]);
  }

  proto.isInsideMap = function (x, y) {
    return grid.isInside(this.state.map, x, y);
  };

  proto.isWallAt = function (x, y) {
    return grid.isWallAt(this.state.map, x, y);
  };

  proto.isFloorCell = function (x, y) {
    return grid.isFloorCell(this.state.map, x, y);
  };

  proto.canOccupyPoint = function (x, y, radius) {
    return grid.canOccupyPoint(this.state.map, x, y, radius);
  };

  proto.findNearestOpenPoint = function (x, y, radius, maxRing = 5) {
    if (this.canOccupyPoint(x, y, radius)) {
      return { x, y };
    }

    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    let best = null;

    for (let ring = 0; ring <= maxRing; ring += 1) {
      for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
        for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
          const sampleX = cellX + offsetX;
          const sampleY = cellY + offsetY;
          if (!this.isFloorCell(sampleX, sampleY)) {
            continue;
          }
          const candidateX = sampleX + 0.5;
          const candidateY = sampleY + 0.5;
          if (!this.canOccupyPoint(candidateX, candidateY, radius)) {
            continue;
          }
          const candidateDistance = distance(x, y, candidateX, candidateY);
          if (!best || candidateDistance < best.distance) {
            best = { x: candidateX, y: candidateY, distance: candidateDistance };
          }
        }
      }
      if (best) {
        return best;
      }
    }

    return null;
  };

  proto.unstickEntity = function (entity, radius) {
    if (this.canOccupyPoint(entity.x, entity.y, radius)) {
      return false;
    }
    const rescuePoint = this.findNearestOpenPoint(entity.x, entity.y, radius, TUNING.player.unstickMaxRing);
    if (!rescuePoint) {
      let fallback = null;
      for (const cell of this.state.floorCells) {
        const candidateX = cell.x + 0.5;
        const candidateY = cell.y + 0.5;
        if (!this.canOccupyPoint(candidateX, candidateY, radius)) {
          continue;
        }
        const candidateDistance = distance(entity.x, entity.y, candidateX, candidateY);
        if (!fallback || candidateDistance < fallback.distance) {
          fallback = { x: candidateX, y: candidateY, distance: candidateDistance };
        }
      }
      if (!fallback) {
        return false;
      }
      entity.x = fallback.x;
      entity.y = fallback.y;
      return true;
    }
    entity.x = rescuePoint.x;
    entity.y = rescuePoint.y;
    return true;
  };

  function oddChoices(max) {
    return [3, 5, 7, 9].filter((value) => value <= max);
  }

  function randomOddBetween(sim, min, max) {
    const values = [];
    for (let value = min; value <= max; value += 1) {
      if (value % 2 === 1) {
        values.push(value);
      }
    }
    return values.length ? sim.pick(values) : min;
  }

  function collectFloorCells(map) {
    const cells = [];
    for (let y = 0; y < map.length; y += 1) {
      for (let x = 0; x < map[0].length; x += 1) {
        if (map[y][x] === 1) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }

  function collectGridFloorCells(map) {
    const cells = [];
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        if (map.cells[y * map.width + x] === 1) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }

  function gridFromNumberRows(rows) {
    const out = grid.createGrid(rows[0].length, rows.length);
    rows.forEach((row, y) => out.cells.set(row, y * out.width));
    return out;
  }

  function carveLoops(sim, map, width, height, attempts) {
    for (let i = 0; i < attempts; i += 1) {
      const x = sim.randInt(1, width - 2);
      const y = sim.randInt(1, height - 2);
      if (map[y][x] !== 0) {
        continue;
      }
      const leftRight = x > 0 && x < width - 1 && map[y][x - 1] === 1 && map[y][x + 1] === 1;
      const upDown = y > 0 && y < height - 1 && map[y - 1][x] === 1 && map[y + 1][x] === 1;
      if (leftRight || upDown) {
        map[y][x] = 1;
      }
    }
  }

  function cellKey(x, y) {
    return `${x},${y}`;
  }

  function countCardinalFloors(map, x, y) {
    let count = 0;
    for (const [dx, dy] of CARDINALS) {
      const nextX = x + dx;
      const nextY = y + dy;
      if (nextX >= 0 && nextY >= 0 && nextY < map.length && nextX < map[0].length && map[nextY][nextX] === 1) {
        count += 1;
      }
    }
    return count;
  }

  function rotateStamp(stamp, quarterTurns) {
    let width = stamp.width;
    let height = stamp.height;
    let cells = stamp.cells.map((cell) => ({ ...cell }));

    for (let turn = 0; turn < quarterTurns; turn += 1) {
      const nextWidth = height;
      const nextHeight = width;
      cells = cells.map((cell) => ({
        x: nextWidth - 1 - cell.y,
        y: cell.x,
      }));
      width = nextWidth;
      height = nextHeight;
    }

    return { width, height, cells };
  }

  function rectCells(width, height, predicate = () => true) {
    const cells = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (predicate(x, y, width, height)) {
          cells.push({ x, y });
        }
      }
    }
    return { width, height, cells };
  }

  function buildRoomStamp(sim, kind) {
    switch (kind) {
      case "gallery": {
        const width = sim.pick([9, 11, 13]);
        const height = sim.pick([3, 5]);
        return rotateStamp(rectCells(width, height), sim.randInt(0, 1));
      }
      case "cross": {
        const size = sim.pick([7, 9]);
        const mid = Math.floor(size / 2);
        return rectCells(size, size, (x, y) => Math.abs(x - mid) <= 1 || Math.abs(y - mid) <= 1);
      }
      case "split": {
        const width = sim.pick([7, 9]);
        const height = sim.pick([7, 9]);
        const midX = Math.floor(width / 2);
        const gapY = sim.pick([1, height - 2]);
        return rotateStamp(
          rectCells(width, height, (x, y) => !(x === midX && y !== gapY)),
          sim.randInt(0, 1),
        );
      }
      case "pillars": {
        const width = sim.pick([7, 9]);
        const height = sim.pick([7, 9]);
        const pillarY = Math.floor(height / 2);
        const leftPillarX = Math.max(2, Math.floor(width * 0.3));
        const rightPillarX = Math.min(width - 3, Math.ceil(width * 0.7));
        return rectCells(width, height, (x, y) => !(y === pillarY && (x === leftPillarX || x === rightPillarX)));
      }
      case "dogleg": {
        const width = sim.pick([7, 9]);
        const height = sim.pick([7, 9]);
        const thickness = 3;
        return rotateStamp(
          rectCells(width, height, (x, y) => x < thickness || y >= height - thickness),
          sim.randInt(0, 3),
        );
      }
      case "chamber": {
        const width = sim.pick(oddChoices(9));
        const height = sim.pick(oddChoices(9));
        return rectCells(width, height);
      }
      default:
        throw new Error(`Unknown room stamp kind "${kind}".`);
    }
  }

  function stampFits(map, reserved, stamp, originX, originY, margin = 1) {
    const width = map[0].length;
    const height = map.length;
    for (let y = originY - margin; y < originY + stamp.height + margin; y += 1) {
      for (let x = originX - margin; x < originX + stamp.width + margin; x += 1) {
        if (x <= 0 || y <= 0 || x >= width - 1 || y >= height - 1) {
          return false;
        }
        if (reserved.has(cellKey(x, y))) {
          return false;
        }
      }
    }

    for (const cell of stamp.cells) {
      const worldX = originX + cell.x;
      const worldY = originY + cell.y;
      if (worldX <= 0 || worldY <= 0 || worldX >= width - 1 || worldY >= height - 1) {
        return false;
      }
      if (map[worldY][worldX] === 1) {
        return false;
      }
    }

    return true;
  }

  function reserveArea(reserved, x, y, width, height, margin = 1) {
    for (let yy = y - margin; yy < y + height + margin; yy += 1) {
      for (let xx = x - margin; xx < x + width + margin; xx += 1) {
        reserved.add(cellKey(xx, yy));
      }
    }
  }

  function reserveCells(reserved, cells, margin = 1) {
    for (const cell of cells) {
      for (let yy = cell.y - margin; yy <= cell.y + margin; yy += 1) {
        for (let xx = cell.x - margin; xx <= cell.x + margin; xx += 1) {
          reserved.add(cellKey(xx, yy));
        }
      }
    }
  }

  function carveStamp(map, stamp, originX, originY) {
    for (const cell of stamp.cells) {
      map[originY + cell.y][originX + cell.x] = 1;
    }
  }

  function getRoomDoorCandidates(sim, room) {
    const candidates = [];
    const localSet = room.localSet;

    const pushCandidate = (insideX, insideY, dx, dy) => {
      if (!localSet.has(cellKey(insideX - room.x, insideY - room.y))) {
        return;
      }
      candidates.push({
        x: insideX + dx,
        y: insideY + dy,
        dx,
        dy,
      });
    };

    for (let x = room.x + 1; x < room.x + room.width - 1; x += 2) {
      pushCandidate(x, room.y, 0, -1);
      pushCandidate(x, room.y + room.height - 1, 0, 1);
    }
    for (let y = room.y + 1; y < room.y + room.height - 1; y += 2) {
      pushCandidate(room.x, y, -1, 0);
      pushCandidate(room.x + room.width - 1, y, 1, 0);
    }

    return sim.shuffle(candidates);
  }

  function openRoomDoors(sim, map, room, doorwayCount) {
    let opened = 0;
    for (const candidate of getRoomDoorCandidates(sim, room)) {
      const beyondX = candidate.x + candidate.dx;
      const beyondY = candidate.y + candidate.dy;
      if (
        candidate.x <= 0 ||
        candidate.y <= 0 ||
        candidate.x >= map[0].length - 1 ||
        candidate.y >= map.length - 1
      ) {
        continue;
      }
      if (map[candidate.y][candidate.x] === 1) {
        continue;
      }

      map[candidate.y][candidate.x] = 1;
      if (
        beyondX > 0 &&
        beyondY > 0 &&
        beyondX < map[0].length - 1 &&
        beyondY < map.length - 1 &&
        map[beyondY][beyondX] === 0 &&
        ((candidate.dx !== 0 && beyondX % 2 === 1) || (candidate.dy !== 0 && beyondY % 2 === 1))
      ) {
        map[beyondY][beyondX] = 1;
      }
      opened += 1;
      if (opened >= doorwayCount) {
        break;
      }
    }
  }

  function pickSpawnCell(sim, map, floors, width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const sorted = [...floors].sort((a, b) => {
      const distanceDelta =
        distance(a.x + 0.5, a.y + 0.5, centerX, centerY) - distance(b.x + 0.5, b.y + 0.5, centerX, centerY);
      if (Math.abs(distanceDelta) > 0.001) {
        return distanceDelta;
      }
      return countCardinalFloors(map, b.x, b.y) - countCardinalFloors(map, a.x, a.y);
    });
    return sim.pick(sorted.slice(0, Math.max(8, Math.floor(sorted.length * 0.12))));
  }

  function buildBaseArenaMap(sim, width, height) {
    const map = Array.from({ length: height }, () => Array(width).fill(0));
    const reserved = new Set();
    const rooms = [];
    const roomCount = 5 + Math.floor((width - 25) / 4) + sim.randInt(0, 2);

    for (let attempt = 0; attempt < 140 && rooms.length < roomCount; attempt += 1) {
      const stamp = buildRoomStamp(sim, sim.pick(ROOM_KINDS));
      const originX = randomOddBetween(sim, 1, width - stamp.width - 2);
      const originY = randomOddBetween(sim, 1, height - stamp.height - 2);
      if (!stampFits(map, reserved, stamp, originX, originY)) {
        continue;
      }

      carveStamp(map, stamp, originX, originY);
      reserveArea(reserved, originX, originY, stamp.width, stamp.height);
      rooms.push({
        x: originX,
        y: originY,
        width: stamp.width,
        height: stamp.height,
        localSet: new Set(stamp.cells.map((cell) => cellKey(cell.x, cell.y))),
      });
    }

    function inBounds(x, y) {
      return x > 0 && y > 0 && x < width - 1 && y < height - 1;
    }

    function carveMaze(startX, startY) {
      map[startY][startX] = 1;
      const directions = sim.shuffle([
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
      ]);
      for (const [dx, dy] of directions) {
        const nextX = startX + dx;
        const nextY = startY + dy;
        if (!inBounds(nextX, nextY) || map[nextY][nextX] === 1) {
          continue;
        }
        map[startY + dy / 2][startX + dx / 2] = 1;
        carveMaze(nextX, nextY);
      }
    }

    for (let y = 1; y < height - 1; y += 2) {
      for (let x = 1; x < width - 1; x += 2) {
        if (map[y][x] === 0) {
          carveMaze(x, y);
        }
      }
    }

    for (const room of rooms) {
      openRoomDoors(sim, map, room, 2 + sim.randInt(0, 1));
    }

    carveLoops(sim, map, width, height, Math.floor(width * height * 0.06));

    return map;
  }

  // options: { kinds, short, rewardType, label, id }, all supplied by createArena.
  function planHiddenBranch(sim, map, reserved, origins, options) {
    const width = map[0].length;
    const height = map.length;

    for (const origin of sim.shuffle([...origins])) {
      for (const [dx, dy] of sim.shuffle(cardinalList())) {
        const gateX = origin.x + dx;
        const gateY = origin.y + dy;
        if (gateX <= 0 || gateY <= 0 || gateX >= width - 1 || gateY >= height - 1) {
          continue;
        }
        if (map[gateY][gateX] !== 0 || reserved.has(cellKey(gateX, gateY))) {
          continue;
        }

        const corridorLength = options.short ? sim.randInt(1, 2) : sim.randInt(2, 3);
        const corridorCells = [];
        let valid = true;
        for (let step = 1; step <= corridorLength; step += 1) {
          const cellX = origin.x + dx * step;
          const cellY = origin.y + dy * step;
          if (
            cellX <= 0 ||
            cellY <= 0 ||
            cellX >= width - 1 ||
            cellY >= height - 1 ||
            map[cellY][cellX] !== 0 ||
            reserved.has(cellKey(cellX, cellY))
          ) {
            valid = false;
            break;
          }
          corridorCells.push({ x: cellX, y: cellY });
        }
        if (!valid) {
          continue;
        }

        const stamp = buildRoomStamp(sim, sim.pick(options.kinds));
        const originRoomX =
          dx !== 0
            ? origin.x + dx * (corridorLength + 1) + (dx > 0 ? 0 : -stamp.width + 1)
            : origin.x - Math.floor(stamp.width / 2);
        const originRoomY =
          dy !== 0
            ? origin.y + dy * (corridorLength + 1) + (dy > 0 ? 0 : -stamp.height + 1)
            : origin.y - Math.floor(stamp.height / 2);

        if (!stampFits(map, reserved, stamp, originRoomX, originRoomY, 1)) {
          continue;
        }

        const roomCells = stamp.cells.map((cell) => ({
          x: originRoomX + cell.x,
          y: originRoomY + cell.y,
        }));
        const allCells = [...corridorCells, ...roomCells];
        reserveCells(reserved, allCells, 1);

        const roomCenterX = originRoomX + stamp.width / 2;
        const roomCenterY = originRoomY + stamp.height / 2;
        const rewardCell = [...roomCells].sort(
          (a, b) =>
            distance(a.x + 0.5, a.y + 0.5, roomCenterX, roomCenterY) -
            distance(b.x + 0.5, b.y + 0.5, roomCenterX, roomCenterY),
        )[0];

        return {
          gate: { x: gateX, y: gateY },
          cells: allCells,
          rewardCell,
          rewardType: options.rewardType,
          label: options.label,
          id: options.id,
          opened: false,
        };
      }
    }

    return null;
  }

  function planSecretShortcut(sim, map, reserved, floors, spawnCell) {
    const minDistance = Math.max(6, Math.floor(Math.min(map.length, map[0].length) * 0.22));
    for (const origin of sim.shuffle([...floors])) {
      if (distance(origin.x, origin.y, spawnCell.x, spawnCell.y) < minDistance) {
        continue;
      }
      for (const [dx, dy] of sim.shuffle(cardinalList())) {
        const gateX = origin.x + dx;
        const gateY = origin.y + dy;
        const otherX = origin.x + dx * 2;
        const otherY = origin.y + dy * 2;
        if (
          gateX <= 0 ||
          gateY <= 0 ||
          otherX <= 0 ||
          otherY <= 0 ||
          gateX >= map[0].length - 1 ||
          gateY >= map.length - 1 ||
          otherX >= map[0].length - 1 ||
          otherY >= map.length - 1
        ) {
          continue;
        }
        if (map[gateY][gateX] !== 0 || map[otherY][otherX] !== 1 || reserved.has(cellKey(gateX, gateY))) {
          continue;
        }
        reserveCells(reserved, [{ x: gateX, y: gateY }], 1);
        return {
          gate: { x: gateX, y: gateY },
          cells: [{ x: gateX, y: gateY }],
          rewardCell: null,
          rewardType: null,
          label: "shortcut",
          id: null,
          opened: false,
        };
      }
    }

    return null;
  }

  function isWithinStageBounds(cell, originX, originY, size) {
    return cell.x >= originX && cell.y >= originY && cell.x < originX + size && cell.y < originY + size;
  }

  function collectConnectedStageCells(map, startX, startY) {
    if (!map[startY] || map[startY][startX] !== 1) {
      return new Set();
    }

    const visited = new Set([cellKey(startX, startY)]);
    const queue = [{ x: startX, y: startY }];

    while (queue.length) {
      const current = queue.shift();
      for (const [dx, dy] of CARDINALS) {
        const nextX = current.x + dx;
        const nextY = current.y + dy;
        if (nextX < 0 || nextY < 0 || nextY >= map.length || nextX >= map[0].length || map[nextY][nextX] !== 1) {
          continue;
        }
        const key = cellKey(nextX, nextY);
        if (visited.has(key)) {
          continue;
        }
        visited.add(key);
        queue.push({ x: nextX, y: nextY });
      }
    }

    return visited;
  }

  function gateTouchesReachableFloor(map, gateX, gateY, reachable) {
    for (const [dx, dy] of CARDINALS) {
      const nextX = gateX + dx;
      const nextY = gateY + dy;
      if (nextX < 0 || nextY < 0 || nextY >= map.length || nextX >= map[0].length) {
        continue;
      }
      if (map[nextY][nextX] === 1 && reachable.has(cellKey(nextX, nextY))) {
        return true;
      }
    }
    return false;
  }

  function longestRun(map, x, y, drawn) {
    let best = null;
    for (const [dx, dy] of CARDINALS) {
      let run = 0;
      while (map[y + dy * (run + 1)]?.[x + dx * (run + 1)] === 1) {
        run += 1;
      }
      const angle = Math.atan2(dy, dx);
      const turn = Math.abs(normalizeAngle(angle - drawn));
      if (!best || run > best.run || (run === best.run && turn < best.turn)) {
        best = { run, angle, turn };
      }
    }
    return best;
  }

  // V3: the frame starts in the nearest cell to its drawn one with OPEN_START cells of floor
  // straight ahead, looking down that cell's longest run (equal runs: the one nearer the drawn
  // way). v1 started it in the drawn cell facing the drawn way, a wall within a cell in four runs
  // of ten. `reachable` is in the order the search from the drawn cell found it, nearest first.
  function openStart(map, reachable, drawn) {
    for (const key of reachable) {
      const [x, y] = key.split(",").map(Number);
      const view = longestRun(map, x, y, drawn);
      if (view.run >= OPEN_START) {
        return { x: x + 0.5, y: y + 0.5, angle: view.angle };
      }
    }
    throw new Error(`No cell of this stage has ${OPEN_START} cells of floor straight ahead of it.`);
  }

  // A stage before the last is a window cut out of the full map, so it can have floor cells on
  // its outer edge; the map helpers treat everything outside as wall.
  function buildArenaStage(sim, fullMap, size, spawnCell, secretRoutes) {
    const fullWidth = fullMap[0].length;
    const fullHeight = fullMap.length;
    // V3: a stage is the middle of the maze, so each grows by the same on every side. v1 centred
    // it on the spawn and stopped it at the maze's edge, so most stages grew on one side only.
    const centred = !sim.v3.classic;
    const originX = centred ? (fullWidth - size) / 2 : clamp(Math.floor(spawnCell.x - size / 2), 0, fullWidth - size);
    const originY = centred ? (fullHeight - size) / 2 : clamp(Math.floor(spawnCell.y - size / 2), 0, fullHeight - size);
    const map = Array.from({ length: size }, (_, rowIndex) =>
      fullMap[originY + rowIndex].slice(originX, originX + size),
    );
    const localSpawnX = spawnCell.x - originX;
    const localSpawnY = spawnCell.y - originY;
    const reachable = collectConnectedStageCells(map, localSpawnX, localSpawnY);

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (map[y][x] === 1 && !reachable.has(cellKey(x, y))) {
          map[y][x] = 0;
        }
      }
    }

    // Drawn for every stage; only stage 0's angle is ever applied.
    const drawn = sim.rand(-Math.PI, Math.PI);
    const stageRoutes = secretRoutes
      .filter(
        (route) =>
          isWithinStageBounds(route.gate, originX, originY, size) &&
          route.cells.every((cell) => isWithinStageBounds(cell, originX, originY, size)) &&
          (!route.rewardCell || isWithinStageBounds(route.rewardCell, originX, originY, size)) &&
          gateTouchesReachableFloor(map, route.gate.x - originX, route.gate.y - originY, reachable),
      )
      .map((route) => ({
        ...route,
        gate: { x: route.gate.x - originX, y: route.gate.y - originY },
        cells: route.cells.map((cell) => ({ x: cell.x - originX, y: cell.y - originY })),
        rewardCell: route.rewardCell
          ? { x: route.rewardCell.x - originX, y: route.rewardCell.y - originY }
          : null,
        opened: false,
      }));

    return {
      map: gridFromNumberRows(map),
      width: size,
      height: size,
      originX,
      originY,
      secretRoutes: stageRoutes,
      spawn: sim.v3.classic
        ? { x: localSpawnX + 0.5, y: localSpawnY + 0.5, angle: drawn }
        : openStart(map, reachable, drawn),
    };
  }

  proto.createArena = function (seed) {
    const initialSize = clamp(25 + Math.floor(seed / 2) * 2, 25, 31);
    const finalSize = clamp(initialSize + 8, initialSize, 39);
    const map = buildBaseArenaMap(this, finalSize, finalSize);
    const floors = collectFloorCells(map);
    const spawnCell = pickSpawnCell(this, map, floors, finalSize, finalSize);
    const hiddenReserved = new Set();
    const sideOrigins = floors.filter((cell) => countCardinalFloors(map, cell.x, cell.y) <= 3);
    let routeId = 1;
    const secretRoutes = [];

    const nearSecret = planHiddenBranch(this, map, hiddenReserved, sideOrigins, {
      kinds: ["chamber", "pillars", "dogleg"],
      short: true,
      rewardType: this.randomPickupType(),
      label: "cache",
      id: routeId++,
    });
    if (nearSecret) {
      secretRoutes.push(nearSecret);
    }

    const farOrigins = floors.filter(
      (cell) => distance(cell.x, cell.y, spawnCell.x, spawnCell.y) > Math.max(5, finalSize * 0.22),
    );
    const farSecret = planHiddenBranch(this, map, hiddenReserved, farOrigins.length ? farOrigins : sideOrigins, {
      kinds: ["gallery", "pillars", "chamber"],
      short: false,
      rewardType: this.randomPickupType(),
      label: "cache",
      id: routeId++,
    });
    if (farSecret) {
      secretRoutes.push(farSecret);
    }

    const secretShortcut = planSecretShortcut(this, map, hiddenReserved, floors, spawnCell);
    if (secretShortcut) {
      secretShortcut.id = routeId++;
      secretRoutes.push(secretShortcut);
    }

    const stageSizes = [];
    for (let size = initialSize; size <= finalSize; size += 4) {
      stageSizes.push(size);
    }

    const stages = stageSizes.map((size) => buildArenaStage(this, map, size, spawnCell, secretRoutes));

    return { stages };
  };

  proto.refreshFloorCells = function () {
    // V3: floor in a boss's ground whose door is shut is not floor a wave may use (sim/grounds.js).
    const cells = collectGridFloorCells(this.state.map);
    this.state.floorCells = this.state.grounds.some((ground) => ground.shut) ? cells.filter((cell) => !this.inShutGround(cell.x, cell.y)) : cells;
  };

  proto.carveArenaCells = function (cells) {
    const map = this.state.map;
    let changed = false;
    for (const cell of cells) {
      if (!grid.isInside(map, cell.x, cell.y)) {
        continue;
      }
      const index = cell.y * map.width + cell.x;
      if (map.cells[index] !== 1) {
        map.cells[index] = 1;
        changed = true;
      }
    }
    if (changed) {
      this.refreshFloorCells();
    }
    return changed;
  };

  proto.openHiddenRoute = function (route, announceText = "", spawnReward = true) {
    if (!route || route.opened) {
      return false;
    }
    const changed = this.carveArenaCells(route.cells);
    route.opened = true;
    this.state.openedSecretRouteIds.add(route.id);
    if (spawnReward && route.rewardCell && route.rewardType) {
      this.spawnPickup(route.rewardCell.x + 0.5, route.rewardCell.y + 0.5, route.rewardType);
    }
    if (changed) {
      this.rebuildFlowField();
      this.emit("arenaChanged", { reason: "secret", offsetX: 0, offsetY: 0 });
    }
    if (announceText) {
      this.updateStatus(announceText);
    }
    return changed;
  };

  proto.revealSecretRoute = function (cellX, cellY) {
    // V3: a hidden boss's gate opens as a secret wall does (sim/grounds.js).
    const ground = this.groundGateAt(cellX, cellY);
    if (ground) {
      this.shutGround(ground, false);
      this.updateStatus(RC.data.bosses.BOSS_COPY.gate);
      this.createBurst(cellX + 0.5, cellY + 0.5, SECRET_BURST_COLOR, 9);
      return true;
    }
    const route = this.state.secretRoutes.find(
      (entry) => !entry.opened && entry.gate.x === cellX && entry.gate.y === cellY,
    );
    if (!route) {
      return false;
    }
    this.openHiddenRoute(route, route.label === "shortcut" ? STATUS.secretShortcut : STATUS.secretCache);
    this.createBurst(cellX + 0.5, cellY + 0.5, SECRET_BURST_COLOR, route.label === "shortcut" ? 6 : 9);
    return true;
  };

  proto.isHiddenSecretGate = function (cellX, cellY) {
    return Boolean(this.groundGateAt(cellX, cellY)) || this.state.secretRoutes.some(
      (entry) => !entry.opened && entry.gate.x === cellX && entry.gate.y === cellY,
    );
  };

  proto.applyArenaStage = function (stageIndex, preservePositions = false) {
    const state = this.state;
    const stage = state.arenaStages[stageIndex];
    if (!stage) {
      throw new Error(`Arena stage ${stageIndex} does not exist.`);
    }

    const offsetX = preservePositions ? state.arenaOriginX - stage.originX : 0;
    const offsetY = preservePositions ? state.arenaOriginY - stage.originY : 0;

    state.map = { width: stage.map.width, height: stage.map.height, cells: new Uint8Array(stage.map.cells) };
    state.mapWidth = stage.width;
    state.mapHeight = stage.height;
    state.arenaOriginX = stage.originX;
    state.arenaOriginY = stage.originY;
    state.arenaStageIndex = stageIndex;
    this.refreshFloorCells();
    state.secretRoutes = stage.secretRoutes.map((route) => ({
      ...route,
      gate: { ...route.gate },
      cells: route.cells.map((cell) => ({ ...cell })),
      rewardCell: route.rewardCell ? { ...route.rewardCell } : null,
      opened: state.openedSecretRouteIds.has(route.id),
    }));

    for (const route of state.secretRoutes) {
      if (route.opened) {
        this.carveArenaCells(route.cells);
      }
    }

    if (preservePositions) {
      state.player.x += offsetX;
      state.player.y += offsetY;
      for (const pickup of state.pickups) {
        pickup.x += offsetX;
        pickup.y += offsetY;
      }
    } else {
      state.player.x = stage.spawn.x;
      state.player.y = stage.spawn.y;
      state.player.angle = stage.spawn.angle;
    }

    this.unstickEntity(state.player, PLAYER_RADIUS);
    state.pickups = state.pickups.filter(
      (pickup) =>
        pickup.x >= 0 &&
        pickup.y >= 0 &&
        pickup.x < state.mapWidth &&
        pickup.y < state.mapHeight &&
        this.canOccupyPoint(pickup.x, pickup.y, pickup.radius || TUNING.player.pickupRadius),
    );
    this.emit("arenaChanged", { reason: "stage", offsetX, offsetY });
  };

  proto.expandArena = function () {
    const state = this.state;
    // V3: an annex due this wave is cast now, and its stage put next in the list.
    this.growGround();
    const nextIndex = state.arenaStageIndex + 1;
    if (nextIndex >= state.arenaStages.length) {
      return null;
    }
    // V3: a district's stage waits for its wave, and on a capstone's wave for the capstone's death
    // (sim/annexes.js). v1's own stages carry none and open in turn.
    if (state.arenaStages[nextIndex].wave > state.wave || this.isStageHeld()) {
      return null;
    }
    this.applyArenaStage(nextIndex, true);
    return state.arenaStages[nextIndex];
  };

  proto.setupRunArena = function () {
    const state = this.state;
    const arena = this.createArena(this.randInt(1, 6));
    state.arenaStages = arena.stages;
    this.appendDistrictStages();
    state.arenaStageIndex = 0;
    state.arenaOriginX = 0;
    state.arenaOriginY = 0;
    state.secretRoutes = [];
    state.openedSecretRouteIds = new Set();
    this.applyArenaStage(0, false);
  };

  // For tests only. As in v1, the maze turns every odd cell into floor, so no room stamp ever
  // fits and createArena never gets a cache back from planHiddenBranch; only shortcuts occur.
  RC.sim.arenaInternals = { planHiddenBranch };
})();
