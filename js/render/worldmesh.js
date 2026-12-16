(function () {
  "use strict";
  const RC = globalThis.RC;
  const { isFloorCell } = RC.core.grid;
  const { LAYERS, LAYER_COUNT } = RC.render.textures;
  const { DISTRICTS, SLAG_FLOOR } = RC.data.v3;

  const WALL_HEIGHT = 1.5;
  const TRIM_BASE = 1.0;
  const DIRECTIONS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  // Colours come from the district the fixture is in (DISTRICTS[n].look).
  const FURNACE_LIGHT = { radius: 6.2, height: 0.42, spacing: 3.9 };
  const LAMP_LIGHT = { radius: 5.4, height: 1.36, spacing: 5.5 };
  const PLATE_VARIANTS = [LAYERS.wallPlate, LAYERS.wallPlateB, LAYERS.wallPlateC];

  function cellHash(x, y, seed) {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  // Chooses surface layers and static light positions for a grid. Purely cosmetic: no gameplay reads it.
  // Every choice hashes the cell's position in the full map (grid cell + origin), so a stage that
  // grows keeps the decor it already had. `secretGates` are wall cells drawn as unopened gates.
  // `zones` gives each cell's district (an index into DISTRICTS), or is null for all Foundry: a
  // floor cell and the wall faces around it are drawn from its district's layers and lit in its
  // district's colours. `slag` marks the floor cells that are slag, or is null for none.
  function planDecor(grid, seed, origin = { x: 0, y: 0 }, secretGates = [], zones = null, slag = null) {
    const { width, height } = grid;
    const zoneOf = (cx, cy) => (zones ? zones[cy * width + cx] : 0);
    const gates = new Set(secretGates.map((cell) => cell.y * width + cell.x));
    const wallFaces = new Uint8Array(width * height * 4);
    const wallTrims = new Uint8Array(width * height * 4);
    const floors = new Uint8Array(width * height);
    const ceilings = new Uint8Array(width * height);
    const tops = new Uint8Array(width * height);
    const lights = [];
    const ventCandidates = [];
    const lampCandidates = [];
    const slagCandidates = [];
    const cell = (cx, cy, salt) => cellHash(cx + origin.x, cy + origin.y, seed + salt);
    const side = (cx, cy, dir, salt) => cellHash((cx + origin.x) * 4 + dir, cy + origin.y, seed + salt);

    for (let cy = 0; cy < height; cy += 1) {
      for (let cx = 0; cx < width; cx += 1) {
        if (!isFloorCell(grid, cx, cy)) {
          tops[cy * width + cx] = zoneOf(cx, cy) * LAYER_COUNT + LAYERS.wallTop;
          continue;
        }
        const set = zoneOf(cx, cy) * LAYER_COUNT;
        floors[cy * width + cx] = set + (cell(cx, cy, 3) < 0.3 ? LAYERS.floorPanelB : LAYERS.floorPanel);
        ceilings[cy * width + cx] = set + LAYERS.ceilPanel;
        if (slag && slag[cy * width + cx]) {
          floors[cy * width + cx] = set + LAYERS.floorSlag;
          slagCandidates.push({ cx, cy, rank: cell(cx, cy, 8) });
        }
        let openNeighbours = 0;
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let ox = -1; ox <= 1; ox += 1) {
            openNeighbours += isFloorCell(grid, cx + ox, cy + oy) ? 1 : 0;
          }
        }
        if (openNeighbours === 9) {
          lampCandidates.push({ cx, cy, rank: cell(cx, cy, 5) });
        }
        DIRECTIONS.forEach(([dx, dy], dir) => {
          if (isFloorCell(grid, cx + dx, cy + dy)) {
            return;
          }
          const face = (cy * width + cx) * 4 + dir;
          wallTrims[face] = set + LAYERS.wallTrim;
          if (gates.has((cy + dy) * width + cx + dx)) {
            wallFaces[face] = set + LAYERS.wallSecret;
            return;
          }
          wallFaces[face] =
            set + (cell(cx + dx, cy + dy, 0) < 0.2 ? LAYERS.wallRibs : PLATE_VARIANTS[Math.floor(side(cx, cy, dir, 1) * 3)]);
          if (cell(cx + dx, cy + dy, 2) < 0.16) {
            wallTrims[face] = set + LAYERS.wallTrimInscribed;
          }
          ventCandidates.push({ cx, cy, dir, rank: side(cx, cy, dir, 6) });
        });
      }
    }

    const byRank = (a, b) => a.rank - b.rank;
    const farFrom = (x, y, spacing) => lights.every((light) => Math.hypot(light.x - x, light.y - y) >= spacing);

    for (const { cx, cy } of lampCandidates.sort(byRank)) {
      const x = cx + 0.5;
      const y = cy + 0.5;
      if (farFrom(x, y, LAMP_LIGHT.spacing)) {
        lights.push({ x, y, kind: "lamp", ...LAMP_LIGHT, color: DISTRICTS[zoneOf(cx, cy)].look.lamp });
        ceilings[cy * width + cx] = zoneOf(cx, cy) * LAYER_COUNT + LAYERS.ceilLamp;
      }
    }

    for (const { cx, cy, dir } of ventCandidates.sort(byRank)) {
      const [dx, dy] = DIRECTIONS[dir];
      const x = cx + 0.5 + dx * 0.34;
      const y = cy + 0.5 + dy * 0.34;
      if (farFrom(x, y, FURNACE_LIGHT.spacing)) {
        const set = zoneOf(cx, cy) * LAYER_COUNT;
        const { look } = DISTRICTS[zoneOf(cx, cy)];
        lights.push({ x, y, kind: "furnace", dirX: -dx, dirY: -dy, ...FURNACE_LIGHT, color: look.furnace, ember: look.ember });
        wallFaces[(cy * width + cx) * 4 + dir] = set + LAYERS.wallVent;
        if (cell(cx, cy, 7) < 0.4 && !(slag && slag[cy * width + cx])) {
          floors[cy * width + cx] = set + LAYERS.floorGrate;
        }
      }
    }

    // Slag lights the room from below. Its lights are spaced among themselves only: they sit
    // under the lamps and beside the vents, not instead of them.
    const slagLights = [];
    for (const { cx, cy } of slagCandidates.sort(byRank)) {
      const x = cx + 0.5;
      const y = cy + 0.5;
      if (slagLights.every((light) => Math.hypot(light.x - x, light.y - y) >= SLAG_FLOOR.lightSpacing)) {
        slagLights.push({ x, y, kind: "slag", radius: SLAG_FLOOR.lightRadius, height: 0.2, color: SLAG_FLOOR.light });
      }
    }
    lights.push(...slagLights);

    return { wallFaces, wallTrims, floors, ceilings, tops, lights };
  }

  function buildWorldMesh(gl, grid, decor) {
    const { width, height } = grid;
    const vertices = [];

    // Corners in any order around the quad; winding is fixed up from the normal.
    function quad(a, b, c, d, normal, layer) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const facing =
        (uy * vz - uz * vy) * normal[0] + (uz * vx - ux * vz) * normal[1] + (ux * vy - uy * vx) * normal[2];
      const order = facing >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
      for (const p of order) {
        vertices.push(p[0], p[1], p[2], normal[0], normal[1], normal[2], layer);
      }
    }

    for (let cy = 0; cy < height; cy += 1) {
      for (let cx = 0; cx < width; cx += 1) {
        const cell = cy * width + cx;
        if (!isFloorCell(grid, cx, cy)) {
          // A wall's top. No eye inside the site can see one: it is there for the overhead view,
          // where without it a wall is a hollow box.
          quad([cx, WALL_HEIGHT, cy], [cx, WALL_HEIGHT, cy + 1], [cx + 1, WALL_HEIGHT, cy + 1], [cx + 1, WALL_HEIGHT, cy], [0, 1, 0], decor.tops[cell]);
          continue;
        }
        quad([cx, 0, cy], [cx, 0, cy + 1], [cx + 1, 0, cy + 1], [cx + 1, 0, cy], [0, 1, 0], decor.floors[cell]);
        quad(
          [cx, WALL_HEIGHT, cy],
          [cx, WALL_HEIGHT, cy + 1],
          [cx + 1, WALL_HEIGHT, cy + 1],
          [cx + 1, WALL_HEIGHT, cy],
          [0, -1, 0],
          decor.ceilings[cell],
        );
        DIRECTIONS.forEach(([dx, dy], dir) => {
          if (isFloorCell(grid, cx + dx, cy + dy)) {
            return;
          }
          const ax = dx === 0 ? cx : cx + (dx > 0 ? 1 : 0);
          const az = dy === 0 ? cy : cy + (dy > 0 ? 1 : 0);
          const bx = dx === 0 ? cx + 1 : ax;
          const bz = dy === 0 ? cy + 1 : az;
          const normal = [-dx, 0, -dy];
          quad([ax, 0, az], [bx, 0, bz], [bx, TRIM_BASE, bz], [ax, TRIM_BASE, az], normal, decor.wallFaces[cell * 4 + dir]);
          quad(
            [ax, TRIM_BASE, az],
            [bx, TRIM_BASE, bz],
            [bx, WALL_HEIGHT, bz],
            [ax, WALL_HEIGHT, az],
            normal,
            decor.wallTrims[cell * 4 + dir],
          );
        });
      }
    }

    const data = new Float32Array(vertices);
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = 7 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 24);
    gl.bindVertexArray(null);

    return {
      vao,
      vertexCount: data.length / 7,
      dispose() {
        gl.deleteVertexArray(vao);
        gl.deleteBuffer(buffer);
      },
    };
  }

  RC.render.worldmesh = { WALL_HEIGHT, planDecor, buildWorldMesh };
})();
