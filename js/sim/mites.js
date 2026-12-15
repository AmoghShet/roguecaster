(function () {
  "use strict";
  const RC = globalThis.RC;
  const { MITE_RULES } = RC.data.v3;

  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // Floor near a point where a body of that size can stand, nearest first by foot.
  function standingRoom(sim, x, y, size, reach) {
    const start = [Math.floor(x), Math.floor(y)];
    const seen = new Set([start.join()]);
    const queue = [[...start, 0]];
    const cells = [];
    for (let at = 0; at < queue.length; at += 1) {
      const [cellX, cellY, steps] = queue[at];
      if (sim.canOccupyPoint(cellX + 0.5, cellY + 0.5, size)) {
        cells.push({ x: cellX + 0.5, y: cellY + 0.5 });
      }
      if (steps >= reach) {
        continue;
      }
      for (const [dx, dy] of CARDINALS) {
        const key = `${cellX + dx},${cellY + dy}`;
        if (!seen.has(key) && sim.isFloorCell(cellX + dx, cellY + dy)) {
          seen.add(key);
          queue.push([cellX + dx, cellY + dy, steps + 1]);
        }
      }
    }
    return cells;
  }

  // Casts one clutch into the wave being fought, together, placed as a wave's hostiles are.
  RC.sim.proto.castMiteClutch = function () {
    const first = this.castHostileIn("mite");
    const room = standingRoom(this, first.x, first.y, first.size, Math.ceil(MITE_RULES.spread));
    const clutch = [first];
    for (let place = 1; place < MITE_RULES.clutch; place += 1) {
      const cell = room[place % room.length];
      clutch.push(this.castHostile("mite", cell.x, cell.y, this.v3.castIn));
    }
    return clutch;
  };

  // Mites (V3, MITE_RULES). v1 places every hostile of a wave apart from the others; Mites are
  // then gathered into clutches, each round the place its first was given, and every
  // `marksEvery`th is the one that pays a mark. This file loads before sim/arrivals.js, so the
  // wave is still in state.enemies when it is read here.
  RC.sim.wiring.push((sim) => {
    sim.on("waveStarted", () => {
      if (sim.v3.classic) {
        return;
      }
      const mites = sim.state.enemies.filter((hostile) => hostile.type === "mite");
      mites.forEach((mite, index) => {
        mite.points = index % MITE_RULES.marksEvery === 0 ? 1 : 0;
      });
      // A clutch lands where a wave may: no farther from the frame than any hostile is cast.
      const arrival = new Set(sim.getArrivalCells().map((cell) => `${cell.x},${cell.y}`));
      for (let first = 0; first < mites.length; first += MITE_RULES.clutch) {
        const clutch = mites.slice(first, first + MITE_RULES.clutch);
        const room = standingRoom(sim, clutch[0].x, clutch[0].y, clutch[0].size, Math.ceil(MITE_RULES.spread))
          .filter((cell) => arrival.has(`${Math.floor(cell.x)},${Math.floor(cell.y)}`));
        clutch.forEach((mite, place) => {
          const cell = room[place % room.length];
          // Several to a cell where there is little floor: they push apart as they move off.
          const offset = (Math.floor(place / room.length) + 1) * 0.12 * (place >= room.length ? 1 : 0);
          mite.x = cell.x + offset;
          mite.y = cell.y;
          mite.attackTargetX = mite.x;
          mite.attackTargetY = mite.y;
          mite.anchorX = mite.x;
          mite.anchorY = mite.y;
        });
      }
    });
  });
})();
