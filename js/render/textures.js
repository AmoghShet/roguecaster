(function () {
  "use strict";
  const RC = globalThis.RC;
  const { clamp, lerp } = RC.core.math;
  const S = RC.render.shaders.TEXTURE_SIZE;

  const LAYERS = {
    wallPlate: 0,
    wallPlateB: 1,
    wallPlateC: 2,
    wallRibs: 3,
    wallVent: 4,
    wallTrim: 5,
    wallTrimInscribed: 6,
    floorPanel: 7,
    floorPanelB: 8,
    floorGrate: 9,
    ceilPanel: 10,
    ceilLamp: 11,
    rigMetal: 12,
    wallSecret: 13,
    floorSlag: 14,
    wallTop: 15,
    // What a rig's parts are made of, in the order of the materials after `none`
    // (render/primitives.js MATERIALS): the model shader reaches them by number.
    rigPaint: 16,
    rigSteel: 17,
    rigDark: 18,
    rigBone: 19,
  };
  const LAYER_COUNT = Object.keys(LAYERS).length;

  const SECRET = [0.45, 0.84, 0.48];
  // The colours the painters below work in. Each district's set of layers is painted from its own
  // palette (RC.data.v3.DISTRICTS[n].look.palette): buildLayers sets these before each set.
  let PAINT;
  let PAINT_DARK;
  let STEEL;
  let STEEL_DARK;
  let SEAM;
  let HOT;
  let GLYPH;
  let COLD;
  let FLOOR;
  let FLOOR_DARK;
  let CEILING;
  // What the district's walls and floors are made of (DISTRICTS[n].look.style): the painters for
  // wall plating and floor panels are chosen by it, so a district is not the Foundry recoloured.
  let STYLE;

  function usePalette(palette) {
    ({
      paint: PAINT, paintDark: PAINT_DARK, steel: STEEL, steelDark: STEEL_DARK, seam: SEAM, hot: HOT, glyph: GLYPH,
      cold: COLD, floor: FLOOR, floorDark: FLOOR_DARK, ceiling: CEILING,
    } = palette);
  }

  // A layer is authored as separate planes; y = 0 is the bottom row so "up" in the texture is up on a wall.
  function createLayer() {
    return {
      height: new Float32Array(S * S),
      color: new Float32Array(S * S * 3),
      emissive: new Float32Array(S * S),
      spec: new Float32Array(S * S),
    };
  }

  function at(x, y) {
    return (((y % S) + S) % S) * S + (((x % S) + S) % S);
  }

  function hash(x, y, seed) {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  // Tileable value noise; `cell` must divide the texture size.
  function noise(x, y, cell, seed) {
    const wrap = S / cell;
    const gx = x / cell;
    const gy = y / cell;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hash(x0 % wrap, y0 % wrap, seed);
    const b = hash((x0 + 1) % wrap, y0 % wrap, seed);
    const c = hash(x0 % wrap, (y0 + 1) % wrap, seed);
    const d = hash((x0 + 1) % wrap, (y0 + 1) % wrap, seed);
    return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
  }

  function fbm(x, y, seed) {
    return noise(x, y, 16, seed) * 0.5 + noise(x, y, 8, seed + 1) * 0.3 + noise(x, y, 4, seed + 2) * 0.2;
  }

  function put(layer, x, y, color, shade = 1, spec = null, height = null) {
    const i = at(x, y);
    layer.color[i * 3] = color[0] * shade;
    layer.color[i * 3 + 1] = color[1] * shade;
    layer.color[i * 3 + 2] = color[2] * shade;
    if (spec !== null) {
      layer.spec[i] = spec;
    }
    if (height !== null) {
      layer.height[i] = height;
    }
  }

  function shadeAt(layer, x, y, factor) {
    const i = at(x, y);
    layer.color[i * 3] *= factor;
    layer.color[i * 3 + 1] *= factor;
    layer.color[i * 3 + 2] *= factor;
  }

  function glow(layer, x, y, color, strength) {
    put(layer, x, y, color, 1, 0, 0);
    layer.emissive[at(x, y)] = strength;
  }

  function fill(layer, color, spec, seed, variation) {
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        put(layer, x, y, color, 1 - variation + fbm(x, y, seed) * variation * 2, spec, 0);
      }
    }
  }

  // Raised bevelled plate over [x0, x1) x [y0, y1). `chipSeed` wears paint off down to bare steel.
  function plate(layer, x0, y0, x1, y1, color, options = {}) {
    const { rise = 1, bevel = 2, spec = 0.28, seed = 1, chipSeed = 0, rivets = true } = options;
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const edge = Math.min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y);
        const height = rise * clamp((edge + 1) / bevel, 0, 1);
        const grain = 0.86 + fbm(x, y, seed) * 0.28;
        const chipped = chipSeed && fbm(x * 2, y * 2, chipSeed) > 0.76 - (edge < 2 ? 0.16 : 0);
        if (chipped) {
          put(layer, x, y, STEEL, grain * 1.05, 0.75, height * 0.9);
        } else {
          put(layer, x, y, color, grain, spec, height);
        }
      }
    }
    if (!rivets) {
      return;
    }
    for (const [rx, ry] of [
      [x0 + 3, y0 + 3],
      [x1 - 5, y0 + 3],
      [x0 + 3, y1 - 5],
      [x1 - 5, y1 - 5],
    ]) {
      rivet(layer, rx, ry);
      for (let k = 1; k < 7; k += 1) {
        if (ry - k > y0) {
          shadeAt(layer, rx, ry - k, 0.72 + k * 0.04);
        }
      }
    }
  }

  function rivet(layer, x, y) {
    for (let dy = 0; dy < 2; dy += 1) {
      for (let dx = 0; dx < 2; dx += 1) {
        put(layer, x + dx, y + dy, STEEL, dy === 1 ? 1.5 : 1.05, 0.9, 1.6);
      }
    }
  }

  function seams(layer, color) {
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        put(layer, x, y, color, 1, 0.05, -0.4);
      }
    }
  }

  // Quench Hall: coolant pipes run floor to ceiling, clamped to the wall, frosted toward the floor.
  function paintPipeWall(layer, variant) {
    const seed = 211 + variant * 100;
    const width = [16, 32, 8][variant];
    seams(layer, SEAM);
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const across = (x % width) / width;
        const round = Math.sin(across * Math.PI);
        const gap = across < 1.5 / width || across > 1 - 1.5 / width;
        if (gap) {
          continue;
        }
        const tone = (Math.floor(x / width) + variant) % 2 ? PAINT_DARK : PAINT;
        put(layer, x, y, tone, (0.62 + round * 0.5) * (0.9 + fbm(x, y, seed) * 0.2), 0.55, round * 2.2);
      }
    }
    // Clamps, and on the widest pipes a sight glass with coolant in it.
    for (const band of [14, 46]) {
      for (let y = band; y < band + 5; y += 1) {
        for (let x = 0; x < S; x += 1) {
          const edge = Math.min(y - band, band + 4 - y);
          put(layer, x, y, STEEL, 0.8 + edge * 0.12 + fbm(x, y, seed + 3) * 0.2, 0.8, 2.4 + edge * 0.2);
        }
      }
      for (let x = Math.floor(width / 2) - 1; x < S; x += width) {
        rivet(layer, x, band + 1);
      }
    }
    if (variant === 1) {
      for (let y = 26; y < 40; y += 1) {
        for (let x = 12; x < 20; x += 1) {
          const rim = x === 12 || x === 19 || y === 26 || y === 39;
          if (rim) {
            put(layer, x, y, STEEL_DARK, 1, 0.7, 2.6);
          } else {
            glow(layer, x, y, COLD, y < 34 ? 0.2 : 0.06);
          }
        }
      }
    }
    // Frost toward the floor, where the cold pools.
    for (let y = 1; y < 18; y += 1) {
      for (let x = 0; x < S; x += 1) {
        if (fbm(x * 2, y * 2, seed + 7) > 0.34 + y * 0.022) {
          const i = at(x, y);
          for (let c = 0; c < 3; c += 1) {
            layer.color[i * 3 + c] = lerp(layer.color[i * 3 + c], COLD[c] * 0.8, 0.55);
          }
          layer.spec[i] = 0.2;
        }
      }
    }
  }

  // Slag Deep: slabs of black glass, split on a slant, with the melt showing through a crack.
  function paintGlassWall(layer, variant) {
    const seed = 311 + variant * 100;
    const slope = [0.42, -0.3, 0.18][variant];
    const split = [26, 40, 34][variant];
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const line = split + (x - 32) * slope;
        const off = y - line;
        if (Math.abs(off) < 0.8) {
          put(layer, x, y, SEAM, 1, 0.1, -0.6);
          continue;
        }
        // Each slab is flat and bright to the light, a touch lighter on one side of the split.
        const sheen = 0.8 + noise(x, y, 16, seed) * 0.3 + (off > 0 ? 0.16 : 0);
        put(layer, x, y, off > 0 ? PAINT : PAINT_DARK, sheen, 0.95, 1 + clamp(Math.abs(off) / 3, 0, 1) * 0.4);
      }
    }
    // The crack: a line that wanders up the slab, bright at its heart.
    let cx = [20, 44, 30][variant];
    for (let y = 2; y < 62; y += 1) {
      cx += Math.round((hash(y, variant, seed) - 0.5) * 2.6);
      cx = clamp(cx, 3, 60);
      const reach = hash(y, 7, seed) > 0.8 ? 2 : 1;
      for (let dx = -reach; dx <= reach; dx += 1) {
        if (dx === 0) {
          glow(layer, cx, y, [HOT[0], HOT[1] * 0.85, HOT[2]], 0.34 + hash(y, 3, seed) * 0.3);
        } else {
          const i = at(cx + dx, y);
          layer.color[i * 3] += HOT[0] * 0.16;
          layer.color[i * 3 + 1] += HOT[1] * 0.08;
          layer.emissive[i] = 0.06;
        }
      }
    }
  }

  // Synod Vault: cut stone in courses, each block set half a block along from the one below,
  // with a band of inlay on some walls and a niche cut into others.
  function paintMasonryWall(layer, variant) {
    const seed = 411 + variant * 100;
    seams(layer, SEAM);
    const courses = variant === 1 ? [[1, 15], [17, 31], [35, 47], [49, 63]] : [[1, 15], [17, 31], [33, 47], [49, 63]];
    courses.forEach(([y0, y1], row) => {
      const length = row % 2 === variant % 2 ? 32 : 21;
      const shift = row % 2 ? Math.floor(length / 2) : 0;
      for (let start = -shift; start < S; start += length) {
        const x0 = Math.max(start + 1, 0);
        const x1 = Math.min(start + length, S);
        if (x1 - x0 < 3) {
          continue;
        }
        const tone = hash(start, row, seed) > 0.55 ? PAINT_DARK : PAINT;
        plate(layer, x0, y0, x1, y1, tone, { rise: 1.3, bevel: 3, spec: 0.06, seed: seed + row * 7, rivets: false });
        // Tool marks: the stone is pitted, not smooth.
        for (let y = y0; y < y1; y += 1) {
          for (let x = x0; x < x1; x += 1) {
            if (fbm(x * 3, y * 3, seed + 30) > 0.66) {
              shadeAt(layer, x, y, 0.8);
            }
          }
        }
      }
    });
    if (variant === 1) {
      for (let x = 0; x < S; x += 1) {
        for (const y of [32, 33]) {
          glow(layer, x, y, GLYPH, x % 8 < 6 ? 0.14 : 0.04);
        }
      }
    }
    if (variant === 2) {
      // A lamp alcove at head height: a shallow square recess with a light at the back of it.
      // (It was once a tall arched niche, and read as a door.)
      for (let y = 34; y < 48; y += 1) {
        for (let x = 25; x < 39; x += 1) {
          const edge = Math.min(x - 25, 38 - x, y - 34, 47 - y);
          put(layer, x, y, STEEL_DARK, 0.7 + fbm(x, y, seed + 40) * 0.3 + (edge < 2 ? 0.25 : 0), 0.05, -1 + (edge < 2 ? 0.7 : 0));
        }
      }
      for (let y = 38; y < 44; y += 1) {
        for (let x = 29; x < 35; x += 1) {
          if (Math.hypot(x - 31.5, y - 40.5) < 3) {
            glow(layer, x, y, GLYPH, 0.4);
          }
        }
      }
    }
  }

  const WALL_STYLES = { plates: paintPlatedWall, pipes: paintPipeWall, glass: paintGlassWall, masonry: paintMasonryWall };

  // Three layouts of a district's wall so adjacent wall cells do not repeat exactly.
  function paintWallPlate(layer, _rng, variant = 0) {
    WALL_STYLES[STYLE](layer, variant);
  }

  // The Foundry: painted, riveted plating.
  function paintPlatedWall(layer, variant) {
    const seed = 11 + variant * 100;
    seams(layer, SEAM);
    if (variant === 0) {
      plate(layer, 1, 43, 63, 63, PAINT, { seed, chipSeed: seed + 10 });
      plate(layer, 1, 1, 31, 41, PAINT, { seed: seed + 1, chipSeed: seed + 11 });
      plate(layer, 33, 1, 63, 41, PAINT_DARK, { seed: seed + 2, chipSeed: seed + 12 });
    } else if (variant === 1) {
      plate(layer, 1, 1, 63, 21, PAINT_DARK, { seed, chipSeed: seed + 10 });
      plate(layer, 1, 23, 63, 63, PAINT, { seed: seed + 1, chipSeed: seed + 11 });
    } else {
      plate(layer, 1, 1, 21, 63, PAINT_DARK, { seed, chipSeed: seed + 10 });
      plate(layer, 23, 1, 63, 31, PAINT, { seed: seed + 1, chipSeed: seed + 11 });
      plate(layer, 23, 33, 63, 63, PAINT, { seed: seed + 2, chipSeed: seed + 12 });
    }
    for (let x = 4; x < 60; x += 1) {
      if (hash(x, variant, 31) > 0.45) {
        shadeAt(layer, x, 61, 1.25);
      }
    }
    // Grime gathers toward the floor.
    for (let y = 1; y < 14; y += 1) {
      for (let x = 0; x < S; x += 1) {
        shadeAt(layer, x, y, 0.62 + (y / 14) * 0.38 + fbm(x, y, seed + 20) * 0.12);
      }
    }
  }

  // An unopened secret gate: the same plating gone green, with a lit seam under the trim.
  function paintWallSecret(layer, rng) {
    paintWallPlate(layer, rng, 1);
    for (let i = 0; i < S * S; i += 1) {
      const luma = (layer.color[i * 3] + layer.color[i * 3 + 1] + layer.color[i * 3 + 2]) / 3;
      for (let c = 0; c < 3; c += 1) {
        layer.color[i * 3 + c] = lerp(layer.color[i * 3 + c], luma * SECRET[c] * 1.7, 0.72);
      }
    }
    for (let x = 3; x < 61; x += 1) {
      glow(layer, x, 57, SECRET, 0.5);
      glow(layer, x, 58, SECRET, 0.5);
    }
  }

  function paintWallRibs(layer) {
    seams(layer, SEAM);
    for (let y = 1; y < 63; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const phase = (x % 8) / 8;
        const profile = Math.sin(phase * Math.PI);
        const grain = 0.82 + fbm(x, y, 41) * 0.3;
        const chipped = fbm(x * 2, y, 42) > 0.74;
        put(layer, x, y, chipped ? STEEL : PAINT_DARK, grain * (0.7 + profile * 0.45), chipped ? 0.7 : 0.3, profile * 1.3);
      }
    }
    for (let y = 27; y < 36; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const edge = Math.min(y - 27, 35 - y);
        put(layer, x, y, STEEL, 0.85 + fbm(x, y, 43) * 0.3, 0.75, 1.5 + clamp(edge / 2, 0, 1) * 0.5);
      }
    }
    for (let x = 6; x < S; x += 16) {
      rivet(layer, x, 30);
    }
  }

  function paintWallVent(layer, rng) {
    paintWallPlate(layer, rng, 0);
    for (let y = 8; y < 40; y += 1) {
      for (let x = 10; x < 54; x += 1) {
        const edge = Math.min(x - 10, 53 - x, y - 8, 39 - y);
        if (edge < 3) {
          put(layer, x, y, STEEL, 0.9 + (edge === 0 ? 0.5 : 0) + fbm(x, y, 51) * 0.2, 0.8, 2 - edge * 0.2);
          continue;
        }
        const row = (y - 11) % 5;
        if (row < 3) {
          const across = 1 - Math.abs((x - 32) / 22);
          const heat = 0.55 + across * 0.45 - (row === 1 ? 0 : 0.18);
          glow(layer, x, y, [HOT[0], HOT[1] * (0.6 + across * 0.5), HOT[2]], heat);
        } else {
          put(layer, x, y, STEEL_DARK, 1 + (row === 3 ? 0.5 : 0), 0.6, 1.2);
        }
      }
    }
    for (const [rx, ry] of [[11, 9], [51, 9], [11, 37], [51, 37]]) {
      rivet(layer, rx, ry);
    }
  }

  // Only the lower half is ever shown (the trim band is half a cell tall); the upper half repeats it.
  // Inscribed trim carries a line of Synod script: a stem with ticks, cut into the band and faintly lit.
  function paintWallTrim(layer, rng, inscribed = false) {
    for (let half = 0; half < 2; half += 1) {
      const oy = half * 32;
      for (let y = 0; y < 32; y += 1) {
        for (let x = 0; x < S; x += 1) {
          const grain = 0.84 + fbm(x, y + oy, 61) * 0.32;
          if (y < 4) {
            put(layer, x, y + oy, STEEL, grain * (y === 3 ? 1.5 : 1), 0.8, 2 - (y === 0 ? 0.8 : 0));
          } else if (y < 15) {
            put(layer, x, y + oy, STEEL_DARK, grain * 0.7, 0.2, 0.2);
          } else if (y < 19) {
            const tube = Math.sin(((y - 15 + 0.5) / 4) * Math.PI);
            put(layer, x, y + oy, STEEL, grain * (0.6 + tube * 0.8), 0.85, 0.8 + tube * 1.4);
          } else {
            put(layer, x, y + oy, STEEL_DARK, grain, 0.35, 0.9);
          }
        }
      }
      for (let x = 7; x < S; x += 16) {
        rivet(layer, x, 24 + oy);
        for (let y = 15; y < 19; y += 1) {
          put(layer, x, y + oy, STEEL_DARK, 1.6, 0.6, 2.4);
          put(layer, x + 1, y + oy, STEEL_DARK, 1.2, 0.6, 2.4);
        }
      }
      if (!inscribed) {
        continue;
      }
      for (let x = 5; x < 59; ) {
        if (rng.next() < 0.18) {
          x += 4;
          continue;
        }
        for (let gy = 0; gy < 7; gy += 1) {
          glow(layer, x + 1, 6 + gy + oy, GLYPH, 0.16);
        }
        const ticks = rng.int(1, 3);
        for (let t = 0; t < ticks; t += 1) {
          const row = rng.int(0, 6);
          const side = rng.next() < 0.5 ? -1 : 1;
          glow(layer, x + 1 + side, 6 + row + oy, GLYPH, 0.16);
          if (rng.next() < 0.4) {
            glow(layer, x + 1 + side, 6 + Math.min(6, row + 1) + oy, GLYPH, 0.16);
          }
        }
        x += 5;
      }
    }
  }

  // Quench Hall: drain grating. Long slats over a dark sump, framed in fours.
  function paintSlatFloor(layer, variant) {
    seams(layer, SEAM);
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const lx = x % 32;
        const ly = y % 32;
        const frame = lx < 2 || lx > 29 || ly < 2 || ly > 29;
        const slat = (variant === 0 ? ly : lx) % 5 < 3;
        if (frame) {
          put(layer, x, y, STEEL, 0.8 + fbm(x, y, 171) * 0.3, 0.7, 1.4);
        } else if (slat) {
          put(layer, x, y, variant === 0 ? FLOOR : FLOOR_DARK, 0.95 + fbm(x, y, 172 + variant) * 0.3, 0.6, 1);
        } else {
          put(layer, x, y, SEAM, 0.7, 0.05, -0.8);
        }
      }
    }
  }

  // Slag Deep: one poured slab to a cell, glass-smooth, crazed with hairline cracks.
  function paintGlassFloor(layer, variant) {
    seams(layer, SEAM);
    plate(layer, 1, 1, 63, 63, variant === 0 ? FLOOR : FLOOR_DARK, { rise: 0.6, bevel: 2, spec: 0.92, seed: 181 + variant, rivets: false });
    for (let y = 3; y < 61; y += 1) {
      for (let x = 3; x < 61; x += 1) {
        const bands = fbm(x, y, 183 + variant * 5) * 5;
        if (Math.abs(bands - Math.round(bands)) < 0.035) {
          shadeAt(layer, x, y, 1.9);
          layer.height[at(x, y)] -= 0.4;
        }
      }
    }
  }

  // Synod Vault: flagstones, four to a cell, with a cross of inlay where some of them meet.
  function paintFlagFloor(layer, variant) {
    seams(layer, SEAM);
    for (let py = 0; py < 2; py += 1) {
      for (let px = 0; px < 2; px += 1) {
        const tone = (px + py + variant) % 2 ? FLOOR_DARK : FLOOR;
        plate(layer, px * 32 + 1, py * 32 + 1, px * 32 + 31, py * 32 + 31, tone, {
          rise: 0.9, bevel: 3, spec: 0.08, seed: 191 + px + py * 2 + variant * 40, rivets: false,
        });
      }
    }
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        if (fbm(x * 3, y * 3, 195 + variant) > 0.68 && x % 32 > 1 && y % 32 > 1) {
          shadeAt(layer, x, y, 0.82);
        }
      }
    }
    if (variant === 1) {
      for (let k = 22; k < 42; k += 1) {
        for (const [x, y] of [[k, 31], [k, 32], [31, k], [32, k]]) {
          glow(layer, x, y, GLYPH, 0.16);
        }
      }
    }
  }

  const FLOOR_STYLES = { plates: paintTreadFloor, pipes: paintSlatFloor, glass: paintGlassFloor, masonry: paintFlagFloor };

  function paintFloorPanel(layer, _rng, variant = 0) {
    FLOOR_STYLES[STYLE](layer, variant);
  }

  // The Foundry: tread plate.
  function paintTreadFloor(layer, variant) {
    const base = variant === 0 ? FLOOR : FLOOR_DARK;
    seams(layer, SEAM);
    for (let py = 0; py < 2; py += 1) {
      for (let px = 0; px < 2; px += 1) {
        plate(layer, px * 32 + 1, py * 32 + 1, px * 32 + 31, py * 32 + 31, base, {
          rise: 0.8,
          bevel: 2,
          spec: 0.5,
          seed: 71 + px + py * 2 + variant * 40,
          rivets: false,
        });
      }
    }
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const lx = x % 32;
        const ly = y % 32;
        if (lx < 4 || lx > 27 || ly < 4 || ly > 27) {
          continue;
        }
        const u = (lx + ly) % 8;
        const v = (lx - ly + 32) % 8;
        if ((u === 0 && v < 3) || (v === 4 && u > 3 && u < 7)) {
          const i = at(x, y);
          layer.height[i] += 0.9;
          layer.spec[i] = 0.6;
          shadeAt(layer, x, y, 1.16);
        }
        if (fbm(x, y, 75 + variant * 9) > 0.7) {
          shadeAt(layer, x, y, 0.72);
        }
      }
    }
  }

  function paintFloorGrate(layer) {
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const frame = Math.min(x, 63 - x, y, 63 - y) < 4;
        const barX = x % 6 < 2;
        const barY = y % 12 < 2;
        if (frame) {
          put(layer, x, y, STEEL, 0.75 + fbm(x, y, 81) * 0.35, 0.7, 1.4);
        } else if (barX || barY) {
          put(layer, x, y, STEEL_DARK, 1.1 + (x % 6 === 0 ? 0.5 : 0), 0.75, 1.2);
        } else {
          const heat = 0.1 + fbm(x, y, 82) * 0.16;
          glow(layer, x, y, [HOT[0], HOT[1] * 0.7, HOT[2] * 0.6], heat);
        }
      }
    }
  }

  // Slag: a dark crust broken into plates, with the melt showing through the cracks between
  // them and in a few open pools. The cracks follow the edges of a coarse noise's bands.
  function paintFloorSlag(layer) {
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const bands = fbm(x, y, 91) * 6;
        const edge = Math.abs(bands - Math.round(bands));
        const pool = noise(x, y, 16, 93);
        if (edge < 0.07 || pool > 0.78) {
          const heat = edge < 0.07 ? 0.5 + (0.07 - edge) * 5 : 0.42 + (pool - 0.78) * 1.6;
          glow(layer, x, y, [HOT[0], HOT[1] * (0.62 + heat * 0.3), HOT[2]], Math.min(0.9, heat) * 0.6);
        } else {
          // Crust: darker toward the middle of a plate, glowing dull where it nears a crack.
          const near = clamp(1 - (edge - 0.07) / 0.16, 0, 1);
          put(layer, x, y, STEEL_DARK, 0.5 + fbm(x, y, 95) * 0.5, 0.2, 0.6 + edge * 2);
          const i = at(x, y);
          layer.color[i * 3] += HOT[0] * near * 0.22;
          layer.color[i * 3 + 1] += HOT[1] * near * 0.1;
          layer.emissive[i] = near * 0.12;
        }
      }
    }
  }

  function paintCeilPanel(layer) {
    const base = CEILING;
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const beam = (x >= 27 && x < 37) || (y >= 27 && y < 37);
        const lip = x === 27 || x === 36 || y === 27 || y === 36;
        const grain = 0.8 + fbm(x, y, 91) * 0.4;
        if (beam) {
          put(layer, x, y, STEEL, grain * (lip ? 0.55 : 0.8), 0.6, lip ? 1.6 : 2);
        } else {
          put(layer, x, y, base, grain, 0.2, 0);
        }
      }
    }
    for (const [rx, ry] of [[31, 4], [31, 56], [4, 31], [56, 31], [31, 31]]) {
      rivet(layer, rx, ry);
    }
  }

  // A wall's top, which only the overhead view sees. Dark plate seamed in four, in the
  // district's own steel, so that it sits back behind the lit walls and floor.
  function paintWallTop(layer) {
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const seam = x % 32 === 0 || y % 32 === 0;
        const grain = 0.8 + fbm(x, y, 57) * 0.4;
        put(layer, x, y, STEEL_DARK, grain * (seam ? 0.16 : 0.3), 0.25, seam ? 0 : 1);
      }
    }
  }

  function paintCeilLamp(layer) {
    paintCeilPanel(layer);
    for (let y = 18; y < 46; y += 1) {
      for (let x = 12; x < 52; x += 1) {
        const edge = Math.min(x - 12, 51 - x, y - 18, 45 - y);
        if (edge < 3) {
          put(layer, x, y, STEEL, 1.1 + (edge === 2 ? 0.4 : 0), 0.8, 2.6);
        } else if ((x - 12) % 13 === 0) {
          put(layer, x, y, STEEL_DARK, 1, 0.5, 2.2);
        } else {
          glow(layer, x, y, COLD, 0.9);
        }
      }
    }
  }

  function paintRigMetal(layer, rng) {
    const base = [0.8, 0.8, 0.8];
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        put(layer, x, y, base, 0.9 + fbm(x, y, 101) * 0.2, 0.7, 0);
      }
    }
    for (let i = 0; i < S; i += 1) {
      put(layer, i, 31, base, 0.5, 0.2, -1);
      put(layer, 31, i, base, 0.5, 0.2, -1);
      put(layer, i, 32, base, 1.12, 0.9, 0.3);
      put(layer, 32, i, base, 1.12, 0.9, 0.3);
    }
    for (let n = 0; n < 14; n += 1) {
      let x = rng.int(0, 63);
      let y = rng.int(0, 63);
      const length = rng.int(3, 8);
      const slope = rng.pick([0, 0, 0, 1]);
      for (let k = 0; k < length; k += 1) {
        shadeAt(layer, x, y, 1.18);
        layer.spec[at(x, y)] = 1;
        x += 1;
        y += slope;
      }
    }
  }

  // A material a rig's part can be made of (render/rig.js), in grey: the part's own colour
  // multiplies it. tone: how far its brightness wanders, in broad clouds and texel to texel.
  // streak: brushed lines along the face. grime: how dark its dirt is, and how much it dulls.
  // rust: how much of it has chipped and rusted. shine: how strong its highlight is. relief: how uneven it
  // is to the light.
  // In these layers the glow slot is not glow: the model shader reads it as how far in from an
  // edge the paint is worn there. And a texel is as red as it has rusted (its blue against its
  // red): the model shader paints rust there in rust's own colour, whatever the part's is.
  const RIG_SURFACES = {
    rigPaint: { seed: 211, tone: [0.16, 0.12], streak: 0, grime: [0.22, 0.6], rust: 0.45, shine: 0.3, relief: 0.3 },
    rigSteel: { seed: 223, tone: [0.14, 0.08], streak: 0.12, grime: [0.3, 0.6], rust: 0.9, shine: 0.42, relief: 0.3 },
    rigDark: { seed: 227, tone: [0.06, 0.18], streak: 0, grime: [0.15, 0.5], rust: 0, shine: 0.15, relief: 0.2 },
    rigBone: { seed: 229, tone: [0.16, 0.1], streak: 0, grime: [0.3, 0.6], rust: 0, shine: 0.2, relief: 0.35 },
  };

  function paintRigSurface(layer, surface) {
    const { seed, tone, streak, grime, rust, shine, relief } = surface;
    const smooth = (from, to, value) => {
      const k = clamp((value - from) / (to - from), 0, 1);
      return k * k * (3 - 2 * k);
    };
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const cloud = noise(x, y, 32, seed) * 0.6 + noise(x, y, 16, seed + 1) * 0.4;
        const grit = hash(x, y, seed + 2);
        const brush = hash(Math.floor(x / 8), y, seed + 3);
        const patch = smooth(0.4, 0.75, noise(x, y, 16, seed + 4) * 0.5 + noise(x, y, 8, seed + 5) * 0.3 + noise(x, y, 4, seed + 9) * 0.2);
        // Dirt has run down from somewhere in about one column in three.
        const below = (hash(x, 0, seed + 10) * S - y + S) % S;
        const run = hash(x, 1, seed + 10) > 0.68 ? Math.max(0, 1 - below / (6 + hash(x, 2, seed + 10) * 18)) : 0;
        const dirt = Math.max(patch, run * 0.7);
        // Rust: chips with a hard edge, as on the walls' plating, and a stain that spreads from them.
        const flake = fbm(x * 2, y * 2, seed + 11);
        const chip = 0.78 - rust * 0.14;
        const pit = rust > 0 ? Math.max(flake > chip ? 1 : 0, 0.6 * rust * smooth(chip - 0.16, chip, flake)) : 0;
        const shade = (1 - tone[0] / 2 + tone[0] * cloud + tone[1] * (grit - 0.5) + streak * (brush - 0.5)) * (1 - grime[0] * dirt);
        const height = (noise(x, y, 4, seed + 6) - 0.5) * relief + streak * (brush - 0.5) * 2 - pit * grit * 0.6;
        put(layer, x, y, [0.88, 0.88 * (1 - 0.45 * pit), 0.88 * (1 - 0.7 * pit)], shade, shine * (1 - grime[1] * dirt) * (1 - 0.8 * pit), height);
        layer.emissive[at(x, y)] = noise(x, y, 16, seed + 7) * 0.65 + noise(x, y, 8, seed + 8) * 0.35;
      }
    }
  }

  function encodeLayer(layer, normalStrength) {
    const albedo = new Uint8Array(S * S * 4);
    const normal = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const i = at(x, y);
        albedo[i * 4] = clamp(layer.color[i * 3], 0, 1) * 255;
        albedo[i * 4 + 1] = clamp(layer.color[i * 3 + 1], 0, 1) * 255;
        albedo[i * 4 + 2] = clamp(layer.color[i * 3 + 2], 0, 1) * 255;
        albedo[i * 4 + 3] = clamp(layer.emissive[i], 0, 1) * 255;
        const dx = (layer.height[at(x + 1, y)] - layer.height[at(x - 1, y)]) * normalStrength;
        const dy = (layer.height[at(x, y + 1)] - layer.height[at(x, y - 1)]) * normalStrength;
        const inv = 1 / Math.hypot(dx, dy, 1);
        normal[i * 4] = (-dx * inv * 0.5 + 0.5) * 255;
        normal[i * 4 + 1] = (-dy * inv * 0.5 + 0.5) * 255;
        normal[i * 4 + 2] = (inv * 0.5 + 0.5) * 255;
        normal[i * 4 + 3] = clamp(layer.spec[i], 0, 1) * 255;
      }
    }
    return { albedo, normal };
  }

  // One set of LAYER_COUNT layers per district, in the districts' order: a district's layer n
  // is at n + zone * LAYER_COUNT.
  function buildLayers() {
    return RC.data.v3.DISTRICTS.flatMap((district) => {
      usePalette(district.look.palette);
      STYLE = district.look.style;
      if (!WALL_STYLES[STYLE]) {
        throw new Error(`District "${district.id}" has no surface style "${STYLE}".`);
      }
      return buildLayerSet();
    });
  }

  function buildLayerSet() {
    const rng = RC.core.createRng(0x5ca57);
    const painters = {
      wallPlate: (layer) => paintWallPlate(layer, rng, 0),
      wallPlateB: (layer) => paintWallPlate(layer, rng, 1),
      wallPlateC: (layer) => paintWallPlate(layer, rng, 2),
      wallRibs: paintWallRibs,
      wallVent: (layer) => paintWallVent(layer, rng),
      wallTrim: (layer) => paintWallTrim(layer, rng, false),
      wallTrimInscribed: (layer) => paintWallTrim(layer, rng, true),
      floorPanel: (layer) => paintFloorPanel(layer, rng, 0),
      floorPanelB: (layer) => paintFloorPanel(layer, rng, 1),
      floorGrate: paintFloorGrate,
      ceilPanel: paintCeilPanel,
      ceilLamp: paintCeilLamp,
      rigMetal: paintRigMetal,
      wallSecret: (layer) => paintWallSecret(layer, rng),
      floorSlag: paintFloorSlag,
      wallTop: paintWallTop,
      rigPaint: (layer) => paintRigSurface(layer, RIG_SURFACES.rigPaint),
      rigSteel: (layer) => paintRigSurface(layer, RIG_SURFACES.rigSteel),
      rigDark: (layer) => paintRigSurface(layer, RIG_SURFACES.rigDark),
      rigBone: (layer) => paintRigSurface(layer, RIG_SURFACES.rigBone),
    };
    const encoded = new Array(LAYER_COUNT);
    for (const [name, index] of Object.entries(LAYERS)) {
      const layer = createLayer();
      painters[name](layer, rng);
      encoded[index] = encodeLayer(layer, name.startsWith("rig") ? 0.35 : 0.9);
    }
    return encoded;
  }

  function uploadArray(gl, internalFormat, layers, key) {
    const { glx } = RC.render;
    const texture = glx.createTexture(gl, gl.TEXTURE_2D_ARRAY, {
      min: gl.LINEAR_MIPMAP_LINEAR,
      mag: gl.LINEAR,
      wrap: gl.REPEAT,
    });
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(S) + 1, internalFormat, S, S, layers.length);
    layers.forEach((layer, index) => {
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, index, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, layer[key]);
    });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
    if (anisotropy) {
      gl.texParameterf(
        gl.TEXTURE_2D_ARRAY,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
    }
    return texture;
  }

  function createSurfaceTextures(gl) {
    const layers = buildLayers();
    return {
      albedo: uploadArray(gl, gl.SRGB8_ALPHA8, layers, "albedo"),
      normal: uploadArray(gl, gl.RGBA8, layers, "normal"),
      layers,
    };
  }

  RC.render.textures = { LAYERS, LAYER_COUNT, createSurfaceTextures };
})();
