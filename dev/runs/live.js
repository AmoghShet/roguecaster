"use strict";

// Real frame pacing: the game driven by the browser's own frame callbacks, as in play, with a bot
// in a fight that never ends. Unlike perf.js this counts what the browser does between frames
// (painting the HUD, putting the canvas on screen), which is where browsers differ.
//   ?run=live[&seconds=5][&report=1]
// Each line is one setting held for `seconds`. The window has to be visible: a hidden one gets no
// frames. &report=1 sends the lines to the server's log, as in perf.js.
RCDEV.runs.live = async function (api, params) {
  const { RC, sim, state } = api;
  const { renderer } = RC.debug;
  const seconds = Number(params.seconds || 5);
  const stage = document.getElementById("stage");
  const lines = [];

  const hide = document.createElement("style");
  hide.textContent = ".bare :is(#hud, #feedback, #crosshair, #minimapFrame) { display: none !important; }";
  document.head.append(hide);

  sim.beginRun();
  api.pump(5);

  function fight() {
    state.player.health = state.player.maxHealth;
    for (const enemy of state.enemies) {
      enemy.health = enemy.maxHealth;
    }
    const target = state.enemies.find((enemy) => sim.hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y));
    if (target) {
      state.player.angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
      sim.fireActiveWeapon();
    }
  }

  // Runs the game on real frames for a while and returns every gap between them, in ms.
  function sample(duration) {
    return new Promise((resolve) => {
      const gaps = [];
      let work = 0;
      let last = 0;
      let began = 0;
      function frame(timestamp) {
        if (!began) {
          began = timestamp;
        } else {
          gaps.push(timestamp - last);
        }
        last = timestamp;
        const start = performance.now();
        fight();
        RC.debug.tick(timestamp);
        work += performance.now() - start;
        if (timestamp - began < duration * 1000) {
          RCDEV.requestFrame(frame);
        } else {
          resolve({ gaps, work: work / (gaps.length + 1) });
        }
      }
      RCDEV.requestFrame(frame);
    });
  }

  async function measure(label, setting) {
    renderer.look.maxRenderHeight = setting.height;
    renderer.look.samples = setting.samples;
    stage.classList.toggle("bare", setting.bare);
    await sample(0.5);
    const { gaps, work } = await sample(seconds);
    gaps.sort((a, b) => a - b);
    const total = gaps.reduce((sum, gap) => sum + gap, 0);
    const at = (share) => gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * share))];
    const slow = gaps.filter((gap) => gap > 25).length;
    lines.push(
      `${label.padEnd(22)} ${renderer.gl.canvas.width}x${renderer.gl.canvas.height}  ` +
        `${((gaps.length * 1000) / total).toFixed(1)} fps   median ${at(0.5).toFixed(1)} ms   ` +
        `95th ${at(0.95).toFixed(1)} ms   longest ${at(1).toFixed(1)} ms   ` +
        `${slow} of ${gaps.length} frames over 25 ms   script ${work.toFixed(2)} ms   ${state.enemies.length} hostiles`,
    );
  }

  await measure("as shipped", { height: 900, samples: 4, bare: false });
  await measure("no HUD", { height: 900, samples: 4, bare: true });
  await measure("540 high", { height: 540, samples: 4, bare: false });
  await measure("540 high, no HUD", { height: 540, samples: 4, bare: true });
  await measure("no anti-aliasing", { height: 900, samples: 1, bare: false });
  await measure("as shipped, again", { height: 900, samples: 4, bare: false });

  lines.unshift(`${window.innerWidth}x${window.innerHeight} window, screen x${window.devicePixelRatio}, visible: ${document.visibilityState}`);
  if (params.report) {
    const browser = /Chrome\/\d+/.exec(navigator.userAgent) || /Version\/[\d.]+ Safari/.exec(navigator.userAgent) || ["unknown"];
    for (let at = 0; at < lines.length; at += 1) {
      await fetch(`dev/report?${encodeURIComponent(`${browser[0]} #${at} ${lines[at].replace(/\s+/g, " ")}`)}`).catch(() => {});
    }
    await fetch("dev/report?END").catch(() => {});
  }
  const report = document.createElement("pre");
  report.id = "liveReport";
  report.style.cssText =
    "position:fixed;inset:0;z-index:55;margin:0;padding:24px;background:#08080c;color:#d8d2c8;font:13px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap";
  report.textContent = lines.join("\n");
  document.body.append(report);
};
