"use strict";

// The arena itself: field-tool props, the cast-space widening, a hidden seam opening.
//   ?run=world&ui=off&columns=4
RCDEV.runs.world = async function (api) {
  const { sim, state } = api;
  // Hidden seams are not in every arena: recast until the first stage has one.
  for (let i = 0; i < 40; i += 1) {
    sim.beginRun();
    if (sim.state.secretRoutes.length) {
      break;
    }
  }
  api.pump(3);
  const parked = state.enemies[0];
  parked.speed = 0;
  parked.health = parked.maxHealth = 1e6;
  state.enemies = [parked];
  const player = state.player;
  const hold = (n) => {
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  const faceOpen = () => {
    let best = null;
    for (let i = 0; i < 32; i += 1) {
      const angle = (i / 32) * Math.PI * 2;
      const ray = sim.castRay(angle);
      if (!best || ray.distance > best.distance) {
        best = { angle, distance: ray.distance };
      }
    }
    player.angle = best.angle;
    return best;
  };

  const view = faceOpen();
  state.pickups = [];
  const types = ["medigel", "barrier", "overdrive", "shockAmpoule", "coolantCapsule"];
  const reach = Math.min(view.distance - 0.6, 2.4);
  types.forEach((type, i) => {
    const side = (i - 2) * 0.62;
    sim.spawnPickup(
      player.x + Math.cos(player.angle) * reach - Math.sin(player.angle) * side,
      player.y + Math.sin(player.angle) * reach + Math.cos(player.angle) * side,
      type,
    );
  });
  hold(4);
  api.capture("field tools, casting in");
  hold(40);
  api.capture("field tools");
  const tool = state.pickups[2];
  player.x = tool.x - Math.cos(player.angle) * 0.9;
  player.y = tool.y - Math.sin(player.angle) * 0.9;
  hold(20);
  api.capture("field tools, close");
  player.x = tool.x - Math.cos(player.angle) * 0.2;
  player.y = tool.y - Math.sin(player.angle) * 0.2;
  hold(3);
  api.capture("collected +3 frames");

  // A hidden seam: stand back from the gate and open it.
  const route = state.secretRoutes.find((entry) => !entry.opened);
  if (route) {
    const { map } = state;
    const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
    const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => open(route.gate.x + dx, route.gate.y + dy));
    let room = 1;
    while (room < 3 && open(route.gate.x + side[0] * (room + 1), route.gate.y + side[1] * (room + 1))) {
      room += 1;
    }
    player.x = route.gate.x + 0.5 + side[0] * (room - 0.1);
    player.y = route.gate.y + 0.5 + side[1] * (room - 0.1);
    player.angle = Math.atan2(-side[1], -side[0]);
    state.pickups = [];
    hold(20);
    api.capture(`hidden seam (${route.label}), closed`);
    sim.revealSecretRoute(route.gate.x, route.gate.y);
    hold(8);
    api.capture("seam +8 frames");
    hold(42);
    api.capture("seam +50 frames");
    hold(50);
    api.capture("seam, open");
  }

  // The cast-space widens: look at the far wall, then expand.
  const before = { width: state.mapWidth, height: state.mapHeight };
  {
    const { map } = state;
    const next = state.arenaStages[state.arenaStageIndex + 1];
    const dx = state.arenaOriginX - next.originX;
    const dy = state.arenaOriginY - next.originY;
    const open = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1;
    const opens = (x, y) =>
      !open(x, y) && x + dx >= 0 && y + dy >= 0 && x + dx < next.map.width && y + dy < next.map.height &&
      next.map.cells[(y + dy) * next.map.width + x + dx] === 1;
    // A wall about to sink with three open cells in front of it, and the most company either side.
    let best = null;
    for (let y = -1; y <= map.height; y += 1) {
      for (let x = -1; x <= map.width; x += 1) {
        if (!opens(x, y)) {
          continue;
        }
        for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          let room = 0;
          while (room < 3 && open(x + sx * (room + 1), y + sy * (room + 1))) {
            room += 1;
          }
          if (!room) {
            continue;
          }
          let company = room;
          for (let k = -3; k <= 3; k += 1) {
            company += opens(x + sy * k, y + sx * k) ? 1 : 0;
          }
          if (!best || company > best.company) {
            best = { x, y, sx, sy, room, company };
          }
        }
      }
    }
    if (!best) {
      throw new Error("No wall of this stage opens onto standing room.");
    }
    player.x = best.x + 0.5 + best.sx * (best.room - 0.1);
    player.y = best.y + 0.5 + best.sy * (best.room - 0.1);
    player.angle = Math.atan2(-best.sy, -best.sx);
  }
  hold(10);
  api.capture(`stage ${state.arenaStageIndex}, ${before.width}x${before.height}`);
  sim.expandArena();
  sim.rebuildFlowField();
  hold(6);
  api.capture("widening +6 frames");
  hold(34);
  api.capture("widening +40 frames");
  hold(30);
  api.capture("widening +70 frames");
  hold(60);
  api.capture(`stage ${state.arenaStageIndex}, ${state.mapWidth}x${state.mapHeight}`);
};
