(function () {
  "use strict";
  const RC = globalThis.RC;
  const { EDGE_RULES } = RC.data.v3;
  const { normalizeAngle, lerp, clamp } = RC.core.math;

  const CARDINALS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const SIDES = ["left", "right", "behind"];

  // The view's edge (V3, EDGE_RULES). state.edges, one entry for each of left, right, behind:
  //   level    0 for nothing out of view there, up to 1 for a hostile a step away
  //   urgent   a hostile there is winding up a strike with nothing between it and the frame
  // "edgeLit" { side } is the event, when a side with nothing on it gains something.
  function createEdges() {
    return Object.fromEntries(SIDES.map((side) => [side, { level: 0, urgent: false }]));
  }

  // Where a hostile will come into the frame's view: where it stands if nothing is between them,
  // or else the first cell on its way to the frame from which the frame can be seen. Null when
  // that is more than `steps` cells along its way.
  function showsAt(sim, hostile, steps) {
    const state = sim.state;
    const { player, flowField, mapWidth } = state;
    if (sim.hasClearPath(hostile.x, hostile.y, player.x, player.y)) {
      return hostile;
    }
    let x = Math.floor(hostile.x);
    let y = Math.floor(hostile.y);
    for (let walked = 0; walked < steps; walked += 1) {
      let best = sim.getFlowValueAt(x + 0.5, y + 0.5);
      let next = null;
      for (const [dx, dy] of CARDINALS) {
        if (sim.isFloorCell(x + dx, y + dy) && flowField[(y + dy) * mapWidth + x + dx] < best) {
          best = flowField[(y + dy) * mapWidth + x + dx];
          next = [x + dx, y + dy];
        }
      }
      if (!next) {
        return null;
      }
      [x, y] = next;
      if (sim.hasClearPath(x + 0.5, y + 0.5, player.x, player.y)) {
        return { x: x + 0.5, y: y + 0.5 };
      }
    }
    return null;
  }

  // The hostiles worth a mark when they are out of view, as { at, level, urgent }: `at` is the
  // hostile, or one still arriving. state.threats.
  function readThreats(sim) {
    const state = sim.state;
    const { player } = state;
    const threats = [];
    const nearness = (hostile) => {
      const steps = sim.getFlowValueAt(hostile.x, hostile.y);
      return steps <= EDGE_RULES.near ? lerp(1, EDGE_RULES.faint, clamp((steps - 1) / (EDGE_RULES.near - 1), 0, 1)) : 0;
    };
    for (const hostile of state.enemies) {
      if (hostile.health <= 0) {
        continue;
      }
      const windingUp = hostile.attackState === "windup" && sim.hasClearPath(hostile.x, hostile.y, player.x, player.y);
      const level = windingUp ? 1 : nearness(hostile);
      if (level > 0) {
        threats.push({ at: hostile, level, urgent: windingUp });
      }
    }
    for (const hostile of state.arriving.hostiles) {
      const level = nearness(hostile);
      if (level > 0) {
        threats.push({ at: hostile, level, urgent: false });
      }
    }
    return threats;
  }

  function readEdges(sim, threats) {
    const { player } = sim.state;
    const edges = createEdges();
    for (const { at, level, urgent } of threats) {
      const point = showsAt(sim, at, EDGE_RULES.near);
      if (!point) {
        continue;
      }
      const bearing = normalizeAngle(Math.atan2(point.y - player.y, point.x - player.x) - player.angle);
      if (Math.abs(bearing) <= EDGE_RULES.cone) {
        continue;
      }
      const edge = edges[Math.abs(bearing) > EDGE_RULES.behind ? "behind" : bearing > 0 ? "right" : "left"];
      edge.level = Math.max(edge.level, level);
      edge.urgent = edge.urgent || urgent;
    }
    return edges;
  }

  RC.sim.wiring.push((sim) => {
    sim.state.edges = createEdges();
    sim.state.threats = [];
    sim.on("runReset", () => {
      sim.state.edges = createEdges();
      sim.state.threats = [];
    });
    sim.on("tick", () => {
      if (sim.v3.classic) {
        return;
      }
      const before = sim.state.edges;
      const threats = readThreats(sim);
      sim.state.threats = threats;
      // Seen from overhead nothing is out of view by the way the frame faces. The picture has
      // its own edges, and the threats off them are marked there (render/scene.js).
      const edges = sim.overhead ? createEdges() : readEdges(sim, threats);
      sim.state.edges = edges;
      for (const side of SIDES) {
        if (edges[side].level > 0 && before[side].level === 0) {
          sim.emit("edgeLit", { side });
        }
      }
    });
  });
})();
