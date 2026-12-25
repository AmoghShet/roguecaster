(function () {
  "use strict";
  const RC = globalThis.RC;
  const { SOUNDS } = RC.data.v3;
  const { createRng } = RC.core;

  // The bosses' sounds: what their films are heard as, and their fights (js/audio/boss-audio.js).
  //
  // A film's sound was first made whole, outside the game (pitches/bosses/tools: sound.py, and
  // cine-cut2.py with layer.py over it). Here it is the same recipes played as cues: short
  // samples, each a voice of those recipes (tools/synth-sfx.js), set off on the film's clock.
  // `volume` of each sample is the most it is ever played at. Nothing here has been heard.
  Object.assign(SOUNDS, {
    bossBed: { src: "assets/audio/v3/boss_bed.wav", volume: 0.5, poolSize: 4, pitch: 0.03 },
    bossDrone: { src: "assets/audio/v3/boss_drone.wav", volume: 0.5, poolSize: 4, pitch: 0 },
    bossBoomLong: { src: "assets/audio/v3/boss_boom_long.wav", volume: 0.65, poolSize: 8, pitch: 0 },
    bossBoomShort: { src: "assets/audio/v3/boss_boom_short.wav", volume: 0.65, poolSize: 6, pitch: 0 },
    bossKnock: { src: "assets/audio/v3/boss_knock.wav", volume: 0.65, poolSize: 5, pitch: 0 },
    bossClankLow: { src: "assets/audio/v3/boss_clank_low.wav", volume: 0.6, poolSize: 6, pitch: 0 },
    bossClankHigh: { src: "assets/audio/v3/boss_clank_high.wav", volume: 0.6, poolSize: 5, pitch: 0 },
    bossScrapeLow: { src: "assets/audio/v3/boss_scrape_low.wav", volume: 0.5, poolSize: 10, pitch: 0.03 },
    bossScrapeHigh: { src: "assets/audio/v3/boss_scrape_high.wav", volume: 0.5, poolSize: 10, pitch: 0.03 },
    bossHiss: { src: "assets/audio/v3/boss_hiss.wav", volume: 0.5, poolSize: 8, pitch: 0.04 },
    // A film sets off over a hundred ticks a second at its busiest, each a moment early.
    bossTick: { src: "assets/audio/v3/boss_tick.wav", volume: 0.5, poolSize: 48, pitch: 0.06 },
    bossChip: { src: "assets/audio/v3/boss_chip.wav", volume: 0.5, poolSize: 20, pitch: 0.06 },
    bossStep: { src: "assets/audio/v3/boss_step.wav", volume: 0.5, poolSize: 8, pitch: 0.04 },
    bossGrowl: { src: "assets/audio/v3/boss_growl.wav", volume: 0.5, poolSize: 4, pitch: 0.02 },
    bossSwell: { src: "assets/audio/v3/boss_swell.wav", volume: 0.5, poolSize: 2, pitch: 0 },
    bossWhoosh: { src: "assets/audio/v3/boss_whoosh.wav", volume: 0.5, poolSize: 8, pitch: 0.04 },
    bossGun: { src: "assets/audio/v3/boss_gun.wav", volume: 0.6, poolSize: 4, pitch: 0.02 },
    bossRoom: { src: "assets/audio/v3/boss_room.wav", volume: 0.5, poolSize: 2, pitch: 0 },
    // A shot a boss took nothing from.
    bossShrug: { src: "assets/audio/v3/boss_shrug.wav", volume: 0.4, poolSize: 2, pitch: 0.05, cooldownMs: 90 },
  });

  // What tools/synth-sfx.js multiplied each voice by to fill its file: it prints them. A cue's
  // level over this is the recipe's level. Two are by loudness and not by peak: the bed's is
  // its file's loudness over the 0.215 that sound.py's bed had, and the step's its file's over
  // the 0.032 that a blow in its band comes to, one with another.
  const FILLED = {
    bossBed: 1, bossDrone: 1.687, bossBoomLong: 0.764, bossBoomShort: 0.749, bossKnock: 1.024, bossClankLow: 1.368, bossClankHigh: 1.365,
    bossScrapeLow: 2.287, bossScrapeHigh: 2.29, bossHiss: 0.544, bossTick: 0.68, bossChip: 0.879, bossStep: 5.2, bossGrowl: 2.612,
    bossSwell: 1.076, bossWhoosh: 0.973, bossGun: 0.56, bossRoom: 0.312,
  };
  // The samples that are lengths to be laid end over end: how long each is, and the fade at
  // each end of it, in seconds (the numbers tools/synth-sfx.js made them with).
  const LENGTHS = {
    bossBed: { seconds: 4, edge: 0.8 },
    bossDrone: { seconds: 4, edge: 0.4 },
    bossScrapeLow: { seconds: 1, edge: 0.4, pitch: 40 },
    bossScrapeHigh: { seconds: 0.5, edge: 0.2, pitch: 200 },
    bossHiss: { seconds: 0.6, edge: 0.2, low: 2000, high: 8000 },
    bossGrowl: { seconds: 2, edge: 0.5, pitch: 50 },
  };
  // The three small blows a recipe's tick is played with: the band each is noise in, in Hz,
  // and how fast it dies away, in seconds.
  const TICKS = [
    { sound: "bossTick", low: 2500, high: 8000, long: 0.008 },
    { sound: "bossChip", low: 400, high: 2800, long: 0.012 },
    { sound: "bossStep", low: 70, high: 300, long: 0.03 },
  ];
  const BOOMS = {
    long: { sound: "bossBoomLong", pitch: 50 },
    short: { sound: "bossBoomShort", pitch: 64 },
  };
  const CLANKS = [
    { sound: "bossClankLow", pitch: 150 },
    { sound: "bossClankHigh", pitch: 420 },
  ];
  // Seconds: how long the swell and the whoosh are, and how far in from a bed's ends its
  // first and last lengths are laid.
  const SWELL = 0.9;
  const WHOOSH = 0.4;
  const BED_IN = 0.55;
  const DRONE_IN = 0.35;
  // A cue quieter than this share of its sample's most is left out.
  const FAINTEST = 0.004;

  // How loud a film is in the game, against the file it was first cut to: its loudest blows
  // then come out no louder than the loudest of the game's own sounds.
  const HEARD = 0.7;
  // What a recipe's level of 1 came to in those files. cine-cut2.py's bed and knocks went in
  // as they were. sound.py put every voice in the middle of two channels (0.707) with a room
  // on it (0.89 of it left, by loudness), and brought each film up to full by what that took:
  // 1.184, 2.043, 1.131. A layer went over a cut at a peak set for it, which made its numbers
  // worth 0.4887 and 0.2331, and 1.15 more for the share of each voice sent to a room it
  // never had.
  const CUT = HEARD;
  const RISER = HEARD * 0.745;
  const MILL = HEARD * 1.286;
  const DIE = HEARD * 0.712;
  const SWARF_LAYER = HEARD * 0.562;
  const ASSAY_LAYER = HEARD * 0.268;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const round = (value, places = 3) => Math.round(value * 10 ** places) / 10 ** places;
  const count = (n, at) => Array.from({ length: n }, (unused, i) => at(i));
  // Up over `up` seconds and down over `down`, as a share of a span of `seconds`.
  const ramp = (seconds, up, down) => (k) => clamp(Math.min((k * seconds) / up, ((1 - k) * seconds) / down), 0, 1) ** 2;

  // A film's sound as cues: [{ at, sound, rate, volume }] in order, `at` in the film's own
  // seconds, `rate` a playbackRate and `volume` a volumeScale.
  //   from     where the film's cut begins; fade: seconds its sound comes up over
  //   parts    [gain, write]: `write` is handed the voices below, which take a recipe's own
  //            numbers, and the film's own random numbers; `gain` is what its levels are worth
  function score({ from, fade, seed }, parts) {
    const rng = createRng(seed);
    const cues = [];
    let gain = 0;

    // middle: when the sound is at its fullest, for one that is slow to come up.
    function add(sound, at, level, rate, middle = at) {
      const volume = Math.min(1, (gain * level) / (FILLED[sound] * SOUNDS[sound].volume)) * clamp((middle - from) / fade, 0, 1);
      if (volume >= FAINTEST) {
        cues.push({ at: round(Math.max(from, at)), sound, rate: round(rate), volume: round(volume, 4) });
      }
    }

    // Lengths of a sample laid end over end from `start` to `end`. rateAt and levelAt: how fast
    // and how loud, at each share of the way. They are laid back from the end, each over the
    // next by its fade and no more; the first is put at `start`, and turned down by half of
    // what lying over the second by more than that adds. past: the last one fades after
    // `end`, not before it.
    function lay(sound, start, end, rateAt, levelAt, past = false) {
      const { seconds, edge } = LENGTHS[sound];
      const share = (t) => clamp((t - start) / (end - start), 0, 1);
      const pieces = [];
      let rate = rateAt(1);
      let at = end + (past ? edge / rate : 0) - seconds / rate;
      if (at <= start) {
        rate = rateAt(0.5);
        pieces.push({ at: (start + end + (past ? edge / rate : 0) - seconds / rate) / 2, rate, crowd: 1 });
      } else {
        while (at > start) {
          pieces.unshift({ at, rate, crowd: 1 });
          rate = rateAt(share(at - (seconds / 2 - edge) / rate));
          at -= (seconds - edge) / rate;
        }
        pieces.unshift({ at: start, rate, crowd: Math.sqrt(0.5 + (0.5 * (pieces[0].at - start) * rate) / (seconds - edge)) });
      }
      for (const piece of pieces) {
        const middle = piece.at + seconds / piece.rate / 2;
        add(sound, piece.at, levelAt(share(middle)) * piece.crowd, piece.rate, middle);
      }
    }

    const voices = {
      // sound.py's bed, with its air. It came up and went down over a second and a half, slower
      // than a length's own fade, so it is laid in from each end.
      bed(start, end, level) {
        const first = start + BED_IN;
        const last = end - BED_IN;
        lay("bossBed", first, last, () => 1, (k) => level * (0.7 + 0.3 * Math.sin(2 * Math.PI * 0.13 * (first + k * (last - first) - start) + 1)));
      },
      // cine-cut2.py's bed: it comes up with the film, grows all the way to the cut, and stops
      // there.
      drone(start, end) {
        const first = start + DRONE_IN;
        lay("bossDrone", first, end, () => 1, (k) => 0.18 + 0.82 * ((first + k * (end - first) - start) / (end - start)) ** 2, true);
      },
      // long: seconds it rings. One of 1.3 or more is the long boom, any other the short one.
      boom(at, level, pitch, long) {
        const boom = long >= 1.3 ? BOOMS.long : BOOMS.short;
        add(boom.sound, at, level, pitch / boom.pitch);
      },
      knock(at, strength) {
        add("bossKnock", at, strength, 1);
      },
      clank(at, level, pitch) {
        const clank = Math.abs(Math.log(pitch / CLANKS[0].pitch)) < Math.abs(Math.log(pitch / CLANKS[1].pitch)) ? CLANKS[0] : CLANKS[1];
        add(clank.sound, at, level, pitch / clank.pitch);
      },
      // A scrape that goes under 95 Hz is made of the low length, any other of the high one.
      scrape(start, end, level, pitchFrom, pitchTo, shape = ramp(end - start, 0.3, 0.3)) {
        const sound = Math.min(pitchFrom, pitchTo) < 95 ? "bossScrapeLow" : "bossScrapeHigh";
        lay(sound, start, end, (k) => (pitchFrom + (pitchTo - pitchFrom) * k) / LENGTHS[sound].pitch, (k) => level * shape(k));
      },
      // A hiss shorter than a length of it slowed to its band is played no slower than fits.
      hiss(start, end, level, low, high, shape = ramp(end - start, 0.2, 0.8)) {
        const own = LENGTHS.bossHiss;
        const rate = clamp(Math.max(Math.sqrt((low * high) / (own.low * own.high)), own.seconds / (end - start)), 0.5, 1.6);
        const wide = Math.sqrt((high - low) / (own.high - own.low));
        lay("bossHiss", start, end, () => rate, (k) => level * wide * shape(k));
      },
      // Each tick is the nearest of the three small blows, and as loud as a band that wide
      // and a blow that long would be.
      ticks(times, level, low = 1800, high = 6000, long = 0.012) {
        const centre = Math.sqrt(low * high);
        const far = (tick) => Math.abs(Math.log(centre / Math.sqrt(tick.low * tick.high)));
        const tick = TICKS.reduce((best, each) => (far(each) < far(best) ? each : best));
        const rate = clamp(centre / Math.sqrt(tick.low * tick.high), 0.5, 2.5);
        const weight = Math.sqrt(((high - low) * long * rate) / ((tick.high - tick.low) * tick.long));
        for (const at of times) {
          add(tick.sound, at, level * weight * (0.6 + 0.4 * rng.next()), rate);
        }
      },
      growl(start, end, level, pitch) {
        lay("bossGrowl", start, end, () => pitch / LENGTHS.bossGrowl.pitch, () => level);
      },
      // All but the end of a swell is quiet: one much longer than the sample is its end alone.
      swell(start, end, level) {
        const rate = Math.max(0.8, SWELL / (end - start));
        add("bossSwell", end - SWELL / rate, level, rate, end);
      },
      // at: the middle of it.
      whoosh(at, long, level) {
        add("bossWhoosh", at - long / 2, level, WHOOSH / long, at);
      },
      gun(at, level) {
        add("bossGun", at, level, 1);
      },
      // What the room is left ringing with once a film's sound has stopped.
      room(at, level, rate = 1) {
        add("bossRoom", at, level, rate);
      },
    };
    for (const [worth, write] of parts) {
      gain = worth;
      write(voices, rng);
    }
    return cues.sort((a, b) => a.at - b.at);
  }

  const films = {
    // sound.py `riser`.
    riser: score({ from: 0, fade: 0.6, seed: 11 }, [[RISER, (m, rng) => {
      const [OPEN, P1, P2, P3, FREE, BARE, SNAP, END] = [3.7, 4.25, 4.6, 4.9, 5.9, 6.5, 8.95, 9.04];
      m.bed(0, END, 0.34);
      // It comes along under the floor; each plate it lifts drops back.
      m.scrape(0.2, 2.8, 0.3, 40, 72, (k) => 0.1 + 0.9 * k ** 1.5);
      m.ticks(count(11, (i) => 0.5 + 0.21 * i), 0.14, 150, 900, 0.02);
      // The floor cracks, and the bit begins to turn underneath.
      m.ticks(count(16, (i) => 2.9 + 0.8 * (1 - (1 - i / 15) ** 2)), 0.16, 500, 3200, 0.006);
      m.scrape(3.1, OPEN, 0.22, 70, 110, (k) => k * k);
      // The floor blows out.
      m.boom(OPEN, 1, 54, 1.9);
      m.ticks(count(22, () => OPEN + 0.05 + rng.range(0, 1.1)), 0.18, 300, 2400, 0.02);
      m.hiss(OPEN, OPEN + 1.4, 0.16, 1200, 6000);
      m.scrape(OPEN, P3, 0.3, 100, 78, (k) => Math.min(1, k * 30));
      // It comes up a length at a time, the last into the roof.
      for (const [at, level, pitch, ring] of [[P1, 0.55, 66, 300], [P2, 0.65, 72, 340], [P3, 1, 50, 220]]) {
        m.boom(at, level, pitch, 0.9);
        m.clank(at, 0.3, ring);
      }
      m.hiss(P3, P3 + 1.8, 0.18, 1000, 6000);
      m.ticks(count(16, () => P3 + 0.05 + rng.range(0, 1)), 0.14, 300, 2400, 0.02);
      m.scrape(P3, FREE + 0.3, 0.32, 190, 120, (k) => Math.min(1, k * 30) * (1 - k) ** 0.7);
      // It pulls its head out, and its teeth let go: one, two, three.
      m.scrape(FREE, FREE + 0.8, 0.18, 60, 92);
      [0, 1, 2].forEach((i) => m.clank(BARE + 0.2 * i, 0.2, 520 + 60 * i));
      m.scrape(BARE, BARE + 1, 0.1, 280, 430, (k) => Math.sin(Math.PI * k));
      m.growl(BARE + 0.5, SNAP, 0.6, 50);
      m.swell(SNAP - 0.6, SNAP, 0.3);
      m.clank(SNAP, 0.7, 240);
      m.boom(SNAP + 0.05, 1, 46, 1.6);
      m.room(END, 0.055, 0.7);
    }]]),

    // sound.py `mill`.
    mill: score({ from: 0, fade: 0.6, seed: 13 }, [[MILL, (m, rng) => {
      const END = 19.78;
      m.bed(0, END, 0.4);
      // Something heavy, far off, and nearer: its walk, one step at a time.
      m.scrape(3, END, 0.16, 38, 44, (k) => k * k);
      m.ticks(count(16, (i) => 3 + 0.78 * i), 0.3, 60, 240, 0.035);
      // Each lamp strikes, and hums after.
      [4.6, 8.4, 12.2].forEach((at, i) => {
        m.clank(at, 0.16 + 0.1 * i, 260 - 25 * i);
        m.scrape(at, END, 0.03 + 0.014 * i, 100, 100);
      });
      // The rolls.
      m.scrape(16.4, END, 0.55, 46, 150, (k) => 0.06 + 0.94 * k ** 2.2);
      let spark = 16.9;
      m.ticks(count(26, () => (spark -= 0.09 * Math.log(1 - rng.next()))), 0.09, 3000, 9000);
      m.boom(18.6, 0.55, 62, 0.8);
      m.swell(18.4, END, 0.55);
      m.hiss(18.6, END, 0.14, 300, 2600, (k) => k ** 1.5);
      m.ticks(count(7, (i) => 18.7 + 0.15 * i), 0.3, 60, 260, 0.03);
      m.boom(END, 1, 50, 1.7);
      m.room(END, 0.07);
    }]]),

    // sound.py `die`.
    die: score({ from: 0, fade: 0.6, seed: 17 }, [[DIE, (m, rng) => {
      const RISE = [2.2, 3, 3.7, 4.3, 4.8, 5.2];
      const [UP, EYES, LINE, SLAM, POUR, END] = [0.28, 5.8, 6.4, 7.2, 7.25, 7.9];
      m.bed(0, END, 0.4);
      // The mould, hot.
      m.growl(0.3, END, 0.22, 48);
      m.hiss(0.6, SLAM, 0.05, 2500, 8000, (k) => k ** 1.5);
      // Each pair of blocks, nearer and louder: the mark, the load coming on, the roof, the
      // block seating, and what the roof lets go of. A block is heavy. Nearly all of a boom is
      // under 80 Hz, which a small speaker does not play, so the weight is carried above that
      // as well: the grit of the drag, a thud and a low clank at the roof, the rubble after.
      RISE.forEach((when, i) => {
        const near = 0.5 + 0.08 * i;
        const roof = when + UP;
        m.ticks([when - 0.45], 0.2 * near, 2000, 7000, 0.006);
        // It groans downward as the load comes on, and is loudest as the block meets the roof.
        m.scrape(when - 0.1, roof + 0.25, 1.6 * near, 150, 105, () => 1);
        m.scrape(when - 0.1, roof + 0.3, near, 70, 48, () => 1);
        m.boom(roof, 0.7 * near, 46 - i, 1.6);
        m.knock(roof, 0.8 * near);
        m.ticks([roof, roof + 0.035], 4 * near, 70, 300, 0.03);
        m.clank(roof, 0.95 * near, 96 - 4 * i);
        m.knock(roof + 0.17, 0.35 * near);
        m.ticks([roof + 0.17], 1.6 * near, 70, 300, 0.03);
        m.ticks(count(7, () => roof + 0.06 + rng.range(0, 0.5)), 0.4 * near, 300, 2400, 0.02);
        m.hiss(roof + 0.02, roof + 0.5, 0.12 * near, 700, 4000);
      });
      // The press lifts; its eyes; the thin line.
      m.scrape(5.6, 6.7, 0.1, 150, 240, (k) => Math.sin(Math.PI * k) ** 0.6);
      m.boom(EYES, 0.3, 42, 1.6);
      m.hiss(LINE, LINE + 0.5, 0.12, 4000, 10000, (k) => Math.sin(Math.PI * k) ** 0.5);
      // The press comes down, and the metal comes.
      m.clank(SLAM, 0.7, 150);
      m.clank(SLAM, 0.9, 84);
      m.knock(SLAM, 1);
      m.ticks([SLAM, SLAM + 0.04], 4.5, 70, 300, 0.03);
      m.boom(SLAM, 1, 50, 2);
      m.hiss(POUR, END, 0.5, 500, 6500, (k) => Math.min(1, k * 6) * (0.4 + 0.6 * k * k));
      m.scrape(POUR, END, 0.4, 70, 110, (k) => 0.2 + 0.8 * k * k);
      m.swell(POUR, END, 0.6);
      m.boom(END, 1, 48, 1.4);
      m.room(END, 0.085, 1.15);
    }]]),

    // cine-cut2.py: its bed, a knock as each lamp dies, and the knock on the cut.
    blackheat: score({ from: 0, fade: 1.2, seed: 19 }, [[CUT, (m) => {
      const END = 8.8;
      m.drone(0, END);
      for (const [at, strength] of [[1, 0.22], [1.6, 0.24], [2.15, 0.26], [2.6, 0.28], [3, 0.32]]) {
        m.knock(at, strength);
      }
      m.knock(END, 1);
    }]]),

    // cine-cut2.py, and layer.py `swarf` over it.
    swarf: score({ from: 0, fade: 1.2, seed: 23 }, [
      [CUT, (m) => {
        const END = 9.7;
        m.drone(0, END);
        m.knock(0.72, 0.18);
        m.knock(9.5, 0.45);
        m.knock(END, 1);
      }],
      [SWARF_LAYER, (m, rng) => {
        const [ANGER, DRAW, LUNGE] = [6.4, 8.6, 9.5];
        // The first one stands, and the rest; then all of them, dragged over the floor.
        m.ticks([0.72, 0.9], 0.25, 3500, 9000, 0.004);
        m.ticks(count(120, () => 1.9 + 1.1 * rng.next()), 0.07, 3000, 9500, 0.004);
        m.hiss(3, 5.4, 0.22, 2600, 9000, (k) => Math.sin(Math.PI * k) ** 0.8);
        m.scrape(3.2, 5.6, 0.2, 300, 520, (k) => k ** 1.2 * (1 - k) ** 0.4);
        // It angers.
        m.growl(ANGER, LUNGE, 0.5, 54);
        m.hiss(ANGER, LUNGE, 0.12, 3000, 9000, (k) => k ** 1.5);
        // Each arm it puts out at the lens: nearer, louder.
        for (let i = 0; i < 16; i += 1) {
          const k = i / 15;
          const at = 6.8 + 2.3 * k ** 0.7;
          m.whoosh(at + 0.16, 0.34, 0.3 + 0.5 * k);
          m.ticks(count(6, (n) => at + 0.02 + 0.048 * n), 0.1 + 0.12 * k, 3500, 9500, 0.004);
        }
        // It winds up, and comes.
        m.scrape(DRAW, LUNGE + 0.2, 0.5, 120, 620, (k) => 0.1 + 0.9 * k * k);
        m.swell(DRAW, LUNGE, 0.6);
        m.whoosh(LUNGE + 0.1, 0.3, 1);
      }],
    ]),

    // cine-cut2.py, and layer.py `assay` over it.
    assay: score({ from: 0, fade: 1.2, seed: 29 }, [
      [CUT, (m) => {
        const END = 14.68;
        m.drone(0, END);
        for (const [at, strength] of [[6.4, 0.2], [8.8, 0.45], [10.8, 0.4], [12.01, 0.5], [12.8, 0.36], [14.01, 0.42]]) {
          m.knock(at, strength);
        }
        m.knock(END, 1);
      }],
      [ASSAY_LAYER, (m) => {
        const [PACE, STOP, AIM, LAST, WHOLE, END] = [2, 1.6, 1.05, 1.4, 7.22, 14.68];
        const HALTS = [1.1, 4.32, 5.62];
        // The prints come up, one by one.
        m.ticks(count(24, (i) => 6 - (2 * i) / 23), 0.1, 3000, 9000, 0.004);
        // Three of them, one after another, walk the prints: each halts where a shot was made
        // and makes it again.
        [7.2, 9.2, 11.2].forEach((go, i) => {
          const comes = [];
          let clock = go;
          let far = 0;
          for (const halt of HALTS) {
            comes.push(clock + (halt - far) / PACE);
            clock = comes[comes.length - 1] + STOP;
            far = halt;
          }
          // How far along the prints it is at `t`, or null while it stands.
          const gone = (t) => {
            for (let n = 0; n < HALTS.length; n += 1) {
              if (t < comes[n]) {
                return HALTS[n] - (comes[n] - Math.max(t, n ? comes[n - 1] + STOP : go)) * PACE;
              }
              if (n === HALTS.length - 1 || t < comes[n] + STOP) {
                return null;
              }
            }
            return null;
          };
          // Its steps: nearer, louder.
          for (let at = go + 0.1; at < END; at += 0.55 / PACE) {
            const along = gone(at);
            if (along !== null) {
              m.ticks([at], 0.5 / Math.max(1, WHOLE - along), 110, 520, 0.02);
            }
          }
          for (const n of [0, 1]) {
            if (comes[n] + AIM < END) {
              m.gun(comes[n] + AIM, (n === 0 ? 0.6 : 0.85) - 0.12 * i);
            }
          }
          // The last one, at the lens.
          if (i === 0) {
            m.swell(comes[2] + 0.3, comes[2] + LAST, 0.5);
            m.gun(comes[2] + LAST, 1.3);
          }
        });
      }],
    ]),

    // cine-cut2.py: its bed, and the knock on the cut.
    salamander: score({ from: 0.6, fade: 1.2, seed: 31 }, [[CUT, (m) => {
      const END = 8.68;
      m.drone(0.6, END);
      m.knock(END, 1);
    }]]),
  };

  // A fight's sounds, by the event that sets each off: `at` is seconds after it. These are not
  // from a recipe: they are the film's own voices, at levels to be heard over a fight.
  const fight = {
    // Written for a crack one second long (js/audio/boss-audio.js fits it to the crack's own
    // length): the floor breaking, faster and faster, and the bit turning under it.
    riserCrack: [
      ...count(14, (i) => ({ at: round(0.96 * (1 - (1 - i / 14) ** 2)), sound: "bossChip", rate: round(0.9 + (0.5 * i) / 13), volume: round(0.5 + (0.4 * i) / 13) })),
      { at: 0.3, sound: "bossScrapeLow", rate: 1.9, volume: 0.45 },
      { at: 0.62, sound: "bossScrapeLow", rate: 2.6, volume: 0.8 },
    ],
    riserBreach: [
      { at: 0, sound: "bossBoomLong", rate: 1.08, volume: 0.85 },
      { at: 0, sound: "bossClankLow", rate: 1.47, volume: 0.6 },
    ],
    riserBend: [{ at: 0, sound: "bossGrowl", rate: 2.4, volume: 0.8 }],
    riserBite: [{ at: 0, sound: "bossClankLow", rate: 1.6, volume: 0.8 }],
    riserSink: [{ at: 0, sound: "bossScrapeLow", rate: 1.9, volume: 0.7 }],
    // The other bosses' fights, from the same samples. Each is named for the event it answers
    // (sim/bosses/<id>.js).
    blackheatCold: [{ at: 0, sound: "bossHiss", rate: 0.7, volume: 0.5 }],
    blackheatHeat: [{ at: 0, sound: "bossGrowl", rate: 1.4, volume: 0.7 }, { at: 0, sound: "bossSwell", rate: 1, volume: 0.6 }],
    blackheatLunge: [{ at: 0, sound: "bossWhoosh", rate: 0.8, volume: 0.9 }],
    blackheatRear: [{ at: 0, sound: "bossScrapeHigh", rate: 1.2, volume: 0.6 }],
    blackheatSwipe: [{ at: 0, sound: "bossWhoosh", rate: 1.3, volume: 0.8 }, { at: 0.04, sound: "bossClankHigh", rate: 0.9, volume: 0.6 }],
    assayRise: [{ at: 0, sound: "bossSwell", rate: 1.3, volume: 0.6 }],
    assayShot: [{ at: 0, sound: "bossGun", rate: 1, volume: 0.85 }],
    assayFell: [{ at: 0, sound: "bossClankHigh", rate: 1.2, volume: 0.7 }],
    dieMark: [{ at: 0, sound: "bossTick", rate: 0.7, volume: 0.8 }, { at: 0.12, sound: "bossTick", rate: 0.8, volume: 0.8 }, { at: 0.24, sound: "bossTick", rate: 0.9, volume: 0.8 }],
    dieRise: [{ at: 0, sound: "bossBoomShort", rate: 1.2, volume: 0.8 }, { at: 0, sound: "bossScrapeLow", rate: 1.4, volume: 0.5 }],
    dieWarn: [{ at: 0, sound: "bossSwell", rate: 0.9, volume: 0.7 }],
    diePour: [{ at: 0, sound: "bossBoomShort", rate: 0.9, volume: 0.7 }, { at: 0, sound: "bossHiss", rate: 0.6, volume: 0.9 }],
    dieSink: [{ at: 0, sound: "bossScrapeLow", rate: 1.2, volume: 0.6 }],
    millLamp: [{ at: 0, sound: "bossClankHigh", rate: 1.4, volume: 0.9 }, { at: 0, sound: "bossBoomShort", rate: 1.3, volume: 0.8 }, { at: 0.03, sound: "bossHiss", rate: 1.2, volume: 0.5 }],
    swarfDraw: [{ at: 0, sound: "bossSwell", rate: 1.5, volume: 0.7 }, { at: 0, sound: "bossScrapeHigh", rate: 1.6, volume: 0.5 }],
    swarfLunge: [{ at: 0, sound: "bossWhoosh", rate: 1, volume: 0.9 }],
    salamanderRise: [{ at: 0, sound: "bossHiss", rate: 0.8, volume: 0.6 }],
    salamanderRear: [{ at: 0, sound: "bossGrowl", rate: 1.1, volume: 0.8 }],
    salamanderBite: [{ at: 0, sound: "bossBoomShort", rate: 1.1, volume: 0.85 }, { at: 0, sound: "bossHiss", rate: 0.7, volume: 0.6 }],
    salamanderDive: [{ at: 0, sound: "bossHiss", rate: 0.6, volume: 0.5 }],
    bossShrugged: [{ at: 0, sound: "bossShrug", rate: 1, volume: 1 }],
    // A capstone's gate opening, a boss's health gone (it is some seconds dying), and its end.
    bossAwaits: [{ at: 0, sound: "bossKnock", rate: 0.8, volume: 0.8 }, { at: 0.5, sound: "bossGrowl", rate: 0.6, volume: 0.45 }],
    bossDying: [
      { at: 0, sound: "bossBoomShort", rate: 0.8, volume: 1 },
      { at: 0, sound: "bossClankLow", rate: 0.8, volume: 0.8 },
      { at: 0.1, sound: "bossGrowl", rate: 0.7, volume: 0.9 },
      { at: 0.9, sound: "bossScrapeLow", rate: 0.9, volume: 0.6 },
      { at: 1.8, sound: "bossScrapeLow", rate: 0.7, volume: 0.6 },
    ],
    bossKilled: [{ at: 0, sound: "bossBoomLong", rate: 0.85, volume: 1 }],
  };

  RC.data.bossCues = { films, fight };
})();
