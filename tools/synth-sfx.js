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

// rate: samples a second, for a sound low enough to be written with fewer than RATE.
function render(seconds, sampleAt, rate = RATE) {
  const samples = new Float64Array(Math.round(seconds * rate));
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = sampleAt(i / rate, i);
  }
  return samples;
}

function writeWav(name, samples, peak = 0.89, rate = RATE) {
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
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36, "latin1");
  data.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i += 1) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * gain)) * 32767), 44 + i * 2);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, name), data);
  console.log(`${name.padEnd(18)} ${(samples.length / rate).toFixed(2)} s  ${data.length} bytes  x${gain.toFixed(3)}`);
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

// The frame cast in, the derez the other way about: the low tone the picture went out on comes
// up out of nothing, the crushed grit over it thins at each of the picture's six steps, and a
// dull knock seats it as the picture comes whole, `seconds` in. Nothing climbs in pitch.
function frameCast(seconds, rate) {
  const noise = createNoise(29);
  const STEPS = 6;
  let tone = 0;
  let hold = 0;
  let heldFor = 0;
  let low = 0;
  return render(seconds + 0.35, (t) => {
    const k = Math.min(1, t / seconds);
    tone += (2 * Math.PI * (55 + 2 * (1 - k))) / rate;
    const swell = t < seconds ? Math.pow(k, 1.6) : Math.exp(-(t - seconds) / 0.05);
    const hum = (Math.sin(tone) + 0.45 * Math.sin(tone * 2)) * swell * 0.8;
    const step = Math.min(STEPS, Math.floor(k * STEPS));
    heldFor -= 1;
    if (heldFor <= 0) {
      const levels = 6 + step * 7;
      hold = Math.round(noise() * levels) / levels;
      heldFor = 1 + Math.floor((1 - step / STEPS) ** 2 * 13);
    }
    low += (hold - low) * 0.4;
    const grit = t < seconds ? low * (1 - step / STEPS) * 0.55 : 0;
    const sinceStep = (k * STEPS - step) * (seconds / STEPS);
    const tick = t < seconds && step > 0 ? Math.sin(2 * Math.PI * 190 * sinceStep) * Math.exp(-sinceStep / 0.012) * 0.25 : 0;
    const since = t - seconds;
    const seat = since >= 0 ? Math.sin(2 * Math.PI * 70 * since) * Math.exp(-since / 0.07) * 0.9 : 0;
    return hum + grit + tick + seat;
  }, rate);
}

// The menus' own sounds. Each is at its loudest on its first samples, so a press is heard as it
// is made: the first game's click, which they take the place of, swells for a tenth of a second.
// Nothing in them rises, and none rings: a rising or a ringing sound would praise the press.
// What is low in them is driven hard enough to be heard in its overtones on a phone's speaker,
// which carries little under 300 Hz.
// A tick is a snap of noise and a short tone of `pitch`, with a share `body` of the octave under.
function uiTick(t, noise, state, pitch, long, body) {
  state.held += (noise() - state.held) * 0.55;
  const snap = state.held * Math.exp(-t / 0.004);
  const tone = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t / (long * 0.35));
  const under = Math.sin(Math.PI * pitch * t) * Math.exp(-t / (long * 0.5)) * body;
  return snap * 0.9 + tone * 0.6 + under;
}

// The cursor stepping from one control to the next: the least of them, a dry tick.
function uiMove() {
  const noise = createNoise(449);
  const state = { held: 0 };
  return render(0.035, (t) => uiTick(t, noise, state, 1240, 0.02, 0));
}

function uiConfirm() {
  const noise = createNoise(457);
  const state = { held: 0 };
  return render(0.07, (t) => uiTick(t, noise, state, 880, 0.05, 0.3));
}

// Lower and shorter than a confirm: a step back, not a choice.
function uiBack() {
  const noise = createNoise(461);
  const state = { held: 0 };
  return render(0.06, (t) => uiTick(t, noise, state, 520, 0.04, 0.2));
}

// The confirm, then a heavy low stamp 60 ms after it: a thump that drops, and the clack of the
// die meeting the plate, which is the part of it a phone's speaker plays.
function uiPurchase() {
  const noise = createNoise(463);
  const state = { held: 0 };
  let phase = 0;
  let clack = 0;
  return render(0.3, (t) => {
    let out = uiTick(t, noise, state, 880, 0.05, 0.3) * 0.7;
    const since = t - 0.06;
    if (since >= 0) {
      phase += (2 * Math.PI * (84 + 40 * Math.exp(-since / 0.025))) / RATE;
      clack += (noise() - clack) * 0.2;
      out += Math.tanh(Math.sin(phase) * 3.2) * Math.exp(-since / 0.07) * 0.8 + clack * Math.exp(-since / 0.03) * 1.4;
    }
    return out;
  });
}

// A press that cannot do what it asks: two dull knocks, close together, under the confirm's
// pitch and shorter than the confirm's ring.
function uiRefuse() {
  const noise = createNoise(467);
  let held = 0;
  return render(0.11, (t) => {
    let out = 0;
    for (const at of [0, 0.05]) {
      const since = t - at;
      if (since >= 0) {
        held += (noise() - held) * 0.25;
        out += (Math.tanh(Math.sin(2 * Math.PI * 233 * since) * 4) * 0.6 + held * 0.8) * Math.exp(-since / 0.016);
      }
    }
    return out;
  });
}

