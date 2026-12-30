(function () {
  "use strict";
  const RC = globalThis.RC;
  const { POWERUP_DEFS } = RC.data.powerups;
  const { DISTRICTS, SLAG_FLOOR, TWISTS } = RC.data.v3;
  const KILLBOX_COLOR = RC.data.v3.TWISTS.killbox.color;
  const CACHE_COLOR = RC.data.v3.CACHE_RULES.color;
  const RING_COLOR = RC.data.v3.HOSTILES.arrestor.color;
  // The most cells the plot shows across or down: the largest Foundry, which v1's plot was made
  // for. A bigger map (V3's districts) is shown as a window of this size that follows the frame.
  const MOST_CELLS = 39;
  const { isFloorCell } = RC.core.grid;
  const { clamp } = RC.core.math;
  const { requireElement, timedNote, V1_PIXEL_EM } = RC.ui.dom;

  // The name of a district the frame has just walked into for the first time in a descent,
  // small, at the foot of the plot: `wait` seconds after the crossing, for `shown` seconds, the
  // last `fade` of them going (styles: .plot-place).
  const PLACE = { wait: 0.65, shown: 2, fade: 0.4 };
  const PADDING = 6;
  const TAU = Math.PI * 2;
  const BACKING = "#0a080c";
  const WALL = "#2b1810";
  const PLAYER = "#f0e6d8";

  // The relay plot. Sizes are in v1's 960x540 pixel units so cells and markers match v1 at any
  // stage size; the static cell grid is painted once per arena change and blitted each frame.
  function createMinimap(sim) {
    const frame = requireElement("minimapFrame");
    const canvas = requireElement("minimap");
    const ctx = canvas.getContext("2d");
    const gridLayer = document.createElement("canvas");
    const gridCtx = gridLayer.getContext("2d");
    const stageNode = requireElement("stage");
    // The plot's em in CSS pixels: the stage's while it stands on the stage, its own on the
    // handheld's second screen. Its canvas is drawn at the size that makes it on screen.
    let em = parseFloat(getComputedStyle(frame).fontSize);
    new ResizeObserver(() => {
      em = parseFloat(getComputedStyle(frame).fontSize);
    }).observe(frame);
    let layout = "";
    let gridDirty = true;
    let shown = null;

    const placeNode = requireElement("plotPlace");
    const place = timedNote(placeNode, PLACE.fade);
    let placeWait = 0;
    sim.on("districtEntered", ({ district }) => {
      placeNode.textContent = district.label;
      placeWait = PLACE.wait;
    });
    sim.on("tick", ({ dt }) => {
      place.tick(dt);
      if (placeWait > 0) {
        placeWait -= dt;
        if (placeWait <= 0) {
          place.show(PLACE.shown);
        }
      }
    });
    sim.on("runReset", () => {
      placeWait = 0;
      place.clear();
    });

    sim.on("arenaChanged", () => {
      gridDirty = true;
    });
    sim.on("runReset", () => {
      gridDirty = true;
    });
    sim.on("charted", () => {
      gridDirty = true;
    });

    // Ground that has just opened is lit on the plot: its floor and the walls against it, all one
    // tone, so that where it lies shows and what is inside it does not.
    let washOf = null;
    let wash = [];
    function groundWash(state, ground) {
      if (ground !== washOf) {
        washOf = ground;
        const { mapWidth, mapHeight } = state;
        const covered = new Set();
        for (const cell of ground.cells) {
          covered.add(cell.y * mapWidth + cell.x);
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              const x = cell.x + dx;
              const y = cell.y + dy;
              if (x >= 0 && y >= 0 && x < mapWidth && y < mapHeight && !isFloorCell(state.map, x, y)) {
                covered.add(y * mapWidth + x);
              }
            }
          }
        }
        wash = [...covered].map((index) => ({ x: index % mapWidth, y: Math.floor(index / mapWidth) }));
      }
      return wash;
    }

    function setShown(on) {
      if (on !== shown) {
        shown = on;
        frame.classList.toggle("hidden", !on);
      }
    }

    // A wall is drawn where it stands against charted floor, corners included.
    function bordersCharted(state, x, y) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (isFloorCell(state.map, x + dx, y + dy) && sim.isCharted(x + dx, y + dy)) {
            return true;
          }
        }
      }
      return false;
    }

    // The whole map, without the plot's margin: draw() blits the part in view. Ground the frame
    // has not charted is left as backing.
    function paintGrid(state, cellSize, scaleX, scaleY) {
      gridLayer.width = Math.max(1, Math.round(state.mapWidth * cellSize * scaleX));
      gridLayer.height = Math.max(1, Math.round(state.mapHeight * cellSize * scaleY));
      gridCtx.fillStyle = BACKING;
      gridCtx.fillRect(0, 0, gridLayer.width, gridLayer.height);
      for (let y = 0; y < state.mapHeight; y += 1) {
        const top = Math.round(y * cellSize * scaleY);
        const bottom = Math.round(((y + 1) * cellSize - 1) * scaleY);
        for (let x = 0; x < state.mapWidth; x += 1) {
          const left = Math.round(x * cellSize * scaleX);
          const right = Math.round(((x + 1) * cellSize - 1) * scaleX);
          const cell = y * state.mapWidth + x;
          const floor = isFloorCell(state.map, x, y);
          if (floor ? !sim.isCharted(x, y) : !bordersCharted(state, x, y)) {
            continue;
          }
          gridCtx.fillStyle = !floor ? WALL : state.slag[cell] ? SLAG_FLOOR.plot : DISTRICTS[state.zones[cell]].look.plot;
          gridCtx.fillRect(left, top, Math.max(1, right - left), Math.max(1, bottom - top));
        }
      }
    }

    function square(x, y, half) {
      ctx.beginPath();
      ctx.rect(x - half, y - half, half * 2, half * 2);
    }

    function diamond(x, y, half) {
      ctx.beginPath();
      ctx.moveTo(x, y - half);
      ctx.lineTo(x + half, y);
      ctx.lineTo(x, y + half);
      ctx.lineTo(x - half, y);
      ctx.closePath();
    }

    function draw() {
      const state = sim.state;
      if (state.mapWidth === 0 || state.mapHeight === 0) {
        setShown(false);
        return;
      }
      setShown(true);

      const viewWidth = Math.min(state.mapWidth, MOST_CELLS);
      const viewHeight = Math.min(state.mapHeight, MOST_CELLS);
      const cellSize = clamp(170 / Math.max(viewWidth, viewHeight, 1), 4, 6);
      const boxWidth = viewWidth * cellSize + PADDING * 2;
      const boxHeight = viewHeight * cellSize + PADDING * 2;
      const originX = clamp(state.player.x - viewWidth / 2, 0, state.mapWidth - viewWidth);
      const originY = clamp(state.player.y - viewHeight / 2, 0, state.mapHeight - viewHeight);
      const pixelScale = em * V1_PIXEL_EM * window.devicePixelRatio;
      const pixelWidth = Math.max(1, Math.round(boxWidth * pixelScale));
      const pixelHeight = Math.max(1, Math.round(boxHeight * pixelScale));
      const nextLayout = `${boxWidth}:${boxHeight}:${pixelWidth}:${pixelHeight}:${state.mapWidth}:${state.mapHeight}`;
      if (nextLayout !== layout) {
        layout = nextLayout;
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        canvas.style.width = `${boxWidth * V1_PIXEL_EM}em`;
        canvas.style.height = `${boxHeight * V1_PIXEL_EM}em`;
        // The plot's size follows the arena: the touch layout hangs the rig under it, and the
        // HUD's top row stops short of it.
        stageNode.style.setProperty("--plot-height", boxHeight * V1_PIXEL_EM);
        stageNode.style.setProperty("--plot-width", boxWidth * V1_PIXEL_EM);
        gridDirty = true;
      }
      const scaleX = pixelWidth / boxWidth;
      const scaleY = pixelHeight / boxHeight;
      if (gridDirty) {
        gridDirty = false;
        paintGrid(state, cellSize, scaleX, scaleY);
      }

      const px = (worldX) => PADDING + (worldX - originX) * cellSize;
      const py = (worldY) => PADDING + (worldY - originY) * cellSize;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = BACKING;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const spanX = viewWidth * cellSize * scaleX;
      const spanY = viewHeight * cellSize * scaleY;
      ctx.drawImage(
        gridLayer,
        originX * cellSize * scaleX, originY * cellSize * scaleY, spanX, spanY,
        PADDING * scaleX, PADDING * scaleY, spanX, spanY,
      );
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      // Nothing outside the window is drawn over the plot's margin.
      ctx.save();
      ctx.beginPath();
      ctx.rect(PADDING, PADDING, viewWidth * cellSize, viewHeight * cellSize);
      ctx.clip();

      for (const pickup of state.pickups) {
        ctx.fillStyle = POWERUP_DEFS[pickup.type].color;
        diamond(px(pickup.x), py(pickup.y), 2.8);
        ctx.fill();
      }

      for (const hazard of state.hazards) {
        if (!sim.isCharted(Math.floor(hazard.x), Math.floor(hazard.y))) {
          continue;
        }
        ctx.fillStyle = `${hazard.color}44`;
        ctx.beginPath();
        ctx.arc(px(hazard.x), py(hazard.y), Math.max(2.6, hazard.radius * cellSize * 0.9), 0, TAU);
        ctx.fill();
        ctx.strokeStyle = hazard.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px(hazard.x), py(hazard.y), Math.max(3.2, hazard.radius * cellSize), 0, TAU);
        ctx.stroke();
      }

      // V3: the wave's killbox, and its vents (filled while they burn).
      const { killbox } = state.twists;
      if (killbox) {
        ctx.fillStyle = `${KILLBOX_COLOR}66`;
        for (const cell of killbox.cells) {
          ctx.fillRect(px(cell.x), py(cell.y), cellSize, cellSize);
        }
      }
      // The wave's cache shows through uncharted ground, as a Killbox does: it is where the
      // Relay invites the frame. Opened, it is only an outline.
      const { cache } = state;
      if (cache.ring) {
        ctx.fillStyle = `${CACHE_COLOR}${cache.open ? "22" : "77"}`;
        for (const cell of cache.ring.cells) {
          ctx.fillRect(px(cell.x), py(cell.y), cellSize, cellSize);
        }
      }
      for (const effect of state.groundEffects) {
        if (!sim.isCharted(Math.floor(effect.x), Math.floor(effect.y))) {
          continue;
        }
        ctx.strokeStyle = effect.color;
        ctx.fillStyle = effect.color;
        ctx.lineWidth = 1;
        diamond(px(effect.x), py(effect.y), Math.max(2.2, effect.radius * cellSize));
        if (effect.phase === "burn") {
          ctx.fill();
        } else {
          ctx.stroke();
        }
      }

      // Ground that has just opened is lit white, slowly pulsing. Its doors, where it has them,
      // are marked; if the nearest way in is off the plot, an arrow on the plot's edge points to it.
      const ground = state.newGround;
      if (ground && ground.cells.length) {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";
        ctx.globalAlpha = 0.1 + 0.17 * (1 + Math.sin(state.time * 6));
        for (const cell of groundWash(state, ground)) {
          ctx.fillRect(px(cell.x), py(cell.y), cellSize, cellSize);
        }
        // A door is a cell or two, so it is ringed as well as filled.
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(state.time * 9);
        ctx.lineWidth = 1;
        for (const door of ground.doors) {
          ctx.fillRect(px(door.x), py(door.y), cellSize, cellSize);
          ctx.strokeRect(px(door.x) - cellSize + 0.5, py(door.y) - cellSize + 0.5, cellSize * 3 - 1, cellSize * 3 - 1);
        }
        ctx.globalAlpha = 1;
        const entries = ground.doors.length ? ground.doors : ground.cells;
        const away = (cell) => Math.hypot(cell.x + 0.5 - state.player.x, cell.y + 0.5 - state.player.y);
        const nearest = entries.reduce((best, cell) => (away(cell) < away(best) ? cell : best));
        const goal = { x: nearest.x + 0.5, y: nearest.y + 0.5 };
        const offPlot = goal.x < originX || goal.x > originX + viewWidth || goal.y < originY || goal.y > originY + viewHeight;
        if (offPlot) {
          const bearing = Math.atan2(goal.y - state.player.y, goal.x - state.player.x);
          const ax = px(clamp(goal.x, originX + 1.5, originX + viewWidth - 1.5));
          const ay = py(clamp(goal.y, originY + 1.5, originY + viewHeight - 1.5));
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(ax + Math.cos(bearing) * 6, ay + Math.sin(bearing) * 6);
          ctx.lineTo(ax + Math.cos(bearing + 2.5) * 5, ay + Math.sin(bearing + 2.5) * 5);
          ctx.lineTo(ax + Math.cos(bearing - 2.5) * 5, ay + Math.sin(bearing - 2.5) * 5);
          ctx.closePath();
          ctx.fill();
        }
      }
      // A line to the Hunter, so it can always be found.
      const { hunter } = state.twists;
      if (hunter && state.enemies.includes(hunter)) {
        ctx.strokeStyle = TWISTS.hunter.accent;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(state.time * 7);
        ctx.beginPath();
        ctx.moveTo(px(state.player.x), py(state.player.y));
        ctx.lineTo(px(hunter.x), py(hunter.y));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // An Arrestor's ring, and the line to it: broken while it closes, whole once it holds.
      const { ring } = state;
      if (ring.phase !== "none") {
        ctx.strokeStyle = RING_COLOR;
        ctx.lineWidth = ring.phase === "holding" ? 1.6 : 1;
        ctx.setLineDash(ring.phase === "holding" ? [] : [3, 2]);
        ctx.beginPath();
        ctx.arc(px(ring.x), py(ring.y), ring.radius * cellSize, 0, TAU);
        ctx.moveTo(px(ring.thrower.x), py(ring.thrower.y));
        ctx.lineTo(px(ring.x), py(ring.y));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // A Sighter's aim, from where it stands to where it points.
      for (const sighter of state.enemies) {
        if (!sighter.sight || !sim.plotsHostileAt(sighter.x, sighter.y)) {
          continue;
        }
        ctx.strokeStyle = sighter.color;
        ctx.lineWidth = sighter.sight.locked ? 1.6 : 1;
        ctx.setLineDash(sighter.sight.locked ? [] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(px(sighter.x), py(sighter.y));
        ctx.lineTo(px(sighter.sight.x), py(sighter.sight.y));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // A Ram's line, from where it stands to the wall it will meet.
      for (const ram of state.enemies) {
        if (!ram.charge || !sim.plotsHostileAt(ram.x, ram.y)) {
          continue;
        }
        const left = ram.charge.reach - Math.hypot(ram.x - ram.charge.x, ram.y - ram.charge.y);
        ctx.strokeStyle = ram.color;
        ctx.lineWidth = 1.4;
        ctx.setLineDash(ram.charge.phase === "running" ? [] : [3, 2]);
        ctx.beginPath();
        ctx.moveTo(px(ram.x), py(ram.y));
        ctx.lineTo(px(ram.x + Math.cos(ram.charge.angle) * left), py(ram.y + Math.sin(ram.charge.angle) * left));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // A wave arriving shows as outlines where it will stand, through the fog, and where it
      // landed for a moment after. One off the plot is drawn at the plot's edge on its side.
      ctx.lineWidth = 1;
      for (const arrival of sim.plottedArrivals()) {
        ctx.strokeStyle = arrival.color;
        ctx.globalAlpha = arrival.shown;
        square(px(clamp(arrival.x, originX + 0.5, originX + viewWidth - 0.5)), py(clamp(arrival.y, originY + 0.5, originY + viewHeight - 0.5)), 2.2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const enemy of state.enemies) {
        // The Hunter is always shown: its line ends on it.
        if (enemy !== hunter && !sim.plotsHostileAt(enemy.x, enemy.y)) {
          continue;
        }
        const x = px(enemy.x);
        const y = py(enemy.y);
        ctx.fillStyle = enemy.color;
        square(x, y, enemy.isElite ? 2.9 : 2.2);
        ctx.fill();

        if (enemy.isElite || enemy.attackState === "windup" || enemy.markedIntensity > 0) {
          ctx.strokeStyle = enemy.isElite ? enemy.eliteAccent : "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = enemy.markedIntensity > 0 ? 0.55 + enemy.markedIntensity * 0.35 : 0.9;
          square(x, y, enemy.markedIntensity > 0 || enemy.isElite ? 4.3 + enemy.markedIntensity * 1.4 : 3.6);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      const player = state.player;
      const x = px(player.x);
      const y = py(player.y);
      const forwardX = Math.cos(player.angle);
      const forwardY = Math.sin(player.angle);
      ctx.strokeStyle = PLAYER;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(px(player.x + forwardX * 1.3), py(player.y + forwardY * 1.3));
      ctx.stroke();
      ctx.fillStyle = PLAYER;
      ctx.beginPath();
      ctx.moveTo(x + forwardX * 4.4, y + forwardY * 4.4);
      ctx.lineTo(x - forwardX * 2.6 - forwardY * 3, y - forwardY * 2.6 + forwardX * 3);
      ctx.lineTo(x - forwardX * 2.6 + forwardY * 3, y - forwardY * 2.6 - forwardX * 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    return { draw };
  }

  RC.ui.createMinimap = createMinimap;
})();
