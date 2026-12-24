"use strict";

// A district as it looks: the wave before it opens, the doors, the hall from inside, and the
// map.  ?run=district&columns=3[&id=quenchHall]   (the last panel needs the interface)
RCDEV.runs.district = async function (api, params) {
  const { sim, state, RC } = api;
  const district = RC.data.v3.DISTRICTS.find((entry) => entry.id === (params.id || "quenchHall"));
  const zone = RC.data.v3.DISTRICTS.indexOf(district);
  const player = state.player;
  const hold = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  const clearWave = () => {
    for (let guard = 0; guard < 400 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      hold(1);
    }
  };
  const lookAlong = (x, y) => {
    player.angle = Math.atan2(y - player.y, x - player.x);
  };
  const faceOpen = () => {
    let best = null;
    for (let i = 0; i < 64; i += 1) {
      const angle = (i / 64) * Math.PI * 2;
      const ray = sim.castRay(angle);
      if (!best || ray.distance > best.distance) {
        best = { angle, distance: ray.distance };
      }
    }
    player.angle = best.angle;
  };

  sim.beginRun();
  hold(3);
  while (state.wave < district.wave - 1) {
    clearWave();
    sim.skipBuffDraft();
  }
  hold(30);
  faceOpen();
  hold(10);
  api.capture(`wave ${state.wave}: ${state.mapWidth}x${state.mapHeight}, the Foundry`);
  clearWave();
  sim.skipBuffDraft();
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
  }
  hold(40);
  api.capture(`wave ${state.wave}: the walls going`);
  // Until the walls that stood in the way have sunk, they would fill the picture.
  hold(150);
  const stage = state.arenaStages[state.arenaStageIndex];
  // From the old side of a door, looking through. A door is two cells: the old map's wall, then
  // the district's.
  const [oldSide, newSide] = stage.doors;
  const through = { x: newSide.x - oldSide.x, y: newSide.y - oldSide.y };
  player.x = oldSide.x + 0.5 - through.x * 1.5;
  player.y = oldSide.y + 0.5 - through.y * 1.5;
  lookAlong(player.x + through.x * 4, player.y + through.y * 4);
  hold(20);
  api.capture(`wave ${state.wave}: ${state.mapWidth}x${state.mapHeight}, through a door`);
  // The district opens a slice more each wave; the pictures inside are of all of it.
  for (let more = 1; more < district.stages; more += 1) {
    clearWave();
    sim.skipBuffDraft();
  }
  for (const enemy of state.enemies) {
    enemy.speed = 1e-6;
  }
  hold(220);
  // Inside, looking along the hall.
  const floor = state.floorCells.filter((cell) => state.zones[cell.y * state.mapWidth + cell.x] === zone);
  const dry = floor.filter((cell) => !sim.isSlagCell(cell.x, cell.y));
  const middle = dry[Math.floor(dry.length / 2)];
  player.x = middle.x + 0.5;
  player.y = middle.y + 0.5;
  faceOpen();
  hold(60);
  api.capture(`inside ${district.label}: ${floor.length} floor cells`);
  player.angle += Math.PI / 2;
  hold(30);
  api.capture("inside, a quarter turn");
  const near = state.enemies.find((enemy) => sim.zoneAt(enemy.x, enemy.y) === zone);
  if (near) {
    near.x = player.x + Math.cos(player.angle) * 2.6;
    near.y = player.y + Math.sin(player.angle) * 2.6;
    hold(20);
    api.capture(`a ${near.type} in the hall`);
  }
  player.x = newSide.x + 0.5 + through.x * 2;
  player.y = newSide.y + 0.5 + through.y * 2;
  lookAlong(player.x - through.x * 4, player.y - through.y * 4);
  hold(40);
  api.capture("back toward the Foundry");
};