// The frame's own body under a heavy blow: metal taking a load and settling. It is a hostile's
// wind-up turned about, so that it is never taken for one: where a wind-up climbs, tightens,
// catches quicker and quicker and ends on a blow, this is loudest as the blow lands and then
// falls in pitch, slackens and catches slower and slower until it is gone. Three takes, so
// that two blows close together are not the same sound twice.
//   long        how long it lasts, in seconds
//   high, fall  its pitch as the blow lands, and how far that falls, in Hz
//   grit        where its creak sits, in Hz: the part of it a phone's speaker can play
//   teeth       how many times a second the creak catches, at the start and at the end
function frameStrain({ seed, long, high, fall, grit, teeth }) {
  const noise = createNoise(seed);
  const pole = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / RATE);
  const above = pole(grit * 1.5);
  const below = pole(grit * 0.6);
  let phase = 0;
  let caught = 0;
  let upper = 0;
  let lower = 0;
  return render(long, (t) => {
    const k = t / long;
    const raw = noise();
    upper += (raw - upper) * above;
    lower += (upper - lower) * below;
    const creak = (upper - lower) * 3;
    phase += (2 * Math.PI * (high - fall * k)) / RATE;
    caught += (teeth[0] + (teeth[1] - teeth[0]) * k) / RATE;
    const bite = Math.exp(-((caught % 1) / 0.22));
    const groan = Math.tanh(Math.sin(phase) * 3) * (0.45 + 0.55 * bite) * 0.7;
    return (groan + creak * bite * 1.3) * Math.min(1, t / 0.004) * (1 - k) ** 1.6;
  });
}

// The lance winding up: a whine that climbs and tightens over the wind-up, with a low hum under
// it. Its length is the wind-up's, so the shot's crack lands on its last sample.
function lanceCharge() {
  const LENGTH = 0.7;
  let phase = 0;
  let humPhase = 0;
  return render(LENGTH, (t) => {
    const k = t / LENGTH;
    const pitch = 190 * Math.pow(1500 / 190, k * k);
    phase += (2 * Math.PI * pitch) / RATE;
    humPhase += (2 * Math.PI * (62 + 40 * k)) / RATE;
    const flutter = 1 + 0.25 * Math.sin(2 * Math.PI * (9 + 34 * k) * t);
    const whine = (Math.sin(phase) + 0.45 * Math.sin(phase * 2.01) + 0.2 * Math.sin(phase * 3.02)) * flutter;
    const hum = Math.tanh(Math.sin(humPhase) * 2);
    const swell = Math.min(1, t / 0.03) * (0.18 + 0.82 * k * k) * Math.min(1, (LENGTH - t) / 0.006);
    return (whine * 0.6 + hum * 0.4) * swell;
  });
}

// The lance's shot: a crack, a tone that falls two octaves in a blink, a low push, and a ring of
// the rails after it.
function lanceShot() {
  const noise = createNoise(37);
  let zap = 0;
  let low = 0;
  let last = 0;
  return render(0.75, (t) => {
    const raw = noise();
    // Noise less its own average: the crack is the bright half of it.
    const bright = raw - last;
    last += (raw - last) * 0.25;
    const crack = bright * Math.exp(-t / 0.018);
    zap += (2 * Math.PI * (160 + 2600 * Math.exp(-t / 0.05))) / RATE;
    low += (2 * Math.PI * (44 + 70 * Math.exp(-t / 0.08))) / RATE;
    const fall = Math.tanh(Math.sin(zap) * 1.8) * Math.exp(-t / 0.11);
    const push = Math.sin(low) * Math.exp(-t / 0.16);
    const ring = (Math.sin(2 * Math.PI * 1180 * t) + 0.6 * Math.sin(2 * Math.PI * 1766 * t)) * Math.exp(-t / 0.2);
    return crack * 0.9 + fall * 0.7 + push * 0.8 + ring * 0.07;
  });
}

// The mortar firing: a hollow thump out of a wide tube, with the tube's own note under it.
function mortarShot() {
  const noise = createNoise(41);
  let phase = 0;
  let held = 0;
  return render(0.5, (t) => {
    phase += (2 * Math.PI * (58 + 110 * Math.exp(-t / 0.05))) / RATE;
    const thump = Math.tanh(Math.sin(phase) * 2.2) * Math.exp(-t / 0.13);
    held += (noise() - held) * 0.12;
    const puff = held * Math.exp(-t / 0.05);
    const tube = (Math.sin(2 * Math.PI * 233 * t) + 0.5 * Math.sin(2 * Math.PI * 351 * t)) * Math.exp(-t / 0.09);
    return thump * 0.95 + puff * 1.4 + tube * 0.16;
  });
}

// The shell landing: a dull, wet thud, then slag hissing and spitting as it spreads.
function mortarLand() {
  const noise = createNoise(53);
  let phase = 0;
  let low = 0;
  let last = 0;
  let spit = 0;
  return render(0.9, (t) => {
    phase += (2 * Math.PI * (50 + 60 * Math.exp(-t / 0.04))) / RATE;
    const thud = Math.sin(phase) * Math.exp(-t / 0.09);
    const raw = noise();
    low += (raw - low) * 0.2;
    const splat = low * Math.exp(-t / 0.06);
    // The hiss is the bright part of the noise; the spits are short gates on it, thinning out.
    const bright = raw - last;
    last += (raw - last) * 0.35;
    if (noise() > 0.9992 - 0.0006 * Math.exp(-t / 0.3)) {
      spit = 1;
    }
    spit *= 0.9985;
    const hiss = bright * (0.25 * Math.exp(-t / 0.35) + 0.5 * spit * Math.exp(-t / 0.5));
    return thud * 0.9 + splat * 1.2 + hiss * 0.5 * Math.min(1, t / 0.03);
  });
}

// A grenade leaving the hand: a short rush of air, falling.
function grenadeThrow() {
  const noise = createNoise(61);
  let held = 0;
  return render(0.22, (t) => {
    held += (noise() - held) * (0.5 - 1.6 * t);
    return held * Math.sin(Math.PI * Math.min(1, t / 0.22)) ** 0.6;
  });
}

// A frag: a hard crack, a deep push that drops away, and grit raining after it.
function fragBurst() {
  const noise = createNoise(67);
  let low = 0;
  let held = 0;
  let last = 0;
  return render(0.9, (t) => {
    low += (2 * Math.PI * (36 + 120 * Math.exp(-t / 0.045))) / RATE;
    const push = Math.tanh(Math.sin(low) * 3) * Math.exp(-t / 0.2);
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.3;
    held += (raw - held) * 0.18;
    const crack = bright * Math.exp(-t / 0.012);
    const body = held * Math.exp(-t / 0.12);
    const grit = bright * 0.25 * Math.exp(-t / 0.35) * (t > 0.08 ? 1 : 0);
    return crack * 0.9 + push * 1.0 + body * 1.3 + grit;
  });
}

