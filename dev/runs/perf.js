"use strict";

// Worst-case load: a crowd of every chassis around the player, firing, then dying together.
// Reports CPU time per frame on the JS side (sim step, scene build and GL submit).
//   ?run=perf[&count=28][&frames=360][&height=<render height cap>][&samples=<MSAA samples>]
//   &matrix=1   the firing phase again at several render heights and sample counts
//   &report=1   also asks the server for /dev/report?<the lines>, so they land in its log: the way
//               to read a result out of a browser nothing here can look into (Safari)
// Timings need real time: open shot.html in a real tab, not through shot.sh's virtual clock.
// "whole frame" reads one pixel back after each frame, which makes the GPU finish it first, so it
// is the nearest thing here to the full cost of a frame.
RCDEV.runs.perf = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer, scene } = RC.debug;
  const count = Number(params.count || 28);
  const frames = Number(params.frames || 360);
  if (params.height) {
    renderer.look.maxRenderHeight = Number(params.height);
  }
  if (params.samples) {
    renderer.look.samples = Number(params.samples);
  }
  const gl = renderer.gl;
  const pixel = new Uint8Array(4);
  const types = Object.keys(RC.data.enemies.ENEMY_ARCHETYPES);

  sim.beginRun();
  api.pump(3);
  // The crowd is this run's own: no countdown to a wave that would replace it, and a frame that
  // cannot be killed under it.
  if (sim.isMustering()) {
    sim.callWave();
  }
  sim.v3.castIn = 0;
  api.pump(3);
  state.arriving = { ...state.arriving, hostiles: [] };
  state.invincible = true;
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
    let whole = 0;
    let pumped = 0;
    let particles = 0;
    for (let i = 0; i < n; i += 1) {
      player.health = player.maxHealth;
      each(i);
      const start = performance.now();
      api.pump(1);
      const afterPump = performance.now();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      const took = performance.now() - start;
      pumped += afterPump - start;
      whole += took;
      worst = Math.max(worst, took);
      particles = Math.max(particles, renderer.worldParticles.count);
    }
    // "interface" is what a frame spends outside the sim and the scene: the HUD, the map, sound.
    // "gpu wait" is how long the read-back waited for the frame's drawing to finish.
    lines.push(
      `${label.padEnd(26)} sim ${(step.total / step.calls).toFixed(3)} ms/step   ` +
        `scene ${((frame.total - submit.total) / frame.calls).toFixed(3)} ms   ` +
        `gl submit ${(submit.total / submit.calls).toFixed(3)} ms   ` +
        `interface ${((pumped - step.total - frame.total) / n).toFixed(2)} ms   gpu wait ${((whole - pumped) / n).toFixed(2)} ms   ` +
        `whole frame ${(whole / n).toFixed(2)} ms   worst ${worst.toFixed(2)} ms   ` +
        `${Math.round(instances / n)} shapes/frame   ${particles} particles peak   ${state.enemies.length} hostiles`,
    );
  };

  const firing = (i) => {
    if (i % 6 === 0) {
      player.angle += 0.7;
      sim.fireActiveWeapon();
    }
    if (i % 90 === 45) {
      sim.cycleWeapons(1);
    }
  };
  phase(`${count} hostiles, idle player`, frames, () => {});
  phase(`${count} hostiles, firing`, frames, firing);
  if (params.matrix) {
    const asked = [renderer.look.maxRenderHeight, renderer.look.samples];
    for (const [height, samples] of [[900, 4], [900, 2], [900, 1], [540, 4], [540, 1]]) {
      renderer.look.maxRenderHeight = height;
      renderer.look.samples = samples;
      api.pump(3);
      phase(`firing ${gl.canvas.width}x${gl.canvas.height} x${samples}`, 120, firing);
    }
    [renderer.look.maxRenderHeight, renderer.look.samples] = asked;
    api.pump(3);
  }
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

  const size = gl.canvas.width + "x" + gl.canvas.height;
  lines.unshift(`render ${size}, ${renderer.look.samples} samples, device pixel ratio ${window.devicePixelRatio}`, "");
  if (params.report) {
    const browser = /Chrome\/\d+/.exec(navigator.userAgent) || /Version\/[\d.]+ Safari/.exec(navigator.userAgent) || ["unknown"];
    const brief = lines.map((line) => line.replace(/\s+/g, " ").replace(/ \d+ shapes.*$/, ""));
    for (let at = 0; at < brief.length; at += 1) {
      await fetch(`dev/report?${encodeURIComponent(`${browser[0]} #${at} ${brief[at]}`)}`).catch(() => {});
    }
    await fetch("dev/report?END").catch(() => {});
  }
  const report = document.createElement("pre");
  report.id = "perfReport";
  report.style.cssText =
    "position:fixed;inset:0;z-index:55;margin:0;padding:24px;background:#08080c;color:#d8d2c8;font:14px ui-monospace,Menlo,monospace;white-space:pre-wrap";
  report.textContent = lines.join("\n");
  document.body.append(report);
};
