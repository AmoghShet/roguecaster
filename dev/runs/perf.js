"use strict";

// Worst-case load: a crowd of every chassis around the player, firing, then dying together.
// Reports CPU time per frame on the JS side (sim step, scene build and GL submit).
//   ?run=perf[&count=28][&frames=360]
// Timings need real time: open shot.html in a real tab, not through shot.sh's virtual clock.
RCDEV.runs.perf = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer, scene } = RC.debug;
  const count = Number(params.count || 28);
  const frames = Number(params.frames || 360);
  const types = Object.keys(RC.data.enemies.ENEMY_ARCHETYPES);

  sim.beginRun();
  api.pump(3);
  state.enemies = [];
  const player = state.player;
  for (let i = 0; i < count; i += 1) {
    const type = types[i % types.length];
    let x = player.x;
    let y = player.y;
    for (let tries = 0; tries < 60; tries += 1) {
      const angle = Math.random() * Math.PI * 2;
      const reach = 1.5 + Math.random() * 5;
      x = player.x + Math.cos(angle) * reach;
      y = player.y + Math.sin(angle) * reach;
      if (sim.canOccupyPoint(x, y, 0.3)) {
        break;
      }
    }
    const enemy = sim.createEnemy(type, x, y, 12);
    if (i % 3 === 0) {
      const mods = RC.data.enemies.ENEMY_ARCHETYPES[type].eliteMods;
      sim.applyEliteMod(enemy, mods[i % mods.length]);
    }
    enemy.health = enemy.maxHealth = 1e6;
    state.enemies.push(enemy);
  }
  sim.acquireWeapon("shotgun");
  sim.rebuildFlowField();

  let instances = 0;
  const add = renderer.worldBatch.add;
  renderer.worldBatch.add = function (...args) {
    instances += 1;
    return add.apply(this, args);
  };
  const timed = (object, name, bucket) => {
    const original = object[name];
    object[name] = function (...args) {
      const start = performance.now();
      const result = original.apply(this, args);
      bucket.total += performance.now() - start;
      bucket.calls += 1;
      return result;
    };
  };
  const step = { total: 0, calls: 0 };
  const frame = { total: 0, calls: 0 };
  const submit = { total: 0, calls: 0 };
  timed(sim, "step", step);
  timed(scene, "frame", frame);
  timed(renderer, "render", submit);

  const lines = [];
  const phase = (label, n, each) => {
    step.total = frame.total = submit.total = 0;
    step.calls = frame.calls = submit.calls = 0;
    instances = 0;
    let worst = 0;
    let particles = 0;
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      each(i);
      const start = performance.now();
      api.pump(1);
      worst = Math.max(worst, performance.now() - start);
      particles = Math.max(particles, renderer.worldParticles.count);
    }
    lines.push(
      `${label.padEnd(26)} sim ${(step.total / step.calls).toFixed(3)} ms/step   ` +
        `scene ${((frame.total - submit.total) / frame.calls).toFixed(3)} ms   ` +
        `gl submit ${(submit.total / submit.calls).toFixed(3)} ms   worst frame ${worst.toFixed(2)} ms   ` +
        `${Math.round(instances / n)} shapes/frame   ${particles} particles peak   ${state.enemies.length} hostiles`,
    );
  };

  phase(`${count} hostiles, idle player`, frames, () => {});
  phase(`${count} hostiles, firing`, frames, (i) => {
    if (i % 6 === 0) {
      player.angle += 0.7;
      sim.fireActiveWeapon();
    }
    if (i % 90 === 45) {
      sim.cycleWeapons(1);
    }
  });
  const parked = state.enemies[0];
  phase("all die at once", 120, (i) => {
    if (i === 2) {
      for (const enemy of state.enemies.slice(1)) {
        enemy.health = 1;
        sim.applyAuxDamage(enemy, 50);
      }
      parked.speed = 0;
    }
  });

  const report = document.createElement("pre");
  report.id = "perfReport";
  report.style.cssText =
    "position:fixed;inset:0;z-index:55;margin:0;padding:24px;background:#08080c;color:#d8d2c8;font:14px ui-monospace,Menlo,monospace;white-space:pre-wrap";
  report.textContent = lines.join("\n");
  document.body.append(report);
};