// A shock: a snap, then a tone that warbles down as the charge bleeds off, with a hum under it.
function shockBurst() {
  const noise = createNoise(71);
  let phase = 0;
  let hum = 0;
  let last = 0;
  return render(0.7, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.4;
    const pitch = (260 + 1900 * Math.exp(-t / 0.09)) * (1 + 0.12 * Math.sin(2 * Math.PI * 31 * t));
    phase += (2 * Math.PI * pitch) / RATE;
    hum += (2 * Math.PI * 92) / RATE;
    const snap = bright * Math.exp(-t / 0.01);
    const tone = (Math.sin(phase) > 0 ? 1 : -1) * Math.exp(-t / 0.16) * 0.5;
    const under = Math.sin(hum) * Math.exp(-t / 0.3) * 0.5;
    const crackle = bright * 0.3 * (noise() > 0.86 ? 1 : 0) * Math.exp(-t / 0.3);
    return snap * 0.8 + tone + under + crackle;
  });
}

// The katana breaking: a hard snap, then steel ringing as the pieces fall, each at its own pitch.
function katanaBreak() {
  const noise = createNoise(79);
  let last = 0;
  return render(0.9, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.5;
    const snap = bright * Math.exp(-t / 0.008);
    let ring = 0;
    for (const [pitch, start, decay] of [[2093, 0, 0.22], [2794, 0.03, 0.18], [3520, 0.07, 0.14], [1661, 0.12, 0.25]]) {
      if (t >= start) {
        ring += Math.sin(2 * Math.PI * pitch * (t - start)) * Math.exp(-(t - start) / decay);
      }
    }
    return snap * 1.2 + ring * 0.22;
  });
}

// The Hunter's warning: two low, sour horn notes, each with a growl in it.
function hunterAlert() {
  let phase = 0;
  return render(1.3, (t) => {
    const second = t >= 0.6;
    const local = second ? t - 0.6 : t;
    const pitch = second ? 87 : 110;
    phase += (2 * Math.PI * pitch) / RATE;
    const horn = Math.tanh((Math.sin(phase) + 0.6 * Math.sin(phase * 2.01) + 0.4 * Math.sin(phase * 3.03)) * 1.8);
    const growl = 1 + 0.35 * Math.sin(2 * Math.PI * 27 * t);
    const shape = Math.min(1, local / 0.03) * Math.exp(-local / 0.45);
    return horn * growl * shape;
  });
}

// A Relay breaking: the link's hum is cut, and its charge cracks back down the lines.
function relayBreak() {
  const noise = createNoise(83);
  let phase = 0;
  let last = 0;
  return render(0.6, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.4;
    phase += (2 * Math.PI * (900 * Math.exp(-t / 0.12) + 70)) / RATE;
    const fall = Math.sin(phase) * Math.exp(-t / 0.18);
    const crack = bright * (noise() > 0.8 ? 1 : 0.15) * Math.exp(-t / 0.2);
    return fall * 0.7 + crack * 0.8;
  });
}

// An Arrestor's throw: a whine that climbs for as long as the ring takes to close, with a beat
// in it that quickens.
function ringThrow() {
  let phase = 0;
  let beat = 0;
  return render(1.2, (t) => {
    const k = t / 1.2;
    phase += (2 * Math.PI * (180 + 520 * k * k)) / RATE;
    beat += (2 * Math.PI * (6 + 22 * k)) / RATE;
    const whine = Math.sin(phase) + 0.35 * Math.sin(phase * 2.02) + 0.2 * Math.sin(phase * 3.01);
    const shape = Math.min(1, t / 0.05) * (0.35 + 0.65 * k) * Math.min(1, (1.2 - t) / 0.02);
    return whine * (0.7 + 0.3 * Math.sin(beat)) * shape;
  });
}

// The ring closing: a heavy clamp, then the low hum of the wall standing.
function ringClose() {
  const noise = createNoise(131);
  let phase = 0;
  let last = 0;
  return render(0.7, (t) => {
    const raw = noise();
    last += (raw - last) * 0.25;
    phase += (2 * Math.PI * (70 + 160 * Math.exp(-t / 0.03))) / RATE;
    const clamp = last * Math.exp(-t / 0.035) * 1.6 + Math.sin(phase) * Math.exp(-t / 0.1);
    const hum = (Math.sin(2 * Math.PI * 96 * t) + 0.4 * Math.sin(2 * Math.PI * 193 * t)) * Math.min(1, t / 0.08) * Math.exp(-t / 0.32);
    return clamp + hum * 0.5;
  });
}

// The ring letting go: its hum runs down.
function ringEnd() {
  let phase = 0;
  return render(0.5, (t) => {
    phase += (2 * Math.PI * (40 + 260 * Math.exp(-t / 0.14))) / RATE;
    return (Math.sin(phase) + 0.3 * Math.sin(phase * 2.01)) * Math.min(1, t / 0.01) * Math.exp(-t / 0.16);
  });
}

// A throw broken: the whine cut off, and a spit of static.
function ringFail() {
  const noise = createNoise(149);
  let phase = 0;
  let last = 0;
  return render(0.32, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.5;
    phase += (2 * Math.PI * (700 * Math.exp(-t / 0.05) + 90)) / RATE;
    return Math.sin(phase) * Math.exp(-t / 0.06) * 0.8 + bright * Math.exp(-t / 0.07) * 0.7;
  });
}

// The ring discharging inward: a crack, and a low boom under it.
function ringDischarge() {
  const noise = createNoise(167);
  let phase = 0;
  let last = 0;
  return render(0.8, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.35;
    phase += (2 * Math.PI * (48 + 110 * Math.exp(-t / 0.06))) / RATE;
    const boom = Math.sin(phase) * Math.exp(-t / 0.22);
    const crack = bright * (noise() > 0.7 ? 1 : 0.2) * Math.exp(-t / 0.16);
    return boom + crack * 0.9;
  });
}

// The frame against the wall of a ring: a short, dull buzz.
function ringPress() {
  return render(0.16, (t) => {
    const buzz = Math.tanh(Math.sin(2 * Math.PI * 118 * t) * 3) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 31 * t));
    return buzz * Math.min(1, t / 0.008) * Math.min(1, (0.16 - t) / 0.05);
  });
}

