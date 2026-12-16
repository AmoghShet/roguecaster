(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp } = RC.core.math;
  const { isFloorCell, castRay } = RC.core.grid;

  const LIGHT_TEXELS_PER_CELL = 4;
  const DIST_TEXELS_PER_CELL = 8;
  const DIST_RANGE = 0.5;
  const SOFT_SHADOW_SPREAD = 0.14;

  const ray = {};

  function visible(grid, fromX, fromY, toX, toY) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.02) {
      return true;
    }
    castRay(grid, fromX, fromY, Math.atan2(dy, dx), dist + 1, ray);
    return ray.distance >= dist - 0.02;
  }

  // lights: [{ x, y, height, color: [r, g, b], radius }] in sim coordinates (x, y on the floor plan).
  function bakeLightField(grid, lights) {
    const width = grid.width * LIGHT_TEXELS_PER_CELL;
    const height = grid.height * LIGHT_TEXELS_PER_CELL;
    const color = new Float32Array(width * height * 4);
    const dir = new Float32Array(width * height * 4);
    const weight = new Float32Array(width * height);
    const texel = 1 / LIGHT_TEXELS_PER_CELL;

    for (const light of lights) {
      const x0 = Math.max(0, Math.floor((light.x - light.radius) / texel));
      const x1 = Math.min(width - 1, Math.ceil((light.x + light.radius) / texel));
      const y0 = Math.max(0, Math.floor((light.y - light.radius) / texel));
      const y1 = Math.min(height - 1, Math.ceil((light.y + light.radius) / texel));
      const luminance = light.color[0] * 0.3 + light.color[1] * 0.55 + light.color[2] * 0.15;

      for (let ty = y0; ty <= y1; ty += 1) {
        for (let tx = x0; tx <= x1; tx += 1) {
          const wx = (tx + 0.5) * texel;
          const wy = (ty + 0.5) * texel;
          if (!isFloorCell(grid, Math.floor(wx), Math.floor(wy))) {
            continue;
          }
          const dx = light.x - wx;
          const dy = light.y - wy;
          const dist = Math.hypot(dx, dy);
          if (dist >= light.radius) {
            continue;
          }
          const px = dist > 0.001 ? (-dy / dist) * SOFT_SHADOW_SPREAD : 0;
          const py = dist > 0.001 ? (dx / dist) * SOFT_SHADOW_SPREAD : 0;
          let seen = visible(grid, wx, wy, light.x, light.y) ? 0.5 : 0;
          seen += visible(grid, wx, wy, light.x + px, light.y + py) ? 0.25 : 0;
          seen += visible(grid, wx, wy, light.x - px, light.y - py) ? 0.25 : 0;
          if (seen === 0) {
            continue;
          }
          const window = 1 - (dist * dist) / (light.radius * light.radius);
          const atten = (window * window * seen) / (1 + (dist * dist + 0.25) * 1.3);
          const i = ty * width + tx;
          color[i * 4] += light.color[0] * atten;
          color[i * 4 + 1] += light.color[1] * atten;
          color[i * 4 + 2] += light.color[2] * atten;
          const w = luminance * atten;
          // Directly beneath a light the horizontal direction is meaningless, so it fades out there.
          const horizontal = clamp(dist / 0.6, 0, 1) / Math.max(dist, 0.001);
          dir[i * 4] += dx * horizontal * w;
          dir[i * 4 + 1] += dy * horizontal * w;
          color[i * 4 + 3] += light.height * w;
          weight[i] += w;
        }
      }
    }

    for (let i = 0; i < width * height; i += 1) {
      if (weight[i] > 0) {
        dir[i * 4] /= weight[i];
        dir[i * 4 + 1] /= weight[i];
        color[i * 4 + 3] /= weight[i];
      } else {
        color[i * 4 + 3] = 0.75;
      }
    }

    // Wall texels take the mean of their open neighbours so bilinear sampling at wall bases does not pull in black.
    const open = new Uint8Array(width * height);
    for (let ty = 0; ty < height; ty += 1) {
      for (let tx = 0; tx < width; tx += 1) {
        open[ty * width + tx] = isFloorCell(grid, Math.floor((tx + 0.5) * texel), Math.floor((ty + 0.5) * texel)) ? 1 : 0;
      }
    }
    for (let pass = 0; pass < 2; pass += 1) {
      const filled = [];
      for (let ty = 0; ty < height; ty += 1) {
        for (let tx = 0; tx < width; tx += 1) {
          const i = ty * width + tx;
          if (open[i]) {
            continue;
          }
          const sum = [0, 0, 0, 0, 0, 0];
          let count = 0;
          for (let oy = -1; oy <= 1; oy += 1) {
            for (let ox = -1; ox <= 1; ox += 1) {
              const nx = tx + ox;
              const ny = ty + oy;
              if (nx < 0 || ny < 0 || nx >= width || ny >= height || !open[ny * width + nx]) {
                continue;
              }
              const n = ny * width + nx;
              sum[0] += color[n * 4];
              sum[1] += color[n * 4 + 1];
              sum[2] += color[n * 4 + 2];
              sum[3] += color[n * 4 + 3];
              sum[4] += dir[n * 4];
              sum[5] += dir[n * 4 + 1];
              count += 1;
            }
          }
          if (count > 0) {
            filled.push(i, sum.map((value) => value / count));
          }
        }
      }
      for (let k = 0; k < filled.length; k += 2) {
        const i = filled[k];
        const value = filled[k + 1];
        color.set(value.slice(0, 4), i * 4);
        dir[i * 4] = value[4];
        dir[i * 4 + 1] = value[5];
        open[i] = 1;
      }
    }

    return { width, height, color, dir };
  }

  function bakeWallDistance(grid) {
    const width = grid.width * DIST_TEXELS_PER_CELL;
    const height = grid.height * DIST_TEXELS_PER_CELL;
    const data = new Uint8Array(width * height);
    const texel = 1 / DIST_TEXELS_PER_CELL;
    for (let ty = 0; ty < height; ty += 1) {
      for (let tx = 0; tx < width; tx += 1) {
        const wx = (tx + 0.5) * texel;
        const wy = (ty + 0.5) * texel;
        const cx = Math.floor(wx);
        const cy = Math.floor(wy);
        if (!isFloorCell(grid, cx, cy)) {
          continue;
        }
        let nearest = DIST_RANGE;
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let ox = -1; ox <= 1; ox += 1) {
            if (isFloorCell(grid, cx + ox, cy + oy)) {
              continue;
            }
            const dx = Math.max(cx + ox - wx, 0, wx - (cx + ox + 1));
            const dy = Math.max(cy + oy - wy, 0, wy - (cy + oy + 1));
            nearest = Math.min(nearest, Math.hypot(dx, dy));
          }
        }
        data[ty * width + tx] = (nearest / DIST_RANGE) * 255;
      }
    }
    return { width, height, data };
  }

  function createLightField(gl, grid, lights) {
    const { glx } = RC.render;
    const field = bakeLightField(grid, lights);
    const dist = bakeWallDistance(grid);
    const linear = { min: gl.LINEAR, mag: gl.LINEAR, wrap: gl.CLAMP_TO_EDGE };

    const colorTex = glx.createTexture(gl, gl.TEXTURE_2D, linear);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, field.width, field.height, 0, gl.RGBA, gl.FLOAT, field.color);
    const dirTex = glx.createTexture(gl, gl.TEXTURE_2D, linear);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, field.width, field.height, 0, gl.RGBA, gl.FLOAT, field.dir);
    const distTex = glx.createTexture(gl, gl.TEXTURE_2D, linear);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, dist.width, dist.height, 0, gl.RED, gl.UNSIGNED_BYTE, dist.data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);

    return {
      colorTex,
      dirTex,
      distTex,
      invSize: [1 / grid.width, 1 / grid.height],
      dispose() {
        gl.deleteTexture(colorTex);
        gl.deleteTexture(dirTex);
        gl.deleteTexture(distTex);
      },
    };
  }

  RC.render.lightgrid = { createLightField };
})();
