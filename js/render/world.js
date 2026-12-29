(function () {
  "use strict";
  const RC = globalThis.RC;
  const { mat4 } = RC.core.math;
  const { SHAPES } = RC.render.primitives;
  const { planDecor, WALL_HEIGHT } = RC.render.worldmesh;
  const { rgb, fx } = RC.render.draw;

  const EMBER = [1.0, 0.42, 0.1];
  const WALL_PAINT = [0.34, 0.15, 0.1];
  const WALL_TRIM = [0.16, 0.14, 0.15];
  const SECRET = rgb("#ffd166");
  const SINK_TIME = 1.25;
  const SINK_RIPPLE = 0.07;
  const SINK_MAX_DELAY = 0.9;
  // A furnace's flicker light against its baked light: v2's 1.5 against 3.6.
  const FLICKER_SHARE = 1.5 / 3.6;
  // The most walls shown sinking at once. A district opening uncovers far more floor than that;
  // only the nearest are shown going, and the rest are simply open.
  const SINK_LIMIT = 260;
  // A wall that is about to go glows dull, then runs hot as it sinks: the plate is recast, not moved.
  const HEAT_WAITING = 0.015;
  const HEAT_SINKING = 0.05;
  // Sparks off slag: tries a second (three a frame at most), within this many cells of the frame.
  const SLAG_SPITS = 40;
  const SLAG_SPIT_REACH = 7;
  const WADE_SEEN = 14;
  const AIR_REACH = 6;
  const { DISTRICTS } = RC.data.v3;
  const SLAG_SPARK = rgb(RC.data.v3.SLAG_FLOOR.plot);
  // Shown behind the start menu until a run has cast an arena.
  const BACKDROP_ROWS = [
    "################",
    "#......#.......#",
    "#......#.......#",
    "#..............#",
    "#......#..##...#",
    "###.####..##...#",
    "#......#.......#",
    "#.####.#.......#",
    "#.#....####.####",
    "#.#.##.........#",
    "#......#.......#",
    "################",
  ];
  const BACKDROP_VIEW = { x: 8.6, y: 2.2 };

  // The arena itself: its mesh and baked light, the furnaces' flicker, and walls that sink away
  // when the cast-space widens or a hidden seam opens.
  function createWorld(renderer, sim, draw) {
    const backdrop = RC.core.grid.gridFromRows(BACKDROP_ROWS);
    const matrix = mat4.create();
    const sinking = [];
    let seed = 20261208;
    let dirty = true;
    let hasArena = false;
    let furnaces = [];
    let previous = null;

    function rebuild() {
      const state = sim.state;
      let decor;
      if (hasArena) {
        // A hidden boss's shut gate is drawn as an unopened secret wall is (sim/grounds.js).
        const gates = [
          ...state.secretRoutes.filter((route) => !route.opened).map((route) => route.gate),
          ...state.grounds
            .filter((ground) => ground.shut && RC.data.bosses.BOSSES[ground.boss].fromWave)
            .map((ground) => ({ x: ground.block.gate[0].x - state.arenaOriginX, y: ground.block.gate[0].y - state.arenaOriginY })),
        ];
        decor = planDecor(state.map, seed, { x: state.arenaOriginX, y: state.arenaOriginY }, gates, state.zones, state.slag);
        renderer.setWorld(state.map, decor);
        previous = { width: state.map.width, height: state.map.height, cells: state.map.cells.slice() };
      } else {
        decor = planDecor(backdrop, seed);
        renderer.setWorld(backdrop, decor);
      }
      furnaces = decor.lights.filter((light) => light.kind === "furnace");
      dirty = false;
    }

    // Every cell that is floor now and was not in the arena as last drawn. Outside the old window
    // counts as wall: a stage is cut from the full map and its edge was drawn closed.
    function sinkOpenedWalls(offsetX, offsetY, seam) {
      const { map, player } = sim.state;
      const opened = [];
      for (let y = 0; y < map.height; y += 1) {
        for (let x = 0; x < map.width; x += 1) {
          if (map.cells[y * map.width + x] !== 1) {
            continue;
          }
          const ox = x - offsetX;
          const oy = y - offsetY;
          const inside = ox >= 0 && oy >= 0 && ox < previous.width && oy < previous.height;
          if (inside && previous.cells[oy * previous.width + ox] === 1) {
            continue;
          }
          opened.push({ x: x + 0.5, z: y + 0.5, away: Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y) });
        }
      }
      opened.sort((a, b) => a.away - b.away);
      for (const { x, z, away } of opened.slice(0, SINK_LIMIT)) {
        sinking.push({ x, z, age: -Math.min(away * SINK_RIPPLE, SINK_MAX_DELAY), seam, started: false });
      }
    }

    sim.on("runReset", () => {
      seed = Math.floor(Math.random() * 0x7fffffff);
      sinking.length = 0;
      previous = null;
    });

    sim.on("arenaChanged", ({ reason, offsetX, offsetY }) => {
      if (reason === "stage") {
        for (const block of sinking) {
          block.x += offsetX;
          block.z += offsetY;
        }
      }
      if (hasArena && previous) {
        sinkOpenedWalls(offsetX, offsetY, reason === "secret" ? SECRET : EMBER);
      }
      hasArena = true;
      dirty = true;
    });

    function drawSinking(dt, viewX, viewY) {
      let rumble = 0;
      for (let i = sinking.length - 1; i >= 0; i -= 1) {
        const block = sinking[i];
        block.age += dt;
        if (block.age < 0) {
          // Not moving yet: it still stands as the wall it was.
          drawBlock(block, 0, 0, HEAT_WAITING);
          continue;
        }
        if (block.age >= SINK_TIME) {
          sinking.splice(i, 1);
          continue;
        }
        const near = Math.hypot(block.x - viewX, block.z - viewY) < 7;
        if (!block.started) {
          block.started = true;
          if (near) {
            draw.sparks(renderer.worldParticles, block.x, 0.05, block.z, block.seam, 6, 1.6, 0, 1, 0);
          }
        }
        const t = block.age / SINK_TIME;
        const shudder = t < 0.14 ? Math.sin(block.age * 90) * 0.012 : 0;
        const drop = t < 0.14 ? 0 : ((t - 0.14) / 0.86) ** 2;
        drawBlock(block, drop * (WALL_HEIGHT + 0.05), shudder, HEAT_WAITING + (HEAT_SINKING - HEAT_WAITING) * Math.min(t / 0.14, 1));
        draw.floorRing(block.x, block.z, 0.56, block.seam, 1.6 * (1 - t), 0.785, 4, 0.03);
        if (near) {
          rumble = Math.max(rumble, 1 - t);
          if (dt > 0 && Math.random() < dt * 14) {
            draw.motes(block.x, 0.03, block.z, 0.5, block.seam, 1, 0.6);
          }
        }
      }
      if (rumble > 0) {
        draw.shake(0.02 * rumble * dt * 60, 0.07);
      }
    }

    function drawBlock(block, sunk, shudder, heat) {
      mat4.identity(matrix);
      mat4.translate(matrix, matrix, block.x + shudder, WALL_HEIGHT * 0.5 - sunk, block.z);
      mat4.scale(matrix, matrix, 0.998, WALL_HEIGHT, 0.998);
      renderer.worldBatch.add(SHAPES.cube, matrix, WALL_PAINT, 0, 0, 0, heat);
      mat4.identity(matrix);
      mat4.translate(matrix, matrix, block.x + shudder, WALL_HEIGHT - 0.25 - sunk, block.z);
      mat4.scale(matrix, matrix, 1.004, 0.5, 1.004);
      renderer.worldBatch.add(SHAPES.cube, matrix, WALL_TRIM, 0, 0, 0, 0);
    }

    function drawFurnaces(dt, time, viewX, viewY) {
      for (const furnace of furnaces) {
        if (Math.hypot(furnace.x - viewX, furnace.y - viewY) > 12) {
          continue;
        }
        // The quick part of the flicker is a flash, and the Flashes setting has it.
        const flicker =
          0.55 + 0.25 * Math.sin(time * 9.1 + furnace.x * 3.7) + 0.2 * Math.sin(time * 23.3 + furnace.y * 5.1) * renderer.look.flashes;
        // The live flicker is the vent's own colour at this share of its baked strength.
        const lit = flicker * renderer.look.siteLight * FLICKER_SHARE;
        renderer.addLight(furnace.x, furnace.height, furnace.y, [furnace.color[0] * lit, furnace.color[1] * lit, furnace.color[2] * lit], 2.6, renderer.LIGHT.ambient);
        if (Math.random() < dt * 5) {
          renderer.worldParticles.spawn({
            x: furnace.x + fx(-0.25, 0.25),
            y: fx(0.15, 0.6),
            z: furnace.y + fx(-0.25, 0.25),
            vx: furnace.dirX * fx(0.05, 0.3) + fx(-0.08, 0.08),
            vy: fx(0.12, 0.42),
            vz: furnace.dirY * fx(0.05, 0.3) + fx(-0.08, 0.08),
            life: fx(1.6, 3.6),
            size: fx(0.006, 0.013),
            color: furnace.ember,
            intensity: fx(2, 6),
            gravity: -0.06,
            drag: 0.5,
            stretch: 0.02,
          });
        }
      }
    }

    // Slag spits: sparks rise off the slag near the frame, and are kicked up by whatever wades it.
    function drawSlag(dt, viewX, viewY) {
      if (dt > 0) {
        for (const enemy of sim.state.enemies) {
          if (Math.hypot(enemy.x - viewX, enemy.y - viewY) < WADE_SEEN && sim.isSlagAt(enemy.x, enemy.y) && Math.random() < dt * 22) {
            draw.sparks(renderer.worldParticles, enemy.x + fx(-0.2, 0.2), 0.04, enemy.y + fx(-0.2, 0.2), SLAG_SPARK, 3, 1.8, 0, 1, 0);
          }
        }
      }
      for (let tries = 0; tries < 3; tries += 1) {
        if (Math.random() >= dt * SLAG_SPITS) {
          continue;
        }
        const x = viewX + fx(-SLAG_SPIT_REACH, SLAG_SPIT_REACH);
        const y = viewY + fx(-SLAG_SPIT_REACH, SLAG_SPIT_REACH);
        if (!sim.isSlagAt(x, y)) {
          continue;
        }
        renderer.worldParticles.spawn({
          x, y: 0.03, z: y, vx: fx(-0.12, 0.12), vy: fx(0.3, 0.9), vz: fx(-0.12, 0.12),
          life: fx(0.7, 1.6), size: fx(0.006, 0.014), color: SLAG_SPARK, intensity: fx(2, 5), gravity: 0.35, drag: 0.6, stretch: 0.02,
        });
      }
    }

    // What hangs in the air of the district the frame stands in: frost in Quench Hall, dust in
    // the Vault. Spawned around the frame, at any height.
    function drawAir(dt, viewX, viewY) {
      const { air } = DISTRICTS[sim.zoneAt(viewX, viewY)].look;
      if (!air) {
        return;
      }
      for (let tries = 0; tries < 2; tries += 1) {
        if (Math.random() >= (dt * air.rate) / 2) {
          continue;
        }
        const x = viewX + fx(-AIR_REACH, AIR_REACH);
        const y = viewY + fx(-AIR_REACH, AIR_REACH);
        if (!sim.isFloorCell(Math.floor(x), Math.floor(y))) {
          continue;
        }
        renderer.worldParticles.spawn({
          x, y: fx(0.15, WALL_HEIGHT - 0.1), z: y,
          vx: fx(-air.drift, air.drift), vy: -air.fall * fx(0.6, 1.4), vz: fx(-air.drift, air.drift),
          life: fx(...air.life), size: fx(...air.size), color: air.color, intensity: fx(...air.glow), gravity: 0, drag: 0,
        });
      }
    }

    return {
      BACKDROP_VIEW,

      get hasArena() {
        return hasArena;
      },

      // dt: effect time (0 while the sim is frozen). frameDt: real time, for the menu backdrop.
      draw(dt, frameDt, time) {
        if (dirty) {
          rebuild();
        }
        if (hasArena) {
          const { player } = sim.state;
          drawSinking(dt, player.x, player.y);
          drawFurnaces(dt, time, player.x, player.y);
          drawSlag(dt, player.x, player.y);
          drawAir(dt, player.x, player.y);
        } else {
          drawFurnaces(frameDt, time, BACKDROP_VIEW.x, BACKDROP_VIEW.y);
        }
      },
    };
  }

  RC.render.createWorld = createWorld;
})();