// A Spitter's cast cooking off: a wet pop, and the charge spitting out after it.
function cookOff() {
  const noise = createNoise(181);
  let phase = 0;
  let last = 0;
  return render(0.55, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.3;
    phase += (2 * Math.PI * (120 + 480 * Math.exp(-t / 0.025))) / RATE;
    const pop = Math.sin(phase) * Math.exp(-t / 0.05) + last * Math.exp(-t / 0.03);
    const spit = bright * (noise() > 0.6 ? 1 : 0.1) * Math.exp(-t / 0.15) * Math.min(1, t / 0.03);
    return pop + spit * 0.8;
  });
}

// A Ram planting: a ratchet winding tight under a hum that climbs, for as long as the plant lasts.
function ramPlant() {
  const noise = createNoise(211);
  let phase = 0;
  let click = 0;
  let last = 0;
  return render(0.9, (t) => {
    const k = t / 0.9;
    phase += (2 * Math.PI * (55 + 120 * k * k)) / RATE;
    click += (10 + 34 * k) / RATE;
    const tooth = Math.exp(-((click % 1) / 0.08));
    last += (noise() - last) * 0.5;
    const hum = Math.tanh(Math.sin(phase) * 2.2) + 0.3 * Math.sin(phase * 2.01);
    const shape = Math.min(1, t / 0.04) * (0.4 + 0.6 * k) * Math.min(1, (0.9 - t) / 0.02);
    return (hum * 0.7 + last * tooth * 0.9) * shape;
  });
}

// A Ram running: the charge let go, a roar of feet and engine that holds for the length of a run.
function ramRun() {
  const noise = createNoise(223);
  let phase = 0;
  let last = 0;
  let step = 0;
  return render(1.3, (t) => {
    phase += (2 * Math.PI * (150 - 40 * Math.min(1, t / 1.3))) / RATE;
    step += 11 / RATE;
    last += (noise() - last) * 0.18;
    const feet = Math.exp(-((step % 1) / 0.12));
    const engine = Math.tanh(Math.sin(phase) * 3) * 0.6 + last * 1.4;
    const shape = Math.min(1, t / 0.03) * Math.min(1, (1.3 - t) / 0.25);
    return (engine * (0.6 + 0.4 * feet)) * shape;
  });
}

// A Ram meeting a wall: one flat slam, plate ringing after it, grit falling.
function ramCrash() {
  const noise = createNoise(227);
  let phase = 0;
  let last = 0;
  return render(0.75, (t) => {
    const raw = noise();
    last += (raw - last) * 0.22;
    phase += (2 * Math.PI * (44 + 110 * Math.exp(-t / 0.04))) / RATE;
    const slam = Math.tanh(Math.sin(phase) * 3) * Math.exp(-t / 0.16) + last * Math.exp(-t / 0.05) * 1.8;
    const ring = (Math.sin(2 * Math.PI * 311 * t) + 0.6 * Math.sin(2 * Math.PI * 467 * t) + 0.4 * Math.sin(2 * Math.PI * 829 * t)) * Math.exp(-t / 0.2);
    const grit = (raw - last) * (noise() > 0.7 ? 1 : 0.1) * Math.exp(-t / 0.3) * Math.min(1, t / 0.05);
    return slam + ring * 0.16 + grit * 0.35;
  });
}

// A Sighter aiming: one thin tone that climbs and tightens for as long as the aim takes.
function sighterAim() {
  let phase = 0;
  let trill = 0;
  return render(1.4, (t) => {
    const k = t / 1.4;
    phase += (2 * Math.PI * (700 + 900 * k * k * k)) / RATE;
    trill += (2 * Math.PI * (4 + 30 * k * k)) / RATE;
    const tone = Math.sin(phase) + 0.25 * Math.sin(phase * 2.003);
    const shape = Math.min(1, t / 0.06) * (0.25 + 0.75 * k) * Math.min(1, (1.4 - t) / 0.015);
    return tone * (0.75 + 0.25 * Math.sin(trill)) * shape;
  });
}

// A Sighter's beam: a dry crack, and the line ringing down after it.
function sighterShot() {
  const noise = createNoise(241);
  let phase = 0;
  let last = 0;
  return render(0.45, (t) => {
    const raw = noise();
    const bright = raw - last;
    last += (raw - last) * 0.5;
    phase += (2 * Math.PI * (300 + 2400 * Math.exp(-t / 0.03))) / RATE;
    const crack = bright * Math.exp(-t / 0.018) * 1.6;
    const ring = Math.sin(phase) * Math.exp(-t / 0.09);
    return crack + ring * 0.7;
  });
}

// A Shade moving unseen: a breath of grit dragged over plate.
function shadeStir() {
  const noise = createNoise(251);
  let low = 0;
  let lower = 0;
  return render(0.5, (t) => {
    low += (noise() - low) * 0.09;
    lower += (low - lower) * 0.2;
    const swell = Math.sin(Math.PI * Math.min(1, t / 0.5)) ** 2;
    return (low - lower) * 6 * swell * (0.7 + 0.3 * Math.sin(2 * Math.PI * 13 * t));
  });
}

