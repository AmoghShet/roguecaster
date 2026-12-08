"use strict";

// How the game copes with maps larger than today's 39 cells a side: the cost of rebuilding the
// world (mesh and baked lighting) when the map changes, of the enemies' path field, of placing a
// late wave, and of a frame. Each map is an open hall with a pillar every four cells, which is the
// heaviest case for lighting because open floor gets the most lamps.
//   ?run=bigmap[&sizes=39,55,71][&report=1]
// Needs real time: open it in a real tab or on a phone, not through shot.sh's virtual clock.
RCDEV.runs.bigmap = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer } = RC.debug;
  const gl = renderer.gl;
  const pixel = new Uint8Array(4);
  const sizes = (params.sizes || "39,55,71").split(",").map(Number);
  const lines = [];

  function hall(size) {
    const cells = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y += 1) {
      for (let x = 1; x < size - 1; x += 1) {
        cells[y * size + x] = x % 4 === 2 && y % 4 === 2 ? 0 : 1;
      }
    }
    const middle = Math.floor(size / 2) + 0.5;
    return {
      map: { width: size, height: size, cells },
      width: size,
      height: size,
      originX: 0,
      originY: 0,
      spawn: { x: middle + 1, y: middle, angle: 0 },
      secretRoutes: [],
    };
  }

  function frame() {
    const start = performance.now();
    state.player.health = state.player.maxHealth;
    api.pump(1);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - start;
  }

  function average(count, action) {
    const start = performance.now();
    for (let i = 0; i < count; i += 1) {
      action();
    }
    return (performance.now() - start) / count;
  }

  sim.beginRun();
  api.pump(5);
  for (const size of sizes) {
    state.enemies = [];
    state.arenaStages = [hall(size)];
    // As a new run would: without this the renderer sinks every newly opened cell as a block, and
    // a whole map's worth overflows its batch (a limit a district opening will also meet).
    sim.emit("runReset", {});
    sim.applyArenaStage(0, false);
    // The frame after the map changes carries the whole rebuild.
    const rebuild = frame();
    const quiet = average(20, frame);
    const field = average(30, () => sim.rebuildFlowField());
    state.wave = 15;
    const spawnStart = performance.now();
    sim.spawnWaveContent();
    const spawn = performance.now() - spawnStart;
    const busy = average(60, frame);
    lines.push(
      `${size} x ${size} cells (${state.floorCells.length} floor)   world rebuild ${Math.max(0, rebuild - quiet).toFixed(0)} ms   ` +
        `path field ${field.toFixed(2)} ms   placing wave 15 (${state.enemies.length} hostiles) ${spawn.toFixed(1)} ms   ` +
        `frame ${quiet.toFixed(1)} ms empty, ${busy.toFixed(1)} ms with the wave`,
    );
  }

  lines.unshift(`render ${gl.canvas.width}x${gl.canvas.height}, screen x${window.devicePixelRatio}`, "");
  if (params.report) {
    const browser = /Chrome\/\d+/.exec(navigator.userAgent) || /Version\/[\d.]+ Safari/.exec(navigator.userAgent) || ["unknown"];
    for (let at = 0; at < lines.length; at += 1) {
      await fetch(`dev/report?${encodeURIComponent(`${browser[0]} #${at} ${lines[at].replace(/\s+/g, " ")}`)}`).catch(() => {});
    }
    await fetch("dev/report?END").catch(() => {});
  }
  const report = document.createElement("pre");
  report.id = "bigmapReport";
  report.style.cssText =
    "position:fixed;inset:0;z-index:55;margin:0;padding:16px;background:#08080c;color:#d8d2c8;font:15px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
  report.textContent = lines.join("\n");
  document.body.append(report);
};
