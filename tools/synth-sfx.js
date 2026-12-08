"use strict";

// Writes V3's own sound effects as WAV files, made from arithmetic: there is no recording to
// start from. They are working sounds, tuned by reasoning and not by ear, and any of them can be
// replaced by a real file of the same name. After running this, run tools/build-sfx.js.
//   node tools/synth-sfx.js

const fs = require("fs");
const path = require("path");

const RATE = 44100;
const OUT = path.resolve(__dirname, "..", "assets", "audio", "v3");

function createNoise(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

function render(seconds, sampleAt) {
  const samples = new Float64Array(Math.round(seconds * RATE));
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = sampleAt(i / RATE, i);
  }
  return samples;
}

function writeWav(name, samples, peak = 0.89) {
  let loudest = 0;
  for (const value of samples) {
    loudest = Math.max(loudest, Math.abs(value));
  }
  const gain = loudest > 0 ? peak / loudest : 0;
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write("RIFF", 0, "latin1");
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write("WAVEfmt ", 8, "latin1");
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36, "latin1");
  data.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i += 1) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * gain)) * 32767), 44 + i * 2);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, name), data);
  console.log(`${name.padEnd(18)} ${(samples.length / RATE).toFixed(2)} s  ${data.length} bytes`);
}

// The killing hit: a low thump that drops in pitch, a double crunch of metal, a short ring.
function frameDeath() {
  const noise = createNoise(11);
  let phase = 0;
  let held = 0;
  return render(0.8, (t) => {
    const pitch = 38 + 78 * Math.exp(-t / 0.09);
    phase += (2 * Math.PI * pitch) / RATE;
    const thump = Math.tanh(Math.sin(phase) * 2.6) * Math.exp(-t / 0.2);
    // Each crunch is noise through a one-pole low-pass, so it is grit and not hiss.
    const burst = Math.exp(-t / 0.045) + (t > 0.085 ? 0.7 * Math.exp(-(t - 0.085) / 0.06) : 0);
    held += (noise() - held) * 0.32;
    const crunch = held * burst;
    const ring = (Math.sin(2 * Math.PI * 523 * t) + 0.7 * Math.sin(2 * Math.PI * 811 * t) + 0.5 * Math.sin(2 * Math.PI * 1307 * t)) * Math.exp(-t / 0.11);
    return thump * 0.95 + crunch * 0.8 + ring * 0.09;
  });
}

// The derez: a square tone stepping down the scale while it is crushed coarser and breaks up,
// then one low tone as the picture goes out.
function frameDerez() {
  const noise = createNoise(23);
  const FALL = 1.15;
  const STEPS = 16;
  let phase = 0;
  let hold = 0;
  let heldFor = 0;
  let gate = 1;
  let gateSlice = -1;
  let tonePhase = 0;
  return render(1.6, (t) => {
    let out = 0;
    if (t < FALL) {
      const k = t / FALL;
      const step = Math.floor(k * STEPS);
      const pitch = 1250 * Math.pow(72 / 1250, step / (STEPS - 1)) * (1 + 0.012 * Math.sin(step * 12.9898));
      phase += pitch / RATE;
      const square = phase % 1 < 0.5 ? 1 : -1;
      // Held for longer and longer runs of samples, and rounded to fewer and fewer levels.
      heldFor -= 1;
      if (heldFor <= 0) {
        const levels = Math.round(48 - 42 * k);
        hold = Math.round((square * 0.8 + noise() * 0.2 * k) * levels) / levels;
        heldFor = 1 + Math.floor(k * k * 26);
      }
      // It drops out for a slice now and then, more often as it goes.
      const slice = Math.floor(t / 0.014);
      if (slice !== gateSlice) {
        gateSlice = slice;
        gate = (noise() + 1) / 2 < k * 0.55 ? 0 : 1;
      }
      out += hold * gate * (0.9 - 0.6 * k);
    }
    if (t >= FALL - 0.02) {
      const since = t - (FALL - 0.02);
      tonePhase += (2 * Math.PI * 55) / RATE;
      out += (Math.sin(tonePhase) + 0.5 * Math.sin(tonePhase * 2)) * Math.min(1, since / 0.02) * Math.exp(-since / 0.16) * 0.9;
    }
    return out;
  });
}

writeWav("frame_death.wav", frameDeath());
writeWav("frame_derez.wav", frameDerez(), 0.7);
