"use strict";

// Dev only. Loads the first game (v1/) into this page with its frame loop stopped, puts it in a
// moment and leaves it on screen, as dev/runs/compare.js does for V3: the two sides of a v1/v3
// comparison. A slice (dev/slices.js) is played by V3's sim and copied in, so both show one map
// and one set of hostiles. Taken with SHOT_PAGE=v1.html dev/shot.sh "<query>" <out.png>.
//   dev/v1.html?scene=start|foundry|<slice of dev/slices.js>  [&marks=120]  [&fingerprint=1]
// Everything is inside one function: v1's own top-level names (state, frame, ...) are global, and
// a top-level name here of the same spelling would stop game.js from loading.
(async function () {
  const params = Object.fromEntries(new URLSearchParams(location.search));
  const errorNode = document.getElementById("devError");
  const stamp = Date.now();
  const fail = (error) => {
    errorNode.textContent = `${error.stack || error}`;
    document.title = "failed";
  };
  window.addEventListener("error", (event) => fail(event.error || event.message));
  const loadScript = (src) =>
    new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${src}?t=${stamp}`;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`${src} did not load.`));
      document.body.append(script);
    });

  try {
    localStorage.clear();
    const page = new DOMParser().parseFromString(await (await fetch(`v1/index.html?t=${stamp}`)).text(), "text/html");
    for (const link of page.querySelectorAll('link[rel="stylesheet"]')) {
      const copy = document.createElement("link");
      copy.rel = "stylesheet";
      copy.href = `${link.getAttribute("href")}?t=${stamp}`;
      document.head.append(copy);
      await new Promise((resolve) => copy.addEventListener("load", resolve, { once: true }));
    }
    const sources = [...page.querySelectorAll("script[src]")].map((script) => script.getAttribute("src"));
    page.querySelectorAll("script").forEach((script) => script.remove());
    document.body.prepend(...page.body.childNodes);
    window.requestAnimationFrame = () => 0;
    for (const src of sources) {
      await loadScript(src);
    }

    let timestamp = 1e7;
    const pump = (n) => {
      for (let i = 0; i < n; i += 1) {
        timestamp += 1000 / 60;
        frame(timestamp);
      }
    };
    if (params.marks) {
      state.bankedPoints = Number(params.marks);
    }
    const scene = params.scene || "start";
    if (scene === "start" || scene === "foundry") {
      showOverlay(scene);
      pump(30);
      document.title = "done";
      return;
    }

    // V3's sim plays the slice beside the first game (its files declare nothing at the top level),
    // with a save of its own; the slice is then copied into the first game's state.
    for (const src of new DOMParser().parseFromString(await (await fetch(`index.html?t=${stamp}`)).text(), "text/html").querySelectorAll("script[src]")) {
      const file = src.getAttribute("src");
      if (/^js\/(core|data|sim)\//.test(file)) {
        await loadScript(file);
      }
    }
    await loadScript("dev/slices.js");
    if (RCDEV_SLICES.SLICES[scene]?.v3Only) {
      throw new Error(`The slice "${scene}" holds what the first game never had.`);
    }
    const memory = new Map();
    const source = RC.sim.createSim({ seed: 1, storage: { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)) } });
    RCDEV_SLICES.play(source, scene);
    const from = source.state;
    if (params.fingerprint) {
      errorNode.textContent = RCDEV_SLICES.fingerprint(from);
    }

    beginRun();
    state.map = Array.from({ length: from.mapHeight }, (_, y) => Array.from(from.map.cells.subarray(y * from.mapWidth, (y + 1) * from.mapWidth)));
    state.mapWidth = from.mapWidth;
    state.mapHeight = from.mapHeight;
    state.secretRoutes = [];
    refreshFloorCells();
    Object.assign(state.player, { x: from.player.x, y: from.player.y, angle: from.player.angle, health: state.player.maxHealth });
    state.weaponInventory = [...from.weaponInventory];
    state.activeWeaponId = from.activeWeaponId;
    state.weaponSwapTimer = 0;
    state.wave = from.wave;
    state.score = from.score;
    state.kills = from.kills;
    state.enemies = from.enemies.filter((enemy) => enemy.health > 0).map((enemy) => {
      const made = createEnemy(enemy.type, enemy.x, enemy.y, from.wave);
      if (enemy.eliteMod) {
        if (!ELITE_MODS[enemy.eliteMod]) {
          throw new Error(`The first game has no elite modifier "${enemy.eliteMod}".`);
        }
        applyEliteMod(made, enemy.eliteMod);
      }
      return Object.assign(made, {
        health: made.maxHealth * (enemy.health / enemy.maxHealth),
        facingAngle: enemy.facingAngle,
        attackState: enemy.attackState,
        attackTimer: enemy.attackTimer,
        bob: enemy.bob,
      });
    });
    state.pickups = from.pickups.map((pickup) => ({ x: pickup.x, y: pickup.y, type: pickup.type, bob: 0, radius: 0.18 }));
    state.projectiles = [];
    state.hazards = [];
    state.particles = [];
    state.damageNumbers = [];
    state.bannerTimer = 0;
    banner.classList.add("hidden");
    rebuildFlowField();
    if (from.awaitingBuffPick) {
      state.intermissionChoices = from.intermissionChoices.map((offer) => ({ ...offer }));
      state.pendingBuffChoice = null;
      state.awaitingBuffPick = true;
      state.paused = true;
      showOverlay("intermission");
      pump(20);
    } else {
      // One round, as dev/runs/compare.js fires it.
      for (let i = 0; i < RCDEV_SLICES.ACTION_FRAMES[state.activeWeaponId]; i += 1) {
        state.player.health = state.player.maxHealth;
        if (i === 0) {
          fireActiveWeapon();
        }
        pump(1);
      }
    }
    document.title = "done";
  } catch (error) {
    fail(error);
  }
})();
