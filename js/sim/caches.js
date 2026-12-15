(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { CACHE_RULES, CACHE_COPY, DISTRICTS, FORMATIONS, MITE_RULES } = RC.data.v3;
  const { RUN_BUFF_LANES } = RC.data.constants;
  const { MODULE_VARIANTS } = RC.data.modules;
  const { distance, clamp } = RC.core.math;

  // The cache (V3, CACHE_RULES). state.cache:
  //   ring   { x, y, radius, cells, inside } on the newest ground, or null: none this wave
  //   zone   the district the ring is in (an index into DISTRICTS)
  //   need   kills made from inside the ring that open it; set once the wave is drawn
  //   kills  those made so far
  //   open   whether it has been opened
  //   prize  what the cache of the wave just cleared pays at the refit now open: {} for nothing,
  //          or { intercept: true } and whatever its district's cache adds (DISTRICTS[n].cache)
  // Events: "cacheMarked" {}, "cacheOpened" {}.
  function createCacheState() {
    return { ring: null, zone: 0, need: 0, kills: 0, open: false, prize: {} };
  }

  function variant(id) {
    return MODULE_VARIANTS.find((entry) => entry.id === id);
  }

  // The newest ground there is: floor that has just opened, or else the district opened last.
  function newestGround(sim) {
    const state = sim.state;
    const fresh = state.newGround ? state.newGround.cells : [];
    if (fresh.length >= CACHE_RULES.leastGround) {
      return fresh;
    }
    let newest = 0;
    for (const cell of state.floorCells) {
      newest = Math.max(newest, sim.zoneAt(cell.x, cell.y));
    }
    return state.floorCells.filter((cell) => sim.zoneAt(cell.x, cell.y) === newest);
  }

  // Called as a wave begins, once the ground has grown: the wave's ring is marked on the most
  // open dry floor of the newest ground, away from the frame.
  proto.markCache = function () {
    const state = this.state;
    const { player } = state;
    state.cache = createCacheState();
    if (this.v3.classic || state.wave < CACHE_RULES.firstWave) {
      return;
    }
    const scored = newestGround(this)
      .filter((cell) => !this.isSlagCell(cell.x, cell.y) && distance(cell.x + 0.5, cell.y + 0.5, player.x, player.y) >= CACHE_RULES.clearOfFrame)
      .map((cell) => {
        let open = 0;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            open += this.isFloorCell(cell.x + dx, cell.y + dy) ? 1 : 0;
          }
        }
        return { cell, open };
      })
      .sort((a, b) => b.open - a.open);
    if (!scored.length) {
      return;
    }
    const pick = this.v3.cacheRng.pick(scored.slice(0, 6)).cell;
    state.cache.ring = this.markRoom(pick, CACHE_RULES.radius);
    state.cache.zone = this.zoneAt(pick.x, pick.y);
    this.emit("cacheMarked", {});
  };

  proto.isInCache = function () {
    const { ring } = this.state.cache;
    const { player } = this.state;
    return Boolean(ring) && ring.inside.has(`${Math.floor(player.x)},${Math.floor(player.y)}`);
  };

  // Called when a wave is cleared: an opened cache becomes the prize of the refit now opening.
  proto.settleCache = function () {
    const { cache } = this.state;
    const prize = cache.ring && cache.open ? { intercept: true, ...(DISTRICTS[cache.zone].cache || {}) } : {};
    this.state.cache = { ...createCacheState(), prize };
  };

  proto.getCachePrize = function () {
    return this.state.cache.prize;
  };

  // Called once the refit's other cards are settled: an opened cache cuts one of them for the
  // wave ahead. The intercept is a module that answers the formation forecast and is neither
  // seated nor on the table, and it takes the place of its own lane's card; where the save's pool
  // holds no answer, any module, overclocked. A lane whose card is an armament keeps it.
  proto.offerIntercept = function () {
    const state = this.state;
    const { prize } = state.cache;
    if (!prize.intercept) {
      return;
    }
    const offers = state.intermissionChoices;
    const open = new Map(offers.filter((offer) => offer.kind === "module").map((offer) => [this.getRunBuff(offer.id).lane, offer]));
    const pool = [...open.keys()].flatMap((lane) => this.getModulePool(lane));
    const taken = new Set([
      ...RUN_BUFF_LANES.map((lane) => state.runBuffs[lane]?.id),
      ...offers.map((offer) => offer.id),
    ]);
    const wanted = new Set(state.formation.next.flatMap((id) => FORMATIONS[id].answers));
    const fresh = pool.filter((id) => !taken.has(id));
    const answers = fresh.filter((id) => wanted.has(id));
    const from = answers.length ? answers : fresh;
    if (!from.length) {
      return;
    }
    const overpressure = state.refit.result?.id === "overpressure";
    const grade = variant(prize.overclock || overpressure || !answers.length ? "overclocked" : "tuned");
    const id = this.v3.cacheRng.pick(from);
    offers[offers.indexOf(open.get(this.getRunBuff(id).lane))] = {
      kind: "module",
      offerId: `intercept-${this.v3.nextId++}`,
      id,
      powerScale: grade.scale,
      variantId: grade.id,
      variantLabel: grade.label,
      intercept: true,
    };
  };

  RC.sim.wiring.push((sim) => {
    sim.state.cache = createCacheState();
    sim.on("runReset", () => {
      sim.state.cache = createCacheState();
    });
    // What opens it is a share of the wave, counted as the wave is drawn; a Mite is a third of a hostile.
    sim.on("waveStarted", () => {
      const { cache, enemies, arriving } = sim.state;
      if (!cache.ring) {
        return;
      }
      const wave = [...enemies, ...arriving.hostiles].reduce((sum, hostile) => sum + (hostile.type === "mite" ? MITE_RULES.killShare : 1), 0);
      cache.need = clamp(Math.ceil(wave * CACHE_RULES.share), CACHE_RULES.least, CACHE_RULES.most);
    });
    sim.on("enemyKilled", ({ enemy }) => {
      const { cache } = sim.state;
      if (!cache.ring || cache.open || !sim.isInCache()) {
        return;
      }
      cache.kills += enemy.type === "mite" ? MITE_RULES.killShare : 1;
      if (cache.kills >= cache.need - 1e-9) {
        cache.open = true;
        sim.playSfx("pickupCollect");
        sim.updateStatus(CACHE_COPY.opened);
        sim.emit("cacheOpened", {});
      }
    });
  });
})();