// A hostile winding up a blow: a low strain that tightens for as long as the wind-up lasts, then
// the blow let go. One family of four, told apart by pitch and by length, and in each the blow
// falls where the strain ends, `seconds` in: the game plays it faster or slower so that this is
// the moment the hostile strikes (js/audio/audio.js).
//   low, high  the strain's pitch as it starts and as the blow goes, in Hz
//   grit       where its rasp sits, in Hz: the part of it a phone's speaker can play
//   teeth      how many times a second the rasp catches, at the start and at the end; none for
//              a rasp that is one breath
//   blow       the blow's pitch in Hz; ring: how long it sounds, in seconds
function windUp({ seed, seconds, low, high, grit, teeth, blow, ring }) {
  const noise = createNoise(seed);
  const TAIL = 0.16;
  const pole = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / RATE);
  const above = pole(grit * 1.5);
  const below = pole(grit * 0.6);
  let phase = 0;
  let caught = 0;
  let upper = 0;
  let lower = 0;
  let blowPhase = 0;
  return render(seconds + TAIL, (t) => {
    // Noise kept to a band round `grit`: what passes the upper pole less what passes the lower.
    const raw = noise();
    upper += (raw - upper) * above;
    lower += (upper - lower) * below;
    const rasp = (upper - lower) * 3;
    if (t < seconds) {
      const k = t / seconds;
      phase += (2 * Math.PI * (low + (high - low) * k * k)) / RATE;
      let bite = 1;
      if (teeth) {
        caught += (teeth[0] + (teeth[1] - teeth[0]) * k) / RATE;
        bite = Math.exp(-((caught % 1) / 0.14));
      }
      const strain = Math.tanh(Math.sin(phase) * 1.8) * 0.6 + rasp * bite * 1.3;
      return strain * Math.min(1, t / 0.03) * (0.3 + 0.7 * k * k);
    }
    const since = t - seconds;
    blowPhase += (2 * Math.PI * blow * (0.55 + 0.45 * Math.exp(-since / 0.03))) / RATE;
    const thump = Math.tanh(Math.sin(blowPhase) * 2.4) * Math.exp(-since / ring);
    return thump * 0.75 + rasp * Math.exp(-since / 0.014);
  });
}

// A hostile's call: what the first of a wave to have the frame in sight gives, once. One family
// of ten, told apart by pitch, by how many notes and by how long. A call is short flat barks
// with a gap between them: nothing in it climbs, tightens or ends on a blow, which is what a
// wind-up does, and none of it is drawn out, which is what an aim or a throw is.
//   notes   each [starts, lasts, pitch] in seconds and Hz; a note falls by `fall` of its pitch
//   drive   how hard the tone is driven: more is harsher
//   grit    where its rasp sits, in Hz (the part of it a phone's speaker can play), and
//           `rasp`, how much of it there is
function call({ seed, notes, fall, drive, grit, rasp }) {
  const noise = createNoise(seed);
  const pole = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / RATE);
  const above = pole(grit * 1.5);
  const below = pole(grit * 0.6);
  let upper = 0;
  let lower = 0;
  const phases = notes.map(() => 0);
  const end = Math.max(...notes.map(([starts, lasts]) => starts + lasts));
  return render(end + 0.03, (t) => {
    const raw = noise();
    upper += (raw - upper) * above;
    lower += (upper - lower) * below;
    const band = (upper - lower) * 3;
    let out = 0;
    notes.forEach(([starts, lasts, pitch], index) => {
      const since = t - starts;
      if (since < 0) {
        return;
      }
      const k = Math.min(1, since / lasts);
      phases[index] += (2 * Math.PI * pitch * (1 - fall * k)) / RATE;
      const level = Math.min(1, since / 0.004) * Math.exp(-since / (lasts * 0.4));
      out += (Math.tanh(Math.sin(phases[index]) * drive) * 0.7 + band * rasp) * level;
    });
    return out;
  });
}

// A shot stopped by a braced shield: one dull, flat knock. It does not ring and its pitch does
// not fall, which is what sets it apart from a hit that went in.
function bracedHit() {
  const noise = createNoise(307);
  let held = 0;
  return render(0.16, (t) => {
    held += (noise() - held) * 0.16;
    const body = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t / 0.04) + 0.5 * Math.sin(2 * Math.PI * 370 * t) * Math.exp(-t / 0.022) + 0.6 * Math.sin(2 * Math.PI * 610 * t) * Math.exp(-t / 0.016);
    return (body + held * Math.exp(-t / 0.014) * 2.2) * Math.min(1, t / 0.0015);
  });
}

// What follows is for the bosses: the sound of their films and of their fights, played as cues
// (js/data/boss-sounds.js). Each is a voice of the sound the films were first cut with
// (pitches/bosses/tools/sound.py and cine-cut2.py), its numbers kept, so that a cue can ask for
// it at the level the film had it: what a file was multiplied by to fill it is printed beside
// it, and kept in that data file. Most of them are low, and are written at the lowest rate that
// holds them.

// Noise of the power those voices had at 44.1 kHz, at whatever rate it is made.
function whiteNoise(seed, rate) {
  const noise = createNoise(seed);
  const scale = Math.sqrt((3 * rate) / RATE);
  return () => noise() * scale;
}

