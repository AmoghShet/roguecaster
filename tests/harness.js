"use strict";

// Shared by the Node tests: loads v2's sim scripts, and runs v1's game.js in a vm context with
// DOM stubs so v2 can be compared against the game it was transcribed from.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const V2_JS = path.join(ROOT, "js");

const CORE_AND_DATA = [
  "core/namespace.js",
  "core/rng.js",
  "core/math.js",
  "core/grid.js",
  "core/settings.js",
  "data/constants.js",
  "data/weapons.js",
  "data/powerups.js",
  "data/enemies.js",
  "data/upgrades.js",
  "data/modules.js",
  "data/waves.js",
  "data/archive.js",
  "data/audio.js",
  "data/cheats.js",
  "data/copy.js",
  "data/v3.js",
  "data/bosses.js",
];

const SIM = ["sim/core.js", "sim/arena.js", "sim/player.js", "sim/combat.js", "sim/enemies.js", "sim/waves.js", "sim/meta.js", "sim/v3.js", "sim/views.js", "sim/ground.js", "sim/twists.js", "sim/formations.js", "sim/muster.js", "sim/caches.js", "sim/modules.js", "sim/refit.js", "sim/districts.js", "sim/annexes.js", "sim/armaments.js", "sim/seals.js", "sim/hostiles.js", "sim/rams.js", "sim/mites.js", "sim/sighters.js", "sim/shades.js", "sim/supplies.js", "sim/arrivals.js", "sim/grenades.js", "sim/chart.js", "sim/edges.js", "sim/starts.js", "sim/notes.js", "sim/grounds.js", "sim/bosses.js", "sim/bosses/riser.js", "sim/bosses/blackheat.js", "sim/bosses/assay.js", "sim/bosses/die.js", "sim/bosses/swarf.js", "sim/bosses/mill.js", "sim/bosses/salamander.js"];

function loadV2(files) {
  for (const file of files) {
    require(path.join(V2_JS, file));
  }
  return globalThis.RC;
}

function createStorage() {
  const values = new Map();
  return {
    values,
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
  };
}

function loadV1() {
  function makeElement(id) {
    const classes = new Set();
    return {
      id,
      width: 960,
      height: 540,
      tabIndex: 0,
      textContent: "",
      innerHTML: "",
      dataset: {},
      style: {},
      classList: {
        add: (name) => classes.add(name),
        remove: (name) => classes.delete(name),
        toggle: (name, force) => {
          const on = force === undefined ? !classes.has(name) : Boolean(force);
          if (on) {
            classes.add(name);
          } else {
            classes.delete(name);
          }
          return on;
        },
        contains: (name) => classes.has(name),
      },
      addEventListener() {},
      getContext: () => ({}),
      querySelectorAll: () => [],
      closest: () => null,
      focus() {},
      requestPointerLock() {},
    };
  }

  const elements = new Map();
  const sandbox = {
    console,
    document: {
      pointerLockElement: null,
      getElementById(id) {
        if (!elements.has(id)) {
          elements.set(id, makeElement(id));
        }
        return elements.get(id);
      },
      addEventListener() {},
      exitPointerLock() {},
    },
    localStorage: createStorage(),
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    addEventListener() {},
    setTimeout: () => 0,
    close() {},
    location: { protocol: "file:" },
    Audio: class {
      constructor() {
        this.paused = true;
        this.volume = 1;
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
      addEventListener() {}
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  const source = fs.readFileSync(path.join(ROOT, "v1", "game.js"), "utf8");
  vm.runInContext(`${source}\n;globalThis.__state = state;`, sandbox, { filename: "game.js" });
  sandbox.setRandom = (fn) => {
    sandbox.__random = fn;
    vm.runInContext("Math.random = __random;", sandbox);
  };
  return sandbox;
}

function createChecker() {
  let passed = 0;
  const failures = [];
  return {
    check(label, condition, detail = "") {
      if (condition) {
        passed += 1;
        return true;
      }
      failures.push(detail ? `${label}: ${detail}` : label);
      return false;
    },
    report(name) {
      for (const failure of failures.slice(0, 40)) {
        console.error(`FAIL ${failure}`);
      }
      if (failures.length > 40) {
        console.error(`... and ${failures.length - 40} more`);
      }
      console.log(`${name}: ${passed} checks passed, ${failures.length} failed`);
      process.exit(failures.length ? 1 : 0);
    },
  };
}

module.exports = { CORE_AND_DATA, SIM, loadV2, loadV1, createStorage, createChecker };
