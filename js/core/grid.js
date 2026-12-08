(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;

  // cells: 1 = floor, 0 = wall. Anything outside the grid is wall.
  function createGrid(width, height) {
    return { width, height, cells: new Uint8Array(width * height) };
  }

  function gridFromRows(rows) {
    const grid = createGrid(rows[0].length, rows.length);
    rows.forEach((row, y) => {
      if (row.length !== grid.width) {
        throw new Error(`Grid row ${y} has length ${row.length}, expected ${grid.width}.`);
      }
      for (let x = 0; x < row.length; x += 1) {
        grid.cells[y * grid.width + x] = row[x] === "#" ? 0 : 1;
      }
    });
    return grid;
  }

  function isInside(grid, cellX, cellY) {
    return cellX >= 0 && cellY >= 0 && cellX < grid.width && cellY < grid.height;
  }

  function isFloorCell(grid, cellX, cellY) {
    return isInside(grid, cellX, cellY) && grid.cells[cellY * grid.width + cellX] === 1;
  }

  function isWallAt(grid, x, y) {
    return !isFloorCell(grid, Math.floor(x), Math.floor(y));
  }

  function canOccupyPoint(grid, x, y, radius) {
    return (
      !isWallAt(grid, x, y) &&
      !isWallAt(grid, x + radius, y) &&
      !isWallAt(grid, x - radius, y) &&
      !isWallAt(grid, x, y + radius) &&
      !isWallAt(grid, x, y - radius) &&
      !isWallAt(grid, x + radius * 0.7, y + radius * 0.7) &&
      !isWallAt(grid, x - radius * 0.7, y + radius * 0.7) &&
      !isWallAt(grid, x + radius * 0.7, y - radius * 0.7) &&
      !isWallAt(grid, x - radius * 0.7, y - radius * 0.7)
    );
  }

  // Transcribed from v1 castRay. Fills and returns `out`.
  function castRay(grid, originX, originY, angle, maxDistance, out) {
    const rayDirX = Math.cos(angle);
    const rayDirY = Math.sin(angle);
    let mapX = Math.floor(originX);
    let mapY = Math.floor(originY);
    const deltaDistX = Math.abs(1 / (rayDirX || 0.00001));
    const deltaDistY = Math.abs(1 / (rayDirY || 0.00001));
    let stepX = 1;
    let stepY = 1;
    let sideDistX;
    let sideDistY;

    if (rayDirX < 0) {
      stepX = -1;
      sideDistX = (originX - mapX) * deltaDistX;
    } else {
      sideDistX = (mapX + 1 - originX) * deltaDistX;
    }
    if (rayDirY < 0) {
      stepY = -1;
      sideDistY = (originY - mapY) * deltaDistY;
    } else {
      sideDistY = (mapY + 1 - originY) * deltaDistY;
    }

    let side = 0;
    for (;;) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (!isFloorCell(grid, mapX, mapY)) {
        break;
      }
    }

    let distanceToWall =
      side === 0
        ? (mapX - originX + (1 - stepX) / 2) / (rayDirX || 0.00001)
        : (mapY - originY + (1 - stepY) / 2) / (rayDirY || 0.00001);
    distanceToWall = clamp(distanceToWall, 0.0001, maxDistance);
    const hitOffset = side === 0 ? originY + distanceToWall * rayDirY : originX + distanceToWall * rayDirX;

    out.distance = distanceToWall;
    out.side = side;
    out.offset = hitOffset - Math.floor(hitOffset);
    out.hitCellX = mapX;
    out.hitCellY = mapY;
    out.hitX = originX + distanceToWall * rayDirX;
    out.hitY = originY + distanceToWall * rayDirY;
    out.stepX = stepX;
    out.stepY = stepY;
    return out;
  }

  RC.core.grid = { createGrid, gridFromRows, isInside, isFloorCell, isWallAt, canOccupyPoint, castRay };
})();
