"use strict";

// Audio engine check. ?run=audio
// Unlocks audio, waits for every sound to decode, then plays placed sounds and reads the level
// in each ear. Levels need a running context: headless Chrome only gives one with
// --autoplay-policy=no-user-gesture-required, and real time (no --virtual-time-budget).
RCDEV.runs.audio = async function (api) {
  const { RC, sim, state } = api;
  const audio = RC.debug.audio;
  const lines = [];
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const fixed = (value) => value.toFixed(1);

  const scripts = performance.getEntriesByType("resource").filter((entry) => entry.initiatorType === "script");
  const indexOf = (name) => scripts.findIndex((entry) => entry.name.includes(name));
  const first = scripts[indexOf("js/core/namespace.js")];
  const data = scripts[indexOf("js/audio/sfx-data.js")];
  const afterData = scripts[indexOf("js/audio/sfx-data.js") + 1];
  const runScript = scripts[indexOf("dev/runs/audio.js")];
  lines.push(
    `sfx-data.js: ${data.decodedBodySize} bytes, fetch ${fixed(data.duration)} ms, ` +
      `parse+run ${fixed(afterData.startTime - data.responseEnd)} ms`,
  );
  lines.push(`boot, first script requested -> game ready: ${fixed(runScript.startTime - first.startTime)} ms`);

  const unlockedAt = performance.now();
  audio.unlock();
  const { context, master, decoded } = await audio.ready;
  lines.push(
    `decoded ${decoded}/${Object.keys(RC.data.audio.AUDIO_LIBRARY.sfx).length} sounds in ` +
      `${fixed(performance.now() - unlockedAt)} ms; context ${context.state}, ${context.sampleRate} Hz`,
  );

  sim.beginRun();
  api.pump(5);
  const player = state.player;
  const at = (ahead, right) => ({
    x: player.x + Math.cos(player.angle) * ahead - Math.sin(player.angle) * right,
    y: player.y + Math.sin(player.angle) * ahead + Math.cos(player.angle) * right,
  });
  const cases = [
    ["centred (no source)", null],
    ["4 cells right", at(0, 4)],
    ["4 cells left", at(0, -4)],
    ["1 cell ahead", at(1, 0)],
    ["13 cells ahead", at(13, 0)],
    ["13 cells behind", at(-13, 0)],
  ];

  if (context.state !== "running") {
    for (const [, source] of cases) {
      sim.playSfx("enemyKill", {}, source);
      await sleep(60);
    }
    lines.push(`context is ${context.state}: sounds were queued without error, levels not measured`);
  } else {
    const splitter = context.createChannelSplitter(2);
    master.connect(splitter);
    const ears = [0, 1].map((channel) => {
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      splitter.connect(analyser, channel);
      return { analyser, samples: new Float32Array(2048), peak: 0 };
    });
    for (const [label, source] of cases) {
      ears.forEach((ear) => (ear.peak = 0));
      sim.playSfx("enemyKill", {}, source);
      for (let i = 0; i < 20; i += 1) {
        await sleep(20);
        for (const ear of ears) {
          ear.analyser.getFloatTimeDomainData(ear.samples);
          for (const sample of ear.samples) {
            ear.peak = Math.max(ear.peak, Math.abs(sample));
          }
        }
      }
      lines.push(`${label.padEnd(20)} peak L ${ears[0].peak.toFixed(3)}  R ${ears[1].peak.toFixed(3)}`);
      // Lets the tail die and clears the sound's own cooldown before the next case.
      await sleep(400);
    }
  }

  // More plays than the sound has voices, so the oldest are cut off.
  const burst = RC.data.audio.AUDIO_LIBRARY.sfx.rifleShot.poolSize + 4;
  for (let i = 0; i < burst; i += 1) {
    sim.playSfx("rifleShot");
    await sleep(70);
  }
  lines.push(`${burst} rifle shots 70 ms apart over ${burst - 4} voices: no error`);

  // A standing fight through the real event path: gunfire, placed hits and kills.
  const counts = {};
  sim.on("sfx", ({ soundId, source }) => {
    const key = source ? `${soundId} (placed)` : soundId;
    counts[key] = (counts[key] || 0) + 1;
  });
  for (let i = 0; i < 300; i += 1) {
    player.health = Math.max(player.health, 30);
    const target = state.enemies.find((enemy) => sim.hasClearPath(player.x, player.y, enemy.x, enemy.y));
    if (target) {
      player.angle = Math.atan2(target.y - player.y, target.x - player.x);
      sim.fireActiveWeapon();
    }
    // Enemies out of sight still get hit now and then, so sounds come from all over the arena.
    if (i % 20 === 0 && state.enemies.length) {
      sim.applyAuxDamage(state.enemies[state.enemies.length - 1], 6);
    }
    api.pump(1);
    if (context.state === "running") {
      await sleep(16);
    }
  }
  lines.push(
    `fight, 300 frames (wave ${state.wave}, ${state.enemies.length} hostiles left, overlay "${state.overlayMode}"): ` +
      Object.entries(counts)
        .map(([key, count]) => `${key} ${count}`)
        .join(", "),
  );

  const report = document.createElement("pre");
  report.style.cssText =
    "position:fixed;inset:0;z-index:55;margin:0;padding:24px;background:#08080c;color:#d8d2c8;font:16px ui-monospace,Menlo,monospace;white-space:pre-wrap";
  report.textContent = lines.join("\n");
  document.body.append(report);
};
