(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { PLOT_RULES } = RC.data.v3;

  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // The chart (V3): the ground the plot may draw (PLOT_RULES). state.chart:
  //   cells      one per cell of the map: 1 where the frame has walked within reach
  //   width, height, originX, originY   the map those cells were laid out for
  //   cellX, cellY   the frame's cell when the chart was last added to
  // "charted" { by } is the event: "walk" when the frame's steps added to it, "ground" when the
  // map changed under it.
  function createChart() {
    return { cells: new Uint8Array(0), width: 0, height: 0, originX: 0, originY: 0, cellX: -1, cellY: -1 };
  }

  // The map may have a new size or origin (a stage), or new walls (a recast): what was charted
  // is carried to where it now lies, and nothing that is not floor stays charted.
  function settle(sim) {
    const state = sim.state;
    const { chart, map } = state;
    const moved = chart.width !== state.mapWidth || chart.height !== state.mapHeight || chart.originX !== state.arenaOriginX || chart.originY !== state.arenaOriginY;
    const cells = moved ? new Uint8Array(state.mapWidth * state.mapHeight) : chart.cells;
    if (moved) {
      const dx = chart.originX - state.arenaOriginX;
      const dy = chart.originY - state.arenaOriginY;
      for (let y = 0; y < chart.height; y += 1) {
        for (let x = 0; x < chart.width; x += 1) {
          const toX = x + dx;
          const toY = y + dy;
          if (chart.cells[y * chart.width + x] === 1 && toX >= 0 && toY >= 0 && toX < state.mapWidth && toY < state.mapHeight) {
            cells[toY * state.mapWidth + toX] = 1;
          }
        }
      }
      state.chart = { cells, width: state.mapWidth, height: state.mapHeight, originX: state.arenaOriginX, originY: state.arenaOriginY, cellX: -1, cellY: -1 };
    }
    for (let index = 0; index < cells.length; index += 1) {
      if (map.cells[index] !== 1) {
        cells[index] = 0;
      }
    }
  }

  // Charts the floor within reach of the frame. Returns how many cells that added.
  function chartAround(sim) {
    const { chart, player, mapWidth } = sim.state;
    chart.cellX = Math.floor(player.x);
    chart.cellY = Math.floor(player.y);
    if (!sim.isFloorCell(chart.cellX, chart.cellY)) {
      return 0;
    }
    let added = 0;
    let edge = [[chart.cellX, chart.cellY]];
    const seen = new Set([chart.cellY * mapWidth + chart.cellX]);
    for (let steps = 0; steps <= PLOT_RULES.reach && edge.length; steps += 1) {
      const next = [];
      for (const [x, y] of edge) {
        const index = y * mapWidth + x;
        if (chart.cells[index] !== 1) {
          chart.cells[index] = 1;
          added += 1;
        }
        for (const [dx, dy] of CARDINALS) {
          const key = (y + dy) * mapWidth + x + dx;
          if (!seen.has(key) && sim.isFloorCell(x + dx, y + dy)) {
            seen.add(key);
            next.push([x + dx, y + dy]);
          }
        }
      }
      edge = next;
    }
    return added;
  }

  // Whether the cell is charted. Classic has no chart: everything is. So it is while the "nofog"
  // test code is on (state.fullPlot).
  proto.isCharted = function (cellX, cellY) {
    const { chart } = this.state;
    if (this.v3.classic || this.state.fullPlot) {
      return true;
    }
    return cellX >= 0 && cellY >= 0 && cellX < chart.width && cellY < chart.height && chart.cells[cellY * chart.width + cellX] === 1;
  };

  // Whether the plot shows a hostile standing at x, y.
  proto.plotsHostileAt = function (x, y) {
    const state = this.state;
    return state.enemies.length + state.arriving.hostiles.length <= PLOT_RULES.stragglers || this.isCharted(Math.floor(x), Math.floor(y));
  };

  // What the plot shows of a wave arriving, charted ground or not: where each hostile is being
  // cast in, and where each of the last to land came down, going out (`shown` from 1 to 0).
  // state.landed: [{ x, y, color, until }].
  proto.plottedArrivals = function () {
    const state = this.state;
    return [
      ...state.arriving.hostiles.map(({ x, y, color }) => ({ x, y, color, shown: 1 })),
      ...state.landed
        .filter(({ until }) => until > state.time)
        .map(({ x, y, color, until }) => ({ x, y, color, shown: (until - state.time) / PLOT_RULES.landed })),
    ];
  };

  RC.sim.wiring.push((sim) => {
    sim.state.chart = createChart();
    sim.state.landed = [];
    sim.on("runReset", () => {
      sim.state.chart = createChart();
      sim.state.landed = [];
    });
    sim.on("arrivalsLanded", ({ hostiles }) => {
      const until = sim.state.time + PLOT_RULES.landed;
      sim.state.landed = hostiles.map(({ x, y, color }) => ({ x, y, color, until }));
    });
    // An annex recast is ground the frame has not walked: the same doors, a new layout inside.
    sim.on("groundRecast", ({ cells }) => {
      settle(sim);
      const { chart } = sim.state;
      for (const cell of cells) {
        chart.cells[cell.y * chart.width + cell.x] = 0;
      }
    });
    sim.on("arenaChanged", () => {
      settle(sim);
      chartAround(sim);
      sim.emit("charted", { by: "ground" });
    });
    sim.on("tick", () => {
      const { chart, player } = sim.state;
      if (Math.floor(player.x) === chart.cellX && Math.floor(player.y) === chart.cellY) {
        return;
      }
      if (chartAround(sim) > 0) {
        sim.emit("charted", { by: "walk" });
      }
    });
  });
})();
