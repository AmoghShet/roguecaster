(function () {
  "use strict";
  const RC = globalThis.RC;

  // The interface is skinned with the same kind of small nearest-filtered tiles the world is built
  // from. They are painted once at boot and handed to the stylesheet as custom properties.

  const PLATE_SIZE = 32;
  const PLATE_COURSE = PLATE_SIZE / 2;
  const STEEL = [58, 50, 56];
  const GLYPH = [255, 128, 41];
  const GLYPH_HOT = [255, 208, 122];
  const GLYPH_ROWS = 7;
  const GLYPH_PITCH = 5;
  const GLYPH_COUNT = 32;

  function hash(x, y, seed) {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function createTile(width, height, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const image = context.createImageData(width, height);
    paint((x, y, color, shade = 1, alpha = 255) => {
      const i = (y * width + x) * 4;
      image.data[i] = Math.min(255, color[0] * shade);
      image.data[i + 1] = Math.min(255, color[1] * shade);
      image.data[i + 2] = Math.min(255, color[2] * shade);
      image.data[i + 3] = alpha;
    });
    context.putImageData(image, 0, 0);
    return `url(${canvas.toDataURL("image/png")})`;
  }

  // Two courses of riveted iron plate, the second offset by half a plate.
  function paintPlate(put) {
    const shade = new Float32Array(PLATE_SIZE * PLATE_SIZE);
    const at = (x, y) => (y % PLATE_SIZE) * PLATE_SIZE + (x % PLATE_SIZE);
    for (let y = 0; y < PLATE_SIZE; y += 1) {
      for (let x = 0; x < PLATE_SIZE; x += 1) {
        shade[at(x, y)] = 0.72 + hash(x >> 2, y >> 2, 3) * 0.22 + hash(x, y, 7) * 0.2;
      }
    }
    for (let course = 0; course < 2; course += 1) {
      const top = course * PLATE_COURSE;
      const seamX = course * PLATE_COURSE;
      for (let x = 0; x < PLATE_SIZE; x += 1) {
        shade[at(x, top)] = 0.46;
        shade[at(x, top + 1)] *= 1.16;
      }
      for (let y = top + 1; y < top + PLATE_COURSE; y += 1) {
        shade[at(seamX, y)] = 0.5;
        shade[at(seamX + 1, y)] *= 1.12;
      }
      for (const [dx, dy] of [
        [3, 3],
        [PLATE_SIZE - 3, 3],
        [3, PLATE_COURSE - 3],
        [PLATE_SIZE - 3, PLATE_COURSE - 3],
      ]) {
        shade[at(seamX + dx, top + dy)] = 1.5;
        shade[at(seamX + dx, top + dy + 1)] = 0.5;
      }
    }
    for (let y = 0; y < PLATE_SIZE; y += 1) {
      for (let x = 0; x < PLATE_SIZE; x += 1) {
        if (hash(x, y, 11) > 0.984) {
          shade[at(x, y)] *= 0.5;
          shade[at(x, y + 1)] *= 1.25;
        }
      }
    }
    for (let y = 0; y < PLATE_SIZE; y += 1) {
      for (let x = 0; x < PLATE_SIZE; x += 1) {
        put(x, y, STEEL, shade[at(x, y)]);
      }
    }
  }

  // A row of Furnace Synod tick-glyphs: a stem, one or two ticks across it, sometimes a loose dot.
  function paintGlyphs(put) {
    const rng = RC.core.createRng(0x5f0d);
    for (let glyph = 0; glyph < GLYPH_COUNT; glyph += 1) {
      if (glyph % 8 === 7) {
        continue;
      }
      const left = glyph * GLYPH_PITCH;
      const stem = rng.int(0, 2);
      const top = rng.int(0, 2);
      const bottom = GLYPH_ROWS - 1 - rng.int(0, 1);
      const lit = (x, y) => put(left + x, y, rng.next() > 0.82 ? GLYPH_HOT : GLYPH, 0.78 + rng.next() * 0.22);
      for (let y = top; y <= bottom; y += 1) {
        lit(stem, y);
      }
      const ticks = rng.int(1, 2);
      for (let tick = 0; tick < ticks; tick += 1) {
        const y = rng.int(top, bottom);
        const from = rng.int(0, 1);
        const to = rng.int(2, 3);
        for (let x = from; x <= to; x += 1) {
          lit(x, y);
        }
      }
      if (rng.next() > 0.6) {
        lit(3, rng.int(0, GLYPH_ROWS - 1));
      }
    }
  }

  // Perforated plate for recessed wells and dead controls.
  function paintGrate(put) {
    const base = [20, 17, 22];
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        const hole = x > 0 && x < 3 && y > 0 && y < 3;
        put(x, y, base, hole ? 0.3 : y === 3 && x > 0 && x < 3 ? 1.5 : 1);
      }
    }
  }

  function createSkin() {
    const style = document.documentElement.style;
    style.setProperty("--tile-plate", createTile(PLATE_SIZE, PLATE_SIZE, paintPlate));
    style.setProperty("--tile-glyph", createTile(GLYPH_COUNT * GLYPH_PITCH, GLYPH_ROWS, paintGlyphs));
    style.setProperty("--tile-grate", createTile(4, 4, paintGrate));
  }

  RC.ui.createSkin = createSkin;
})();
