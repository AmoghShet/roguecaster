(function () {
  "use strict";
  const RC = globalThis.RC;
  const { VIEW_WIDTH, VIEW_HEIGHT } = RC.data.constants;
  const { POWERUP_DEFS } = RC.data.powerups;
  const { isFloorCell } = RC.core.grid;
  const { clamp } = RC.core.math;
  const { requireElement } = RC.ui.dom;

  const PADDING = 8;
  const TAU = Math.PI * 2;

  // Drawn in v1's 960x540 pixel units so cell and marker sizes match v1 at any stage size.
  function createMinimap(sim) {
    const canvas = requireElement("minimap");
    const stage = requireElement("stage");
    const ctx = canvas.getContext("2d");
    let layout = "";

    function dot(x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
    }

    function draw() {
      const state = sim.state;
      if (state.mapWidth === 0 || state.mapHeight === 0) {
        canvas.classList.add("hidden");
        return;
      }
      canvas.classList.remove("hidden");

      const cellSize = clamp(170 / Math.max(state.mapWidth, state.mapHeight, 1), 4, 6);
      const mapWidth = state.mapWidth * cellSize;
      const mapHeight = state.mapHeight * cellSize;
      const boxWidth = mapWidth + PADDING * 2;
      const boxHeight = mapHeight + PADDING * 2;
      const pixelScale = (stage.clientWidth / VIEW_WIDTH) * window.devicePixelRatio;
      const pixelWidth = Math.max(1, Math.round(boxWidth * pixelScale));
      const pixelHeight = Math.max(1, Math.round(boxHeight * pixelScale));
      const nextLayout = `${boxWidth}:${boxHeight}:${pixelWidth}:${pixelHeight}`;
      if (nextLayout !== layout) {
        layout = nextLayout;
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        canvas.style.width = `${(boxWidth / VIEW_WIDTH) * 100}%`;
        canvas.style.height = `${(boxHeight / VIEW_HEIGHT) * 100}%`;
      }

      const px = (worldX) => PADDING + worldX * cellSize;
      const py = (worldY) => PADDING + worldY * cellSize;

      ctx.setTransform(pixelWidth / boxWidth, 0, 0, pixelHeight / boxHeight, 0, 0);
      ctx.clearRect(0, 0, boxWidth, boxHeight);
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = "rgba(6, 10, 18, 0.74)";
      ctx.fillRect(0, 0, boxWidth, boxHeight);

      for (let y = 0; y < state.mapHeight; y += 1) {
        for (let x = 0; x < state.mapWidth; x += 1) {
          ctx.fillStyle = isFloorCell(state.map, x, y) ? "rgba(141,255,216,0.1)" : "rgba(255,140,66,0.16)";
          ctx.fillRect(px(x), py(y), cellSize - 1, cellSize - 1);
        }
      }

      for (const pickup of state.pickups) {
        ctx.fillStyle = POWERUP_DEFS[pickup.type].color;
        dot(px(pickup.x), py(pickup.y), 2.2);
        ctx.fill();
      }

      for (const hazard of state.hazards) {
        ctx.fillStyle = `${hazard.color}44`;
        dot(px(hazard.x), py(hazard.y), Math.max(2.6, hazard.radius * cellSize * 0.9));
        ctx.fill();
        ctx.strokeStyle = hazard.color;
        ctx.lineWidth = 1;
        dot(px(hazard.x), py(hazard.y), Math.max(3.2, hazard.radius * cellSize));
        ctx.stroke();
      }

      for (const enemy of state.enemies) {
        ctx.fillStyle = enemy.color;
        dot(px(enemy.x), py(enemy.y), enemy.isElite ? 3.1 : 2.4);
        ctx.fill();

        if (enemy.isElite || enemy.attackState === "windup" || enemy.markedIntensity > 0) {
          ctx.strokeStyle = enemy.isElite ? enemy.eliteAccent : "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = enemy.markedIntensity > 0 ? 0.55 + enemy.markedIntensity * 0.35 : 0.9;
          dot(
            px(enemy.x),
            py(enemy.y),
            enemy.markedIntensity > 0 || enemy.isElite ? 4.1 + enemy.markedIntensity * 1.4 : 3.4,
          );
          ctx.stroke();
          ctx.globalAlpha = 0.88;
        }
      }

      const player = state.player;
      ctx.fillStyle = "#ffffff";
      dot(px(player.x), py(player.y), 3.2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(px(player.x), py(player.y));
      ctx.lineTo(px(player.x + Math.cos(player.angle) * 1.3), py(player.y + Math.sin(player.angle) * 1.3));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    return { draw };
  }

  RC.ui.createMinimap = createMinimap;
})();