// Two poles of a filter, "low" or "high": takes a sample, gives a sample.
function filter(kind, hz, rate, q = Math.SQRT1_2) {
  const turn = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(turn);
  const alpha = Math.sin(turn) / (2 * q);
  const b1 = kind === "low" ? 1 - cos : -(1 + cos);
  const b0 = Math.abs(b1) / 2;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return (x) => {
    const y = (b0 * x + b1 * x1 + b0 * x2 + 2 * cos * y1 - (1 - alpha) * y2) / (1 + alpha);
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

function bandOf(low, high, rate) {
  const above = filter("high", low, rate);
  const below = filter("low", high, rate);
  return (x) => below(above(x));
}

// Noise as loud in every octave as in the next.
function pinkNoise(seed, rate) {
  const white = whiteNoise(seed, rate);
  const held = [0, 0, 0];
  return () => {
    const raw = white();
    held[0] += (raw - held[0]) * 0.004;
    held[1] += (raw - held[1]) * 0.04;
    held[2] += (raw - held[2]) * 0.4;
    return held[0] * 9 + held[1] * 3 + held[2] + raw * 0.33;
  };
}

function loudness(samples) {
  let sum = 0;
  for (const value of samples) {
    sum += value * value;
  }
  return Math.sqrt(sum / samples.length);
}

// A length of sound that is to be laid end over end: it comes up over `edge` and goes down over
// `edge`, so that two of them overlapped by that much are as loud as one.
function ends(t, seconds, edge) {
  return Math.sin((Math.PI / 2) * Math.min(1, t / edge, (seconds - t) / edge));
}

// The room a film is in: a rumble under 110 Hz, and a tenth as much air over it.
function bossBed({ seed, rate, seconds, edge }) {
  const white = whiteNoise(seed, rate);
  const still = filter("high", 18, rate);
  const low = filter("low", 110, rate, 1);
  const pole = 1 - Math.exp((-2 * Math.PI * 110) / rate);
  const thin = bandOf(250, 1000, rate);
  let walk = 0;
  let held = 0;
  const rumble = render(seconds, () => {
    walk += white();
    held += (still(walk) - held) * pole;
    return low(held);
  }, rate);
  const air = render(seconds, () => thin(white()), rate);
  const level = (0.1 * loudness(rumble)) / loudness(air);
  return rumble.map((value, i) => (value + air[i] * level) * ends(i / rate, seconds, edge));
}

// The bed the films' first cuts had: noise that falls away above 139 Hz, kept between 50 and
// 380 Hz, and three low tones. A film's tones were steady, swelling and sinking slowly. Here
// each comes up from nothing over its own part of a length and is full by the end of it: two
// lengths' tones, one over the other, would meet out of step and cancel, and laid this way
// the next length's have not begun when this one's go.
function bossDrone({ seed, rate, seconds, edge }) {
  // hz, how loud at its fullest, and the seconds of the length it comes up over.
  const TONES = [[98, 0.09, 0.4, 2.4], [146.8, 0.068, 1, 3.2], [49, 0.089, 0.2, 1.6]];
  const white = whiteNoise(seed, rate);
  const above = filter("high", 50, rate);
  const below = filter("low", 380, rate);
  const pole = 1 - Math.exp((-2 * Math.PI * 139) / rate);
  let held = 0;
  const noise = render(seconds, () => {
    held += (white() - held) * pole;
    return below(above(held));
  }, rate);
  const level = 0.08 / loudness(noise);
  return noise.map((value, i) => {
    const t = i / rate;
    let tones = 0;
    for (const [hz, most, from, to] of TONES) {
      tones += most * Math.sin(2 * Math.PI * hz * t) * Math.sin((Math.PI / 2) * Math.max(0, Math.min(1, (t - from) / (to - from))));
    }
    return (value * level + tones) * ends(t, seconds, edge);
  });
}

// A blow on something heavy: a tone that drops and dies away over `long`, with a thud and a
// crack on the front of it.
function bossBoom({ seed, rate, pitch, long }) {
  const white = whiteNoise(seed, rate);
  const thud = filter("low", 500, rate);
  const crack = bandOf(900, 2600, rate);
  const seconds = long + 0.6;
  let phase = 0;
  return render(seconds, (t) => {
    phase += (2 * Math.PI * pitch * (0.42 + 0.58 * Math.exp(-t * 7))) / rate;
    const tone = Math.sin(phase) * Math.exp((-t * 3.2) / long);
    const front = 0.6 * thud(white()) * Math.exp(-t * 16) + 0.25 * crack(white()) * Math.exp(-t * 40);
    return (tone + front) * Math.min(1, (seconds - t) / 0.04);
  }, rate);
}

// The knock the films' first cuts had: one low note in three partials, and a soft crack of
// noise from under 1100 Hz.
function bossKnock({ seed, rate }) {
  const SECONDS = 0.9;
  const pink = pinkNoise(seed, rate);
  const below = filter("low", 1100, rate);
  const crack = render(SECONDS, () => below(pink()), rate);
  const level = 0.157 / loudness(crack);
  return crack.map((value, i) => {
    const t = i / rate;
    const thud = 0.8 * Math.sin(2 * Math.PI * 58 * t) + 0.45 * Math.sin(2 * Math.PI * 116 * t) + 0.25 * Math.sin(2 * Math.PI * 233 * t);
    return 0.8 * thud * Math.exp(-7 * t) + 0.5 * value * level * Math.exp(-16 * t);
  });
}

// The room a film is in, ringing on after its last blow: noise between 120 and 3500 Hz, dying
// away as that room did. The films' sound had the room on every voice; here it is heard only
// once everything else has stopped.
function bossRoom({ seed, rate, seconds }) {
  const pink = pinkNoise(seed, rate);
  const band = bandOf(120, 3500, rate);
  const ring = render(seconds, () => band(pink()), rate);
  const level = 1 / loudness(ring);
  return ring.map((value, i) => value * level * Math.exp((-5.5 * (i / rate)) / 2.6) * Math.min(1, (seconds - i / rate) / 0.2));
}

// Plate struck: six partials that are no chord, the high ones gone first, and the click of the
// blow. `long` is how long it rings.
function bossClank({ seed, rate, pitch, long }) {
  const PARTIALS = [[1, 1], [2.32, 0.6], [3.87, 0.45], [5.61, 0.3], [7.13, 0.22], [9.4, 0.12]];
  const white = whiteNoise(seed, rate);
  const click = bandOf(1500, 6000, rate);
  const seconds = long + 0.4;
  return render(seconds, (t) => {
    let ring = 0;
    PARTIALS.forEach(([ratio, level], k) => {
      ring += level * Math.sin(2 * Math.PI * pitch * ratio * t + k) * Math.exp((-t * (2.5 + 2.2 * k)) / long);
    });
    return (ring + 0.5 * click(white()) * Math.exp(-t * 90)) * 0.35 * Math.min(1, (seconds - t) / 0.04);
  }, rate);
}

// Iron dragged on iron, a length of it: four partials, each a narrow band of noise `band` Hz
// wide, with a judder `rough` times a second.
function bossScrape({ seed, rate, pitch, band, rough, seconds, edge }) {
  const PARTIALS = [[1, 1], [1.72, 0.6], [2.9, 0.4], [4.3, 0.22]];
  const white = whiteNoise(seed, rate);
  const drift = PARTIALS.map(() => filter("low", band, rate));
  const phases = PARTIALS.map(() => 0);
  const level = 9 * Math.sqrt(60 / band);
  return render(seconds, (t) => {
    const bend = 1 + 0.01 * Math.sin(2 * Math.PI * 0.8 * t);
    let sum = 0;
    PARTIALS.forEach(([ratio, share], k) => {
      phases[k] += (2 * Math.PI * pitch * ratio * bend) / rate;
      sum += share * drift[k](white()) * level * Math.sin(phases[k]);
    });
    return sum * (0.6 + 0.4 * Math.abs(Math.sin(2 * Math.PI * rough * t))) * 0.25 * ends(t, seconds, edge);
  }, rate);
}

// Steam, or grit running: a length of noise between `low` and `high`.
function bossHiss({ seed, rate, low, high, seconds, edge }) {
  const white = whiteNoise(seed, rate);
  const band = bandOf(low, high, rate);
  return render(seconds, (t) => band(white()) * ends(t, seconds, edge), rate);
}

// One small thing striking another: noise between `low` and `high`, gone in a few times `long`.
function bossTick({ seed, rate, low, high, long }) {
  const white = whiteNoise(seed, rate);
  const band = bandOf(low, high, rate);
  return render(long * 6, (t) => band(white()) * Math.exp(-t / long), rate);
}

// Something large, breathing: five partials of a low note that waver, with a flutter in them.
function bossGrowl({ seed, rate, pitch, flutter, seconds, edge }) {
  const PARTIALS = [[1, 1], [2.03, 0.7], [3.1, 0.45], [4.7, 0.25], [6.2, 0.15]];
  const white = whiteNoise(seed, rate);
  const drift = PARTIALS.map(() => filter("low", 28, rate));
  return render(seconds, (t) => {
    const bend = 1 + 0.004 * Math.sin(2 * Math.PI * 1.3 * t);
    let sum = 0;
    PARTIALS.forEach(([ratio, share], k) => {
      sum += share * drift[k](white()) * 12 * Math.sin(2 * Math.PI * pitch * ratio * t * bend);
    });
    return sum * (0.55 + 0.45 * Math.abs(Math.sin(Math.PI * flutter * t)) ** 0.6) * 0.2 * ends(t, seconds, edge);
  }, rate);
}

// A rush that grows and is cut off: a band of noise that climbs from 120 Hz to 2400 as it
// swells. The band is moved a step at a time; the filter of each step has run through the
// step before it, so that it does not start from nothing.
function bossSwell({ seed, rate, seconds }) {
  const STEP = 0.05;
  const white = whiteNoise(seed, rate);
  const below = filter("low", 3000, rate);
  const bandAt = (step) => {
    const centre = 120 * 20 ** ((step * STEP) / seconds);
    return bandOf(centre * 0.6, centre * 1.5, rate);
  };
  let step = 0;
  let band = bandAt(0);
  let next = bandAt(1);
  return render(seconds, (t) => {
    if (Math.floor(t / STEP) !== step) {
      step = Math.floor(t / STEP);
      band = next;
      next = bandAt(step + 1);
    }
    const noise = below(white());
    next(noise);
    return band(noise) * (t / seconds) ** 3 * Math.min(1, (seconds - t) / 0.01);
  }, rate);
}

// Something going by, close: a breath of noise that comes and goes.
function bossWhoosh({ seed, rate, seconds }) {
  const white = whiteNoise(seed, rate);
  const band = bandOf(250, 2200, rate);
  return render(seconds, (t) => band(white()) * Math.sin((Math.PI * t) / seconds) ** 2, rate);
}

// A shot heard in a film: a crack, and a low push under it that falls an octave.
function bossGun({ seed, rate }) {
  const white = whiteNoise(seed, rate);
  const band = bandOf(300, 6500, rate);
  let phase = 0;
  return render(0.5, (t) => {
    phase += (2 * Math.PI * 95 * (0.5 + 0.5 * Math.exp(-t * 18))) / rate;
    return (band(white()) * Math.exp(-t * 55) + 0.8 * Math.sin(phase) * Math.exp(-t * 16)) * Math.min(1, (0.5 - t) / 0.02);
  }, rate);
}

writeWav("frame_death.wav", frameDeath());
writeWav("frame_derez.wav", frameDerez(), 0.7);
writeWav("lance_charge.wav", lanceCharge(), 0.6);
writeWav("lance_shot.wav", lanceShot());
writeWav("mortar_shot.wav", mortarShot());
writeWav("mortar_land.wav", mortarLand(), 0.8);
writeWav("grenade_throw.wav", grenadeThrow(), 0.5);
writeWav("frame_cast.wav", frameCast(0.95, 22050), 0.8, 22050);
writeWav("frame_cast_short.wav", frameCast(0.55, 22050), 0.8, 22050);
writeWav("ui_move.wav", uiMove(), 0.8);
writeWav("ui_confirm.wav", uiConfirm(), 0.8);
writeWav("ui_back.wav", uiBack(), 0.8);
writeWav("ui_purchase.wav", uiPurchase(), 0.85);
writeWav("ui_refuse.wav", uiRefuse(), 0.8);
writeWav("frame_strain_1.wav", frameStrain({ seed: 479, long: 0.34, high: 124, fall: 46, grit: 760, teeth: [34, 9] }), 0.8);
writeWav("frame_strain_2.wav", frameStrain({ seed: 487, long: 0.28, high: 140, fall: 58, grit: 940, teeth: [40, 12] }), 0.8);
writeWav("frame_strain_3.wav", frameStrain({ seed: 491, long: 0.4, high: 108, fall: 36, grit: 620, teeth: [28, 7] }), 0.8);
writeWav("frag_burst.wav", fragBurst());
writeWav("shock_burst.wav", shockBurst(), 0.8);
writeWav("katana_break.wav", katanaBreak(), 0.8);
writeWav("hunter_alert.wav", hunterAlert(), 0.8);
writeWav("relay_break.wav", relayBreak(), 0.8);
writeWav("ring_throw.wav", ringThrow(), 0.6);
writeWav("ring_close.wav", ringClose());
writeWav("ring_end.wav", ringEnd(), 0.6);
writeWav("ring_fail.wav", ringFail(), 0.7);
writeWav("ring_discharge.wav", ringDischarge());
writeWav("ring_press.wav", ringPress(), 0.5);
writeWav("cook_off.wav", cookOff(), 0.8);
writeWav("ram_plant.wav", ramPlant(), 0.6);
writeWav("ram_run.wav", ramRun(), 0.7);
writeWav("ram_crash.wav", ramCrash());
writeWav("sighter_aim.wav", sighterAim(), 0.5);
writeWav("sighter_shot.wav", sighterShot());
writeWav("shade_stir.wav", shadeStir(), 0.6);
writeWav("braced_hit.wav", bracedHit(), 0.85);
writeWav("call_scout.wav", call({ seed: 601, notes: [[0, 0.07, 620], [0.1, 0.09, 540]], fall: 0.08, drive: 2.2, grit: 1900, rasp: 0.5 }), 0.7);
writeWav("call_brute.wav", call({ seed: 607, notes: [[0, 0.14, 118], [0.19, 0.2, 104]], fall: 0.12, drive: 3.6, grit: 700, rasp: 0.9 }), 0.7);
writeWav("call_spitter.wav", call({ seed: 613, notes: [[0, 0.06, 290], [0.07, 0.06, 250], [0.14, 0.1, 215]], fall: 0.15, drive: 2.6, grit: 500, rasp: 1.3 }), 0.7);
writeWav("call_skulker.wav", call({ seed: 617, notes: [[0, 0.035, 980], [0.055, 0.035, 980], [0.11, 0.035, 900], [0.165, 0.05, 820]], fall: 0.04, drive: 1.8, grit: 2800, rasp: 0.7 }), 0.7);
writeWav("call_relay.wav", call({ seed: 619, notes: [[0, 0.22, 440], [0, 0.22, 660]], fall: 0.02, drive: 1.2, grit: 1500, rasp: 0.2 }), 0.7);
writeWav("call_bulwark.wav", call({ seed: 631, notes: [[0, 0.3, 92]], fall: 0.06, drive: 4.2, grit: 600, rasp: 0.8 }), 0.7);
writeWav("call_seeder.wav", call({ seed: 641, notes: [[0, 0.06, 330], [0.12, 0.06, 330]], fall: 0.2, drive: 2, grit: 900, rasp: 0.6 }), 0.7);
writeWav("call_ram.wav", call({ seed: 643, notes: [[0, 0.2, 150]], fall: 0.25, drive: 3.4, grit: 380, rasp: 1.8 }), 0.7);
writeWav("call_sighter.wav", call({ seed: 647, notes: [[0, 0.09, 1480]], fall: 0, drive: 1, grit: 3200, rasp: 0.25 }), 0.7);
writeWav("call_arrestor.wav", call({ seed: 653, notes: [[0, 0.11, 370], [0.15, 0.16, 277]], fall: 0.03, drive: 1.6, grit: 1200, rasp: 0.4 }), 0.7);
writeWav("windup_brute.wav", windUp({ seed: 311, seconds: 0.62, low: 62, high: 96, grit: 900, teeth: [9, 26], blow: 95, ring: 0.07 }), 0.7);
writeWav("windup_bulwark.wav", windUp({ seed: 313, seconds: 0.68, low: 48, high: 74, grit: 1400, teeth: [6, 18], blow: 70, ring: 0.09 }), 0.7);
writeWav("windup_skulker.wav", windUp({ seed: 317, seconds: 0.42, low: 130, high: 210, grit: 2600, teeth: [18, 44], blow: 180, ring: 0.035 }), 0.7);
writeWav("windup_shade.wav", windUp({ seed: 331, seconds: 0.45, low: 88, high: 120, grit: 650, teeth: null, blow: 110, ring: 0.05 }), 0.7);

// The bosses' samples: each is made and written at a rate of its own.
function writeAt(rate, name, make, options, peak) {
  writeWav(name, make({ ...options, rate }), peak, rate);
}

writeAt(8000, "boss_bed.wav", bossBed, { seed: 337, seconds: 4, edge: 0.8 }, 0.8);
writeAt(8000, "boss_drone.wav", bossDrone, { seed: 347, seconds: 4, edge: 0.4 }, 0.8);
writeAt(11025, "boss_boom_long.wav", bossBoom, { seed: 349, pitch: 50, long: 1.7 }, 0.89);
writeAt(11025, "boss_boom_short.wav", bossBoom, { seed: 353, pitch: 64, long: 0.9 }, 0.89);
writeAt(11025, "boss_knock.wav", bossKnock, { seed: 359 }, 0.89);
writeAt(22050, "boss_clank_low.wav", bossClank, { seed: 367, pitch: 150, long: 1 }, 0.89);
writeAt(22050, "boss_clank_high.wav", bossClank, { seed: 373, pitch: 420, long: 0.5 }, 0.89);
writeAt(11025, "boss_scrape_low.wav", bossScrape, { seed: 379, pitch: 40, band: 30, rough: 6, seconds: 1, edge: 0.4 }, 0.8);
writeAt(11025, "boss_scrape_high.wav", bossScrape, { seed: 383, pitch: 200, band: 45, rough: 14, seconds: 0.5, edge: 0.2 }, 0.8);
writeAt(22050, "boss_hiss.wav", bossHiss, { seed: 389, low: 2000, high: 8000, seconds: 0.6, edge: 0.2 }, 0.8);
writeAt(RATE, "boss_tick.wav", bossTick, { seed: 397, low: 2500, high: 8000, long: 0.008 }, 0.89);
writeAt(22050, "boss_chip.wav", bossTick, { seed: 401, low: 400, high: 2800, long: 0.012 }, 0.89);
writeAt(11025, "boss_step.wav", bossTick, { seed: 409, low: 70, high: 300, long: 0.03 }, 0.89);
writeAt(11025, "boss_shrug.wav", bossTick, { seed: 419, low: 150, high: 700, long: 0.02 }, 0.89);
writeAt(11025, "boss_growl.wav", bossGrowl, { seed: 421, pitch: 50, flutter: 5.5, seconds: 2, edge: 0.5 }, 0.8);
writeAt(11025, "boss_swell.wav", bossSwell, { seed: 431, seconds: 0.9 }, 0.8);
writeAt(11025, "boss_whoosh.wav", bossWhoosh, { seed: 433, seconds: 0.4 }, 0.8);
writeAt(22050, "boss_gun.wav", bossGun, { seed: 439 }, 0.89);
writeAt(11025, "boss_room.wav", bossRoom, { seed: 443, seconds: 1.3 }, 0.8);
