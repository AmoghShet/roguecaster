(function () {
  "use strict";
  const RC = globalThis.RC;

  // Semantics of range/int/pick/shuffle match v1's rand/randInt/pick/shuffle exactly;
  // only the source of randomness differs. `next` returns a float in [0, 1).
  function rngFromSource(next) {
    function range(min, max) {
      return min + next() * (max - min);
    }

    function int(min, max) {
      return Math.floor(range(min, max + 1));
    }

    function pick(list) {
      return list[Math.floor(next() * list.length)];
    }

    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }

    return { next, range, int, pick, shuffle };
  }

  // Seeded mulberry32.
  function createRng(seed) {
    let s = seed >>> 0;
    return rngFromSource(() => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    });
  }

  RC.core.createRng = createRng;
  RC.core.rngFromSource = rngFromSource;
})();
