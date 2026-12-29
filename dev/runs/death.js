"use strict";

// The death sequence, frame by frame: the killing hit, the derez, the collapse, the game-over
// screen behind it.  ?run=death&columns=4   (needs the interface, so no ui=off)
RCDEV.runs.death = async function (api, params) {
  const { sim, state, RC } = api;

  // Sound cannot be heard here, so it is watched: which effects start and when, and what the
  // music player is told. The player is given a pretend "playing" state, since a headless page
  // may not really play.
  const media = HTMLMediaElement.prototype;
  media.play = function () {
    this.pretendPlaying = true;
    return Promise.resolve();
  };
  media.pause = function () {
    this.pretendPlaying = false;
  };
  Object.defineProperty(media, "paused", { get() { return !this.pretendPlaying; }, configurable: true });
  let music = null;
  const rateSetter = Object.getOwnPropertyDescriptor(media, "playbackRate");
  Object.defineProperty(media, "playbackRate", {
    get() { return rateSetter.get.call(this); },
    set(value) { music = this; rateSetter.set.call(this, value); },
    configurable: true,
  });
  const starts = [];
  const startNode = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (when = 0) {
    starts.push({ after: when - this.context.currentTime, seconds: this.buffer.duration });
    return startNode.call(this, when);
  };
  const audio = RC.debug.audio;
  audio.unlock();
  const ready = await Promise.race([audio.ready, new Promise((resolve) => setTimeout(() => resolve(null), 4000))]);

  sim.beginRun();
  api.pump(5);
  // A few seconds of fight first, so there is a world, hostiles and a HUD to lose.
  for (let i = 0; i < 120; i += 1) {
    state.player.health = state.player.maxHealth;
    const target = state.enemies.find((enemy) => sim.hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y));
    if (target) {
      state.player.angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
    }
    api.pump(1);
  }
  const overlay = document.getElementById("overlay");
  const shown = () => `${overlay.dataset.mode}${overlay.classList.contains("hidden") ? " (hidden)" : ""}`;
  api.capture("alive");
  starts.length = 0;
  sim.damagePlayer(9999, null, "slagFloor");
  const notes = [
    `sounds decoded: ${ready ? ready.decoded : "not within 4 s"}`,
    `effects started at the hit: ${starts.map((start) => `${start.seconds.toFixed(2)} s long, after ${start.after.toFixed(2)} s`).join("; ") || "none"}`,
    `at the hit: overlay ${shown()}, mode ${state.overlayMode}`,
  ];
  const rates = [];
  let frames = 0;
  for (const at of [0.05, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.55]) {
    while (frames < Math.round(at * 60)) {
      api.pump(1);
      frames += 1;
    }
    api.capture(`${at.toFixed(2)} s`);
    rates.push(music ? `${at.toFixed(2)} s x${music.playbackRate.toFixed(2)}${music.paused ? " stopped" : ""}` : `${at.toFixed(2)} s untouched`);
  }
  notes.push(`music speed: ${rates.join(", ")}`);
  notes.push(`before the end: overlay ${shown()}`);
  for (let i = 0; i < 12; i += 1) {
    api.pump(1);
  }
  api.capture("after: behind the game-over screen");
  notes.push(`after: overlay ${shown()}, stage dead ${"dead" in document.getElementById("stage").dataset}`);
  if (params.live) {
    document.getElementById("devSheet").replaceChildren();
    return;
  }
  const figure = document.createElement("figure");
  figure.style.cssText = "padding:8px;font:12px/1.5 ui-monospace,Menlo,monospace;color:#d8d2c8;white-space:pre-wrap";
  figure.textContent = notes.join("\n");
  document.getElementById("devSheet").append(figure);
};
