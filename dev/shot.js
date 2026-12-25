"use strict";

// Dev only. Loads the real game page into this one, with its frame loop stopped, so a headless
// browser can photograph exact moments.
//   dev/shot.html?run=<name>&...   loads dev/runs/<name>.js, which registers RCDEV.runs[<name>].
// A run gets `api` (below) and the query parameters. Frames it captures are laid out as a contact
// sheet; a run that captures nothing leaves the live game on screen (for interface shots).
// See shot.sh for the command that takes the picture. Needs http://, not file://.

const RCDEV = { runs: {} };
// What the look-dev lab loads, and after which of the game's own scripts.
const LAB = {
  "js/render/rig.js": ["dev/lab/materials.js"],
  "js/render/stage.js": ["dev/lab/stage.js"],
  "js/render/renderer.js": ["dev/lab/shaders.js", "dev/lab/renderer.js"],
};

(async function () {
  const params = Object.fromEntries(new URLSearchParams(location.search));
  const sheet = document.getElementById("devSheet");
  const errorNode = document.getElementById("devError");
  const stamp = Date.now();

  function fail(error) {
    errorNode.textContent = `${error.stack || error}`;
    document.title = "failed";
  }
  window.addEventListener("error", (event) => fail(event.error || event.message));

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${src}?t=${stamp}`;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`${src} did not load.`));
      document.body.append(script);
    });
  }

  try {
    const page = new DOMParser().parseFromString(await (await fetch(`index.html?t=${stamp}`)).text(), "text/html");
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

    // ?hold=portrait, ?hold=side: the page as a phone has it from its first script on, held
    // upright or on its side. A desk browser has no coarse pointer to answer js/ui/hold.js and
    // js/ui/touch.js with, so this answers for it.
    if (params.hold === "portrait" || params.hold === "side") {
      const matchMedia = window.matchMedia.bind(window);
      const upright = params.hold === "portrait";
      window.matchMedia = (query) =>
        query.includes("pointer: coarse") ? { matches: upright || !query.includes("orientation: portrait"), addEventListener() {} } : matchMedia(query);
      // An iPhone's browser has no pointer lock, not even the calls for one. Code that makes one
      // unguarded must fail here as it does there.
      delete Document.prototype.exitPointerLock;
      delete Document.prototype.pointerLockElement;
      delete Element.prototype.requestPointerLock;
    }
    // ?seed=<n>: the same arena and the same dice every time, for pictures that are compared.
    // The game draws its seed, and its effects their scatter, from Math.random.
    if (params.seed) {
      let a = Number(params.seed) >>> 0;
      Math.random = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    // The game's own frame loop never starts, so the run decides exactly how much time passes.
    // A run that wants the browser's real frames (live.js) asks for them through RCDEV.requestFrame.
    RCDEV.requestFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = () => 0;
    // ?ui=off leaves the interface out, for runs that only photograph the 3D view.
    const noInterface = params.ui === "off";
    for (const src of sources) {
      if (noInterface && src.includes("js/ui/")) {
        continue;
      }
      if (noInterface && src.endsWith("js/main.js")) {
        const nothing = () => {};
        window.RC.ui = {
          dom: { requireElement: (id) => document.getElementById(id) || document.body.appendChild(Object.assign(document.createElement("div"), { id })) },
          createFeedback: () => ({ reset: nothing, hitConfirm: nothing, damageNumber: nothing, damageIndicator: nothing, aimAt: nothing, update: nothing }),
          createInterface: () => ({ update: nothing, handleKey: () => false }),
          createTouch: () => ({ active: false, update: nothing }),
          createPad: () => ({ update: nothing, giveUp: nothing, busy: () => false }),
          createDeath: () => ({ active: false, fall: 0, derez: 0, black: 0, update: nothing, whenDone: (callback) => callback() }),
          createFilm: () => ({ update: nothing }),
        };
      }
      await loadScript(src);
      // ?lab=1: the look-dev lab (dev/lab/) is laid over the renderer as it loads.
      if (params.lab) {
        for (const extra of LAB[src] || []) {
          await loadScript(extra);
        }
      }
    }

    const RC = window.RC;
    let timestamp = 1e7;
    const api = {
      RC,
      sim: RC.debug.sim,
      state: RC.debug.sim.state,
      // Advances the whole game (sim, picture, interface) by n frames of 1/60 s.
      pump(n = 1) {
        for (let i = 0; i < n; i += 1) {
          timestamp += 1000 / 60;
          RC.debug.tick(timestamp);
        }
      },
      // For a run that plays down through waves and is not about bosses: a capstone that waits
      // is walked in to, and its film skipped. (The run then fells it as it fells any hostile.)
      meetBoss() {
        const { sim } = RC.debug;
        if (sim.state.awaited) {
          sim.enterGate();
        }
        if (RC.debug.scene.bosses.filming) {
          RC.debug.scene.bosses.skip();
        }
      },
      // Draws the frame again with no time passing: the same moment, for a picture of it under
      // other settings of the renderer.
      redraw() {
        RC.debug.tick(timestamp);
      },
      // Copies the 3D view as it stands into the contact sheet. Call right after pump() or a draw.
      capture(label) {
        const figure = document.createElement("figure");
        const image = new Image();
        image.src = document.getElementById("game").toDataURL("image/jpeg", 0.9);
        const caption = document.createElement("figcaption");
        caption.textContent = label;
        figure.append(image, caption);
        sheet.append(figure);
      },
      click(selector) {
        const node = document.querySelector(selector);
        if (!node) {
          throw new Error(`Nothing matches "${selector}".`);
        }
        node.click();
      },
      key(code, key = "") {
        window.dispatchEvent(new KeyboardEvent("keydown", { code, key, bubbles: true, cancelable: true }));
      },
    };

    const name = params.run;
    if (!/^[a-z0-9-]+$/.test(name || "")) {
      throw new Error("shot.html needs ?run=<name> (lowercase letters, digits, dashes).");
    }
    await loadScript(`dev/runs/${name}.js`);
    await RCDEV.runs[name](api, params);

    if (sheet.children.length) {
      sheet.style.setProperty("--columns", params.columns || "3");
      sheet.style.display = "grid";
      await Promise.all([...sheet.querySelectorAll("img")].map((image) => image.decode()));
    }
    document.title = "done";
  } catch (error) {
    fail(error);
  }
})();
