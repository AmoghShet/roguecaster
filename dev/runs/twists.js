"use strict";

// The wave twists as they look in the world: a blackout, a vent through its cold, warning and
// burning phases, the killbox ring, the hunter.  ?run=twists&ui=off&columns=4
RCDEV.runs.twists = async function (api) {
  const { sim, state } = api;
  const player = state.player;

  function faceOpen() {
    let best = null;
    for (let i = 0; i < 48; i += 1) {
      const angle = (i / 48) * Math.PI * 2;
      const ray = sim.castRay(angle);
      if (!best || ray.distance > best.distance) {
        best = { angle, distance: ray.distance };
      }
    }
    player.angle = best.angle;
    return best;
  }
  const hold = (frames) => {
    for (let i = 0; i < frames; i += 1) {
      player.health = player.maxHealth;
      api.pump(1);
    }
  };
  // A wave with one twist in force, hostiles parked so the picture holds still.
  function wave(id) {
    sim.beginRun();
    api.pump(3);
    state.twists.next = [id];
    sim.emit("waveStarted", { wave: state.wave });
    for (const enemy of state.enemies) {
      enemy.speed = 1e-6;
    }
    return faceOpen();
  }

  wave("blackout");
  const view = faceOpen();
  const near = state.enemies[0];
  near.x = player.x + Math.cos(view.angle) * Math.min(view.distance - 0.8, 3);
  near.y = player.y + Math.sin(view.angle) * Math.min(view.distance - 0.8, 3);
  hold(2);
  api.capture("blackout: lights going");
  hold(90);
  api.capture("blackout: dark");
  sim.fireActiveWeapon();
  hold(2);
  api.capture("blackout: muzzle flash");
  state.twists.active = [];
  hold(90);
  api.capture("lights back");

  const open = wave("ventCycle");
  state.enemies = state.enemies.slice(0, 1);
  const vent = state.twists.vents[0];
  const reach = Math.min(open.distance - 1, 2.6);
  vent.x = player.x + Math.cos(open.angle) * reach;
  vent.y = player.y + Math.sin(open.angle) * reach;
  const shown = new Set();
  for (let i = 0; i < 400 && shown.size < 3; i += 1) {
    hold(1);
    if (!shown.has(vent.phase) && (vent.phase !== "warn" || i % 2)) {
      shown.add(vent.phase);
      hold(vent.phase === "cold" ? 1 : 12);
      api.capture(`vent: ${vent.phase}`);
    }
  }

  const room = wave("killbox");
  state.enemies = state.enemies.slice(0, 1);
  const { killbox } = state.twists;
  // Seen from the nearest floor just outside it, then from its middle.
  const outside = state.floorCells
    .filter((cell) => !killbox.inside.has(`${cell.x},${cell.y}`) && sim.hasClearPath(cell.x + 0.5, cell.y + 0.5, killbox.x, killbox.y))
    .sort((a, b) => Math.hypot(a.x + 0.5 - killbox.x, a.y + 0.5 - killbox.y) - Math.hypot(b.x + 0.5 - killbox.x, b.y + 0.5 - killbox.y))[0];
  if (outside) {
    player.x = outside.x + 0.5;
    player.y = outside.y + 0.5;
    player.angle = Math.atan2(killbox.y - player.y, killbox.x - player.x);
    hold(20);
    api.capture(`killbox ahead (${killbox.cells.length} cells, room ${room.distance.toFixed(1)} deep)`);
  }
  player.x = killbox.x;
  player.y = killbox.y;
  faceOpen();
  hold(20);
  api.capture(`standing in the killbox: ${sim.isInKillbox()}`);

  const hall = wave("hunter");
  const { hunter } = state.twists;
  state.enemies = [hunter];
  hunter.x = player.x + Math.cos(hall.angle) * Math.min(hall.distance - 0.8, 2.8);
  hunter.y = player.y + Math.sin(hall.angle) * Math.min(hall.distance - 0.8, 2.8);
  hold(30);
  api.capture(`hunter: ${hunter.type}, ${hunter.eliteLabel}`);
};
