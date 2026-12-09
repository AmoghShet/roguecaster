"use strict";

// Paints the game's icon and writes every size the page asks for:
//   icons/favicon-16.png, icons/favicon-32.png   the browser tab
//   icons/icon-180.png                           the iPhone home screen
//   icons/icon-192.png, icons/icon-512.png       the web manifest
// Run: node tools/icons.js
//
// The icon is a 32 x 32 texel tile painted the way js/ui/skin.js paints the interface's plates:
// riveted iron with rust in it, and on it the first game's visor. Larger sizes are whole multiples
// of the tile, so its texels stay square.

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const SIZE = 32;

const STEEL = [58, 50, 56];
const RUST = [143, 58, 20];
const PAINT = [153, 74, 43];
const WELL = [20, 17, 22];
const EMBER = [140, 48, 14];
const GLYPH = [255, 128, 41];
const HOT = [255, 208, 122];
const WHITE = [255, 236, 190];

// The first game's icon, redrawn: a rust-painted ring around a dark well, a lit slit across it.
// Ellipses are centred on the tile, in texels: the ring's outside, then the well inside it.
const RING = { rx: 11, ry: 13.5 };
const WELL_SIZE = { rx: 5.5, ry: 8 };
const SLIT = { left: 9, right: 22, top: 13, bottom: 15, core: 14 };

// The same hash as js/ui/skin.js, so the plate's grain is the interface's.
function hash(x, y, seed) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const shade = (color, by) => color.map((value) => value * by);
const within = (x, y, { rx, ry }) => ((x + 0.5 - SIZE / 2) / rx) ** 2 + ((y + 0.5 - SIZE / 2) / ry) ** 2 <= 1;
const inWell = (x, y) => within(x, y, WELL_SIZE);
const inRing = (x, y) => within(x, y, RING) && !inWell(x, y);
const inSlit = (x, y) => x >= SLIT.left && x <= SLIT.right && y >= SLIT.top && y <= SLIT.bottom;

function paintPlate(at, put) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      let by = 0.72 + hash(x >> 2, y >> 2, 3) * 0.22 + hash(x, y, 7) * 0.2;
      if (hash(x, y, 11) > 0.984) {
        by *= 0.5;
      }
      const iron = shade(STEEL, by);
      put(x, y, hash(x >> 1, y >> 1, 21) > 0.82 ? mix(iron, shade(RUST, 0.7 + hash(x, y, 5) * 0.3), 0.45) : iron);
    }
  }
  for (let i = 0; i < SIZE; i += 1) {
    put(i, 0, shade(STEEL, 0.4));
    put(0, i, shade(STEEL, 0.4));
    put(i, SIZE - 1, shade(STEEL, 0.32));
    put(SIZE - 1, i, shade(STEEL, 0.32));
  }
  for (let i = 1; i < SIZE - 1; i += 1) {
    put(i, 1, shade(at(i, 1), 1.18));
    put(1, i, shade(at(1, i), 1.12));
  }
  for (const [x, y] of [[3, 3], [SIZE - 4, 3], [3, SIZE - 5], [SIZE - 4, SIZE - 5]]) {
    put(x, y, shade(STEEL, 1.7));
    put(x, y + 1, shade(STEEL, 0.45));
  }
}

// The ring is lit along its top edge and shadowed along its bottom; the well warms toward the slit.
function paintVisor(put) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (inRing(x, y)) {
        let color = shade(PAINT, 0.78 + hash(x >> 1, y >> 1, 51) * 0.2 + hash(x, y, 53) * 0.14);
        if (hash(x, y, 55) > 0.86) {
          color = shade(RUST, 0.7);
        }
        if (!within(x, y - 1, RING)) {
          color = shade(color, 1.25);
        }
        if (!within(x, y + 1, RING)) {
          color = shade(color, 0.6);
        }
        put(x, y, color);
      } else if (inWell(x, y)) {
        put(x, y, mix(shade(WELL, 0.8 + hash(x, y, 57) * 0.3), EMBER, Math.max(0, 0.5 - Math.abs(y - SLIT.core) * 0.12)));
      }
      if (inSlit(x, y)) {
        let color = y === SLIT.core ? mix(HOT, WHITE, 0.6) : HOT;
        if (x === SLIT.left || x === SLIT.right) {
          color = GLYPH;
        }
        put(x, y, shade(color, 0.9 + hash(x, y, 59) * 0.1));
      }
    }
  }
}

function paintIcon() {
  const texels = new Array(SIZE * SIZE);
  const at = (x, y) => texels[y * SIZE + x];
  const put = (x, y, color) => {
    texels[y * SIZE + x] = color;
  };
  paintPlate(at, put);
  paintVisor(put);
  return at;
}

function encodePng(width, height, colorAt) {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    return c >>> 0;
  });
  const crc = (bytes) => {
    let c = 0xffffffff;
    for (const byte of bytes) {
      c = table[(c ^ byte) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const row = width * 3 + 1;
  const raw = Buffer.alloc(row * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      colorAt(x, y).forEach((value, i) => {
        raw[y * row + 1 + x * 3 + i] = Math.max(0, Math.min(255, Math.round(value)));
      });
    }
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

// `size` pixels across: the tile at the largest whole multiple that fits, centred, on the colour
// of its own border. Below the tile's size, each pixel is the average of the texels it covers.
function sizedIcon(at, size) {
  if (size < SIZE) {
    const span = SIZE / size;
    if (!Number.isInteger(span)) {
      throw new Error(`An icon of ${size} px does not divide the ${SIZE} texel tile evenly.`);
    }
    return (x, y) => {
      const sum = [0, 0, 0];
      for (let dy = 0; dy < span; dy += 1) {
        for (let dx = 0; dx < span; dx += 1) {
          at(x * span + dx, y * span + dy).forEach((value, i) => {
            sum[i] += value / (span * span);
          });
        }
      }
      return sum;
    };
  }
  const scale = Math.floor(size / SIZE);
  const margin = Math.floor((size - SIZE * scale) / 2);
  const border = at(0, 0);
  return (x, y) => {
    const tx = Math.floor((x - margin) / scale);
    const ty = Math.floor((y - margin) / scale);
    return tx >= 0 && ty >= 0 && tx < SIZE && ty < SIZE ? at(tx, ty) : border;
  };
}

const at = paintIcon();
for (const [file, size] of [["favicon-16.png", 16], ["favicon-32.png", 32], ["icon-180.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  fs.writeFileSync(path.join(ROOT, "icons", file), encodePng(size, size, sizedIcon(at, size)));
  console.log(`icons/${file}`);
}
