(function () {
  "use strict";
  const RC = globalThis.RC;

  // V3's own data. The tables v1 had are compared key for key with the old game by the tests, so
  // nothing V3 adds goes into them: it goes here.

  const V3_SAVE_KEY = "roguecaster-v3";
  const V3_SAVE_VERSION = 1;

  // What marks can unlock in the Foundry: id -> { label, description, cost }. Each V3 feature adds
  // its entries with the milestone that builds it.
  const LICENCES = {};

  // Districts. The Foundry is v1's arena, generated exactly as it always was. Every other
  // district is a rectangle built beside what is already there and joined to it by doors when a
  // run reaches its wave. A cell's zone is its district's place in this list.
  //
  // `look` is how a district is painted and lit. palette: the colours its wall, floor and ceiling
  // art is painted from. lamp / furnace: its fixed lights. ember: sparks at its wall vents.
  // ambient / fog: the air, which follows the district the eye is in. plot: its floor on the map.
  // The Foundry's look is v2's own numbers, unchanged.
  // look.style: what the district's walls and floors are made of (js/render/textures.js).
  // look.air: what hangs in its air near the frame, or null: motes of `color`, `rate` a second,
  //           falling at `fall` and drifting sideways up to `drift`.
  const DISTRICTS = [
    {
      id: "foundry",
      label: "Foundry",
      look: {
        palette: {
          paint: [0.6, 0.29, 0.17], paintDark: [0.44, 0.2, 0.13], steel: [0.24, 0.21, 0.22], steelDark: [0.11, 0.1, 0.12],
          seam: [0.05, 0.04, 0.05], hot: [1.0, 0.5, 0.14], glyph: [1.0, 0.5, 0.16], cold: [0.62, 0.9, 1.0],
          floor: [0.2, 0.19, 0.21], floorDark: [0.17, 0.165, 0.185], ceiling: [0.12, 0.11, 0.13],
        },
        lamp: [0.3, 0.54, 0.76],
        furnace: [3.6, 1.2, 0.3],
        ember: [1.0, 0.42, 0.1],
        ambient: [0.09, 0.07, 0.12],
        fog: [0.034, 0.02, 0.03],
        plot: "#3a333e",
        style: "plates",
        air: null,
      },
    },
    {
      id: "quenchHall",
      label: "Quench Hall",
      wave: 5,
      // What its cache adds to the intercept it pays (CACHE_RULES): the card comes overclocked.
      cache: { overclock: true },
      // It opens a slice more each wave for this many waves.
      stages: 5,
      side: "east",
      width: 23,
      height: 21,
      doors: 3,
      look: {
        palette: {
          paint: [0.56, 0.6, 0.62], paintDark: [0.38, 0.42, 0.45], steel: [0.3, 0.33, 0.36], steelDark: [0.13, 0.15, 0.17],
          seam: [0.05, 0.06, 0.07], hot: [0.2, 0.95, 0.84], glyph: [0.3, 1.0, 0.9], cold: [0.8, 1.0, 0.96],
          floor: [0.24, 0.26, 0.28], floorDark: [0.2, 0.22, 0.24], ceiling: [0.14, 0.15, 0.17],
        },
        lamp: [0.4, 0.86, 0.8],
        furnace: [0.5, 2.7, 2.3],
        ember: [0.3, 1.0, 0.9],
        ambient: [0.075, 0.105, 0.12],
        fog: [0.018, 0.034, 0.04],
        plot: "#2f474c",
        style: "pipes",
        air: { color: [0.62, 0.95, 0.92], rate: 26, fall: 0.16, drift: 0.06, size: [0.004, 0.009], life: [2.2, 4.2], glow: [0.5, 1.4] },
      },
    },
    {
      id: "slagDeep",
      label: "Slag Deep",
      wave: 10,
      // What its cache adds: an armament is this likely to be offered at that refit.
      cache: { armamentChance: 0.5 },
      // It opens a slice more each wave for this many waves.
      stages: 5,
      side: "south",
      width: 27,
      height: 19,
      doors: 3,
      look: {
        palette: {
          paint: [0.11, 0.11, 0.13], paintDark: [0.065, 0.065, 0.08], steel: [0.18, 0.18, 0.2], steelDark: [0.075, 0.075, 0.09],
          seam: [0.02, 0.02, 0.026], hot: [1.0, 0.8, 0.12], glyph: [1.0, 0.84, 0.2], cold: [1.0, 0.93, 0.6],
          floor: [0.12, 0.12, 0.135], floorDark: [0.09, 0.09, 0.105], ceiling: [0.06, 0.06, 0.07],
        },
        lamp: [0.62, 0.52, 0.2],
        furnace: [3.0, 2.3, 0.3],
        ember: [1.0, 0.85, 0.2],
        ambient: [0.07, 0.064, 0.03],
        fog: [0.03, 0.026, 0.008],
        plot: "#34321f",
        style: "glass",
        air: null,
      },
    },
    {
      id: "synodVault",
      label: "Synod Vault",
      wave: 15,
      // What its cache adds: tempering is open at that refit.
      cache: { temper: true },
      // It opens a slice more each wave for this many waves.
      stages: 5,
      side: "west",
      width: 25,
      height: 25,
      doors: 3,
      look: {
        palette: {
          paint: [0.78, 0.74, 0.64], paintDark: [0.6, 0.56, 0.47], steel: [0.5, 0.47, 0.4], steelDark: [0.26, 0.24, 0.2],
          seam: [0.12, 0.1, 0.08], hot: [1.0, 0.72, 0.2], glyph: [1.0, 0.78, 0.3], cold: [1.0, 0.9, 0.66],
          floor: [0.42, 0.4, 0.35], floorDark: [0.36, 0.34, 0.3], ceiling: [0.3, 0.28, 0.24],
        },
        lamp: [0.9, 0.7, 0.36],
        furnace: [3.2, 2.0, 0.5],
        ember: [1.0, 0.8, 0.3],
        ambient: [0.13, 0.11, 0.07],
        fog: [0.05, 0.04, 0.02],
        plot: "#5a5343",
        style: "masonry",
        air: { color: [1.0, 0.82, 0.4], rate: 16, fall: 0.03, drift: 0.1, size: [0.004, 0.008], life: [3, 6], glow: [0.6, 1.6] },
      },
    },
  ];
  // Slag floor (Slag Deep): it can be walked. It slows whatever wades it, frame and hostile, and
  // burns the frame: `grace` seconds after stepping in, then every `interval`.
  const SLAG_FLOOR = {
    damage: 4,
    interval: 0.5,
    grace: 0.3,
    slow: 0.7,
    hostileSlow: 0.6,
    // Its glow as a baked light, how far that reaches, how far apart the lights sit, and its
    // colour on the map.
    light: [1.15, 0.8, 0.09],
    lightRadius: 4.4,
    lightSpacing: 3.2,
    plot: "#a8861c",
  };
  // Where a wave arrives, once the map has grown past the Foundry: on floor within `reach` cells
  // of the frame, in whatever district that is. The Relay takes `castIn` seconds to cast a wave
  // in, and where each hostile will stand is marked on the floor while it does.
  const ARRIVAL_RULES = { reach: 22, castIn: 3 };
  // The plot (the map). Ground is charted once the frame has walked within `reach` steps of it,
  // and stays charted for the descent; a recast annex is uncharted again. The plot draws only
  // charted ground, and hostiles and hazards only where they stand on it. What invites the frame
  // somewhere shows through: field tools, a killbox, doors just opened, the line to a Hunter, and
  // a wave arriving: an outline where each hostile is being cast in, wherever that is, and for
  // `landed` seconds after it lands. With `stragglers` hostiles or fewer left, they show wherever
  // they are.
  const PLOT_RULES = { reach: 4, stragglers: 3, landed: 2 };
  // The view's edge: a white mark at the left, right or bottom for a hostile out of view on that
  // side that is within `near` steps of the frame by the way it would walk (a wave being cast in
  // counts), or is winding up a strike with nothing between it and the frame. The mark is where
  // the hostile will come into view, which is not always where it stands. In view is what the
  // picture shows: half its width and `margin` radians more (sim.seenCone, kept by main.js as the
  // lens and the stage change). `cone` is that for the lens the game was made with on a 16:9
  // stage; the overhead view and a sim with no picture use it. Past `behind` it is the bottom
  // edge. `faint`: how strong the mark is at `near` steps; at one step it is 1.
  const EDGE_RULES = { near: 5, cone: 0.61, margin: 0.086, behind: 2.2, faint: 0.4 };
  // Ground that has just opened is pointed out for `newGround` seconds: on the map, and by a
  // beacon at each door of a district that has just opened, until the frame comes within
  // `beaconReach` cells of it.
  // `firstShare`: how much of a district is open when it first appears. The rest opens evenly
  // over its remaining stages.
  // The Foundry's own growth, in a descent's first waves, has no doors to be found, only an edge
  // that has moved out: where the new floor meets the old is pointed out for `foundryGrown` seconds.
  const DISTRICT_RULES = { newGround: 14, foundryGrown: 3, beaconReach: 3, firstShare: 0.4 };
  // Growth: the ground never stops changing. From `firstWave` the Relay casts an annex every
  // `every` waves, and from `everyWaveFrom` every wave: a block `along` cells along the edge of
  // ground that is fully open and `depth` cells deep, sharing at least `share` cells of that edge
  // and joined by up to `doors` doors. From `mixedFromWave` its layout is another district's with
  // `mixedChance`, and it is joined to everything it touches. Once there are `cap` annexes the
  // Relay recasts one each wave instead: one of the `recastNearest` nearest the frame that is
  // more than `keepClear` cells from it. Sides must be odd.
  const GROWTH_RULES = {
    firstWave: 8, every: 3, everyWaveFrom: 20, cap: 24, along: [11, 13, 15], depth: [11, 13], share: 5, doors: 2,
    mixedFromWave: 20, mixedChance: 0.4, recastNearest: 3, keepClear: 3,
  };
  // A Relay's death: what it was feeding is dazed for `seconds`. For the first `stagger` of them
  // they stand still; after that they crawl at `slow`. A strike they were winding up is lost.
  const RELAY_BREAK = { seconds: 4, stagger: 1.2, slow: 0.3 };
  // What the Relay says as a wave is cast. The first game's lines (data/copy.js STATUS.firstWave
  // and waveLive) also say the wave's threat budget and the ground's new size in cells, which
  // are tuning figures spoken aloud. These say what stands on the floor, and that the ground
  // has grown. `elites` and `sighted` are that game's own clauses, unchanged.
  const WAVE_COPY = {
    cast(wave, count, widened, elites, sighted) {
      const live = `${count} ${count === 1 ? "hostile is" : "hostiles are"} live.`;
      return `${wave === 1 ? `Ground is hot. ${live}` : `Wave ${wave}: ${live}`}${widened ? " Cast-space widened." : ""}${elites}${sighted}`;
    },
  };
  // The call: the first hostile of a wave to have the frame in sight, from no more than `within`
  // cells, says so in its chassis's own voice (SOUNDS), once a wave, and does nothing else for
  // it: it does not slow. It is looked for every `every` seconds until it has been given. A
  // Shade stalks and a Mite is one of a swarm: neither has one. The Hunter has its own warning.
  const CALL_RULES = {
    within: 12,
    every: 0.1,
    sounds: {
      scout: "callScout", brute: "callBrute", spitter: "callSpitter", skulker: "callSkulker", relay: "callRelay",
      bulwark: "callBulwark", seeder: "callSeeder", ram: "callRam", sighter: "callSighter", arrestor: "callArrestor",
    },
  };
  const ARRIVAL_COPY = {
    relayBroken(count) {
      return `Relay down. ${count} ${count === 1 ? "hostile" : "hostiles"} dazed.`;
    },
  };
  const SLAG_COPY = {
    plate: "Slag",
    value(percent) {
      return `${percent}% slower, burning`;
    },
  };
  const DISTRICT_COPY = {
    opened(label) {
      return `${label} opened`;
    },
    widened(label) {
      return `${label} widens`;
    },
    annexed(label) {
      return `${label}: annex cast`;
    },
    recast(label) {
      return `${label}: annex recast`;
    },
    // What a district's cache adds to the card it pays: on the refit screen, and on the
    // district's Archive card. The Foundry holds no cache.
    cache: {
      quenchHall: "A cache opened in Quench Hall pays its card overclocked.",
      slagDeep: "A cache opened in Slag Deep makes the Relay likelier to surface an armament beside its card.",
      synodVault: "A cache opened in the Synod Vault opens tempering beside its card.",
    },
  };

  // The muster: from `firstWave` the Relay holds each wave back for `seconds` after the refit,
  // once the ground has grown, so the frame can walk to where it means to fight. The wave is then
  // cast in round it. The player may call it in sooner. It is there from a descent's first wave,
  // so that it is learnt before there is anywhere else to go.
  const MUSTER_RULES = { firstWave: 1, seconds: 8 };
  const MUSTER_COPY = {
    plate: "Wave lands in",
    // calls: how the wave is called in, by the controls in use (a controller's by its buttons' names).
    calls: {
      keys: "R to call it",
      touch: "tap to call it",
      pad(names) {
        return `${names.left} to call it`;
      },
    },
    value(seconds, call) {
      return `${seconds} s // ${call}`;
    },
    call: "Call",
  };
  // A controller (js/ui/pad.js). A stick pushed less than `dead` is at rest, and its push is
  // counted from there. `turn`: radians a second the frame turns in first person with the right
  // stick full over, before the player's turn sensitivity, on a curve of power `curve` so that a
  // small push is a fine one. `aim`: the push from which the right stick points the frame's aim
  // seen from overhead. `lob`: cells a lobbed weapon is thrown with that stick full over (the
  // weapon's own range is the limit). `trigger`: how far a trigger is pulled to count as
  // pressed. `repeat`: in a menu, the seconds a direction is held before it repeats, and
  // between repeats. `menu`: the left stick moves a menu's cursor once pushed `on` over, goes on
  // counting until it is back within `off`, and changes direction only when one axis is `clear`
  // times the other.
  const PAD_RULES = { dead: 0.18, turn: 3.4, curve: 1.8, aim: 0.35, lob: 12, trigger: 0.5, repeat: [0.38, 0.14], menu: { on: 0.6, off: 0.35, clear: 1.5 } };
  // What a controller's buttons are called on screen, by its make: the face buttons by where
  // they sit, the bumpers (lb, rb), triggers (lt, rt) and stick presses (ls, rs) as each make
  // prints them. `sony` matches what a PlayStation controller says it is; any other is named as
  // an Xbox controller is. The
  // bindings carry the same labels as the Controls screen's others (data/copy.js CONTROLS).
  const PAD_COPY = {
    sony: /054c|playstation|dualsense|dualshock/i,
    names: {
      xbox: { bottom: "A", right: "B", left: "X", top: "Y", pause: "Menu", lb: "LB", rb: "RB", lt: "LT", rt: "RT", ls: "LS", rs: "RS" },
      playstation: { bottom: "Cross", right: "Circle", left: "Square", top: "Triangle", pause: "Options", lb: "L1", rb: "R1", lt: "L2", rt: "R2", ls: "L3", rs: "R3" },
    },
    bindings(names) {
      return [
        { label: "Move", keys: "Left Stick" },
        { label: "Aim", keys: "Right Stick" },
        { label: "Fire", keys: `${names.rb}; hold for the rifle` },
        { label: "Melee", keys: `${names.lb}, or click ${names.rs}` },
        { label: "Grenades", keys: `${names.lt} frag, ${names.rt} shock, with the Belt` },
        { label: "Call The Wave", keys: `${names.left}, while the countdown runs` },
        { label: "Swap Weapon", keys: names.top },
        { label: "Switch View", keys: `click ${names.ls} (with Relay Sight)` },
        { label: "Pause", keys: names.pause },
        { label: "Menus", keys: `Left Stick or the direction pad, then ${names.bottom}; ${names.right} goes back` },
      ];
    },
    note: "A controller is picked up at its first press, and a key, the mouse or a touch takes the game back. From overhead the right stick points the aim, and a grenade is held while its button is down and thrown when it is let go.",
    // The Controls screen's two sets: the device's own, and a controller's.
    sets: { keys: "Keyboard", touch: "Touch", pad: "Controller" },
  };
  // The cache: from `firstWave` the Relay marks a ring of `radius` cells each wave on the newest
  // ground (floor that has just opened, where there are `leastGround` cells of it, or else the
  // district opened last), no nearer the frame than `clearOfFrame`. Kills made while the frame
  // stands in the ring open it: `share` of the wave's hostiles, no fewer than `least` and no more
  // than `most`. An open cache pays at the next refit: an intercept, a fourth card beside the
  // refit's own three, cut for the wave ahead (FORMATIONS[].answers), and whatever its district's
  // cache adds (DISTRICTS[].cache).
  const CACHE_RULES = { firstWave: 5, radius: 3, clearOfFrame: 6, leastGround: 12, share: 1 / 3, least: 3, most: 8, color: "#9ff3ff" };
  const CACHE_COPY = {
    plate: "Cache",
    value(kills, need) {
      return `${kills} / ${need} kills in the ring`;
    },
    openValue: "Open // a fourth card",
    opened: "Cache open. The Relay's intercept joins the refit as a fourth card.",
    tag(lane) {
      return `Intercept // ${lane}`;
    },
    news(labels) {
      return `Cache paid: a fourth card, cut for the ${labels.join(" and ")} ahead.`;
    },
    newsAny: "Cache paid: a fourth card, overclocked.",
  };

  // Wave twists: from TWIST_RULES.firstWave the Relay changes one rule per wave, drawn from the
  // twists the player owns. `pay` is the share of the wave's marks added when it is cleared.
  // From `firstWave` a wave has a directive with `chance`, but never more than `maxRun` waves
  // running. From `stackFromWave` every wave has one, and a second with `secondChance`.
  const TWIST_RULES = { firstWave: 7, stackFromWave: 15, chance: 0.6, maxRun: 2, secondChance: 0.5 };
  // The Hunter also comes unbidden, its directive owned or not: on wave `firstWave` and every
  // `every` waves after. On such a wave it is the wave's first directive, and the usual draw
  // fills only what is left of the usual number. It is never drawn for the wave before one of
  // its own, and a wave before one of its own never makes a third directive running.
  // (Every fifth wave to 25 is a capstone's: data/bosses.js. The Hunter's own waves begin past them.)
  const HUNTER_RULES = { firstWave: 30, every: 5 };
  const TWISTS = {
    blackout: {
      label: "Blackout",
      change: "Site lights are cut. Fight by muzzle flash and the glow on hostiles.",
      pay: 0.25,
      cost: 150,
    },
    ventCycle: {
      label: "Vent Cycle",
      change: "Marked floor grates fire on a rhythm. They burn the frame and hostiles alike.",
      pay: 0,
      cost: 150,
      vents: { least: 6, most: 10, radius: 0.62, period: 5, warn: 1, burn: 0.8, frameDamage: 14, hostileDamage: 30, clearOfFrame: 3, spacing: 3, color: "#ff8a3a" },
    },
    killbox: {
      label: "Killbox",
      change: "One room is marked. Kills made while you stand in it pay double.",
      pay: 0,
      cost: 150,
      radius: 3,
      clearOfFrame: 5,
      color: "#ffd166",
    },
    hunter: {
      label: "Hunter",
      change: "One hostile carries two elite marks and hunts you. A Scout joins it every few seconds until it dies. It comes unbidden on wave 30 and every fifth wave after.",
      // What its licence buys, now that the Hunter comes on its own waves without one.
      licence: "A Hunter comes unbidden on wave 30 and every fifth wave after. This lets the Relay send one on other waves too: a hostile with two elite marks that hunts you, a Scout joining it every few seconds until it dies.",
      pay: 0.3,
      cost: 150,
      every: 6,
      // The Hunter is its own sight: black plating, red light, a quarter larger than its chassis.
      accent: "#ff2d2d",
      plating: "#1c0a0c",
      size: 1.25,
    },
    dryCycle: {
      label: "Dry Cycle",
      change: "Passive regen is off. Each kill returns a little health.",
      pay: 0.15,
      cost: 150,
      killHeal: 2,
    },
  };
  const TWIST_COPY = {
    licence(label) {
      return `${label} Directive`;
    },
    eyebrow: "Relay Directive",
    two: "Two Directives",
    acknowledge: "Acknowledge",
    pays(share) {
      return share > 0 ? `Pays ${Math.round(share * 100)}% more marks.` : "No added pay.";
    },
    paid(marks) {
      return `Directive met. ${marks} marks added.`;
    },
    statLabel: "Directive",
    hunterBand: "Hunter on the floor",
  };
  for (const [id, twist] of Object.entries(TWISTS)) {
    LICENCES[`twist:${id}`] = { label: TWIST_COPY.licence(twist.label), description: twist.licence || twist.change, cost: twist.cost, shelf: "directives" };
  }

  // Formations: from `firstWave` the Relay casts each wave in one, drawn when the wave before is
  // cleared and named on the refit. A formation's `lead` is drafted first, from `share` of the
  // wave's threat (`pairShare` each where two share a wave, which from `pairFromWave` they may,
  // with `pairChance`); the rest of the wave is drawn as v1 draws it.
  //   lead    [chassis, weight, the most of it the lead may hold, the wave it joins the lead from]
  //   always  [chassis, the wave from which the lead holds one of it, whatever else it draws]
  //   answers the modules a cache's intercept is cut from when this formation is ahead
  // No formation is cast twice running. FORMATION_DEBUTS: the wave a formation is always cast on,
  // which is where a chassis that leads it is first met.
  const FORMATION_RULES = { firstWave: 7, share: 0.45, pairFromWave: 15, pairChance: 0.5, pairShare: 0.3 };
  const FORMATIONS = {
    breach: {
      label: "Breach",
      lead: [["ram", 2, 3, 7], ["scout", 3, 12, 1]],
      always: [["ram", 7]],
      file: "Rams behind a rush of Scouts. They mean to be on the frame before it has chosen its ground.",
      asks: "Fight it on open floor, where a Ram's line is one step wide. A passage is where it wants you.",
      answers: ["kitingProtocol", "slipstreamBaffles", "disruptor", "counterCircuit", "fractureRail", "anchorCradle", "strideProtocol"],
    },
    siege: {
      label: "Siege",
      lead: [["bulwark", 2, 4, 1], ["brute", 3, 9, 1]],
      always: [["relay", 1]],
      file: "Bulwarks and Brutes behind one Relay. Slow, plated, and fed.",
      asks: "Break the Relay first. Flank the plate, or bring what kills it.",
      answers: ["sunderArray", "glassChamber", "fractureRail"],
    },
    gunline: {
      label: "Gunline",
      lead: [["spitter", 3, 7, 1], ["seeder", 1, 3, 1], ["sighter", 2, 2, 11]],
      always: [["sighter", 11]],
      file: "Spitters and a Seeder holding their distance, and from wave 11 a Sighter behind them. The floor between is theirs.",
      asks: "Close on them, or fight from a corner they cannot see round. Open floor is a Sighter's.",
      answers: ["aegisLattice", "threatReader", "magClamp", "execution", "counterCircuit", "deflectorMantle"],
    },
    hunt: {
      label: "Hunt",
      lead: [["skulker", 2, 9, 1], ["shade", 1, 2, 14]],
      always: [["shade", 14]],
      file: "Skulkers, more than any wave should hold, and from wave 14 a Shade among them. None of them comes from the front.",
      asks: "Put a wall at your back and watch the sides. A Shade moves when you are not looking at it.",
      answers: ["shockWeave", "threatReader", "dorsalSheath", "wakeLattice"],
    },
    swarm: {
      label: "Swarm",
      fromWave: 9,
      lead: [["mite", 6, 12, 9], ["mite", 6, 4, 12], ["mite", 6, 4, 17], ["skulker", 1, 5, 1]],
      always: [],
      file: "Clutches of Mites, with Skulkers on the flanks. More bodies than a rifle has shots.",
      asks: "Bring spread or a blast, or hold a passage that lines them up.",
      answers: ["reverbChamber", "piercing", "burstChamber", "reaperLoop", "chokeChamber", "barbMesh", "wakeLattice"],
    },
    mixed: {
      label: "Mixed",
      lead: [],
      always: [],
      file: "No lead. Every chassis in its usual share.",
      asks: "The breath between two harder waves.",
      answers: [],
    },
  };
  const FORMATION_DEBUTS = { 7: "breach", 9: "swarm", 11: "gunline", 14: "hunt" };
  // The demo descent (the "demo" code): every wave from the first is cast from these chassis
  // alone, with the whole of the wave's threat, and no directive is issued. Shaped as a
  // formation's lead is; a clutch of Mites is six of them.
  const DEMO_RULES = {
    label: "Demo",
    lead: [["ram", 2, 3, 1], ["mite", 6, 18, 1], ["sighter", 2, 3, 1], ["shade", 2, 3, 1]],
    always: [["ram", 1], ["sighter", 1], ["shade", 1], ["mite", 1], ["mite", 1], ["mite", 1], ["mite", 1], ["mite", 1], ["mite", 1]],
  };
  const FORMATION_COPY = {
    forecast(labels) {
      return `Next wave // ${labels.join(" + ")}`;
    },
    banner(wave, labels) {
      return `Wave ${wave} • ${labels.join(" + ")}`;
    },
    statLabel: "Formation",
    archiveTitle: "Formations",
    archiveNote: "From wave 7 the Relay casts each wave in a formation: one kind of hostile leads it. The refit before names it. None is cast twice running; from wave 15 two may share a wave.",
    archiveMeta: "Formation",
    hint: "The Relay has not yet cast this formation.",
  };

  // Wagers: an optional offer at some refits. Taking one makes the next wave harder for a return.
  const WAGER_RULES = { firstWave: 4, chance: 0.35 };
  const WAGERS = {
    overpressure: {
      label: "Overpressure",
      stake: "The next wave carries 30% more threat.",
      prize: "The refit after it offers only overclocked modules.",
      threat: 0.3,
    },
    doubleOrNothing: {
      label: "Double Or Nothing",
      stake: "Hold above half health through the next wave.",
      prize: "Marks earned this descent double. Fall below, and they halve.",
      healthFloor: 0.5,
    },
  };
  LICENCES.wagers = {
    label: "Wager Protocol",
    description: "At some refits the Relay offers a wager: a harder next wave for a better return.",
    // A first descent can earn this: it is the purchase the Foundry is introduced with.
    cost: 30,
  };
  // The introduction to the Foundry. A save that has never bought anything is pointed there once
  // it holds the marks for `licence`, and on that first visit is shown that one row. What the
  // player has been told once is kept in the save's `told`: "marks", "foundry", and "shelf:<id>"
  // for each Foundry shelf opened.
  const INTRO_RULES = { licence: "wagers" };
  // First-time notes: each said once per save, at the moment the thing first appears
  // (sim/notes.js). They are the game's tutorial, so they are written for someone who has never
  // played: plain words, what the thing is, then what to do. A term of the game's own (module,
  // socket, marks) is explained where it is used; the Relay's voice is kept for everything else.
  //
  // FIRST_NOTES are said on the HUD's status line, which they keep to themselves while they
  // show. Each is a string, or { keys, touch, pad } where the controls change the words.
  const FIRST_NOTES = {
    plot: "The map only draws places you have walked through, and only shows enemies while they are in those places. Power-ups show everywhere. Walk more of the map to see more of it.",
    edge: "A white line at the left, right or bottom edge of the screen means an enemy you cannot see is close on that side, or about to attack from there. Bottom means behind you. Turn to face it.",
    entry: "You have come far enough to skip the early waves. When this run ends, open the Foundry: its Entry tab now sells a later starting wave.",
    muster: "Every wave waits a few seconds before it appears. Use them to walk to where you want to fight: the wave will appear around you. A countdown shows how long is left. Press R, or tap the countdown, to start the wave now.",
    cache: "The pale ring marked on the map is a cache. Stand inside it and make kills from there. Make enough and it opens, and the next refit offers a fourth card, chosen to suit the wave that follows.",
    fieldTool: "A field tool (a power-up) is lying nearby. Walk over it and it switches on by itself.",
    district: "A new area has opened: follow the arrow on the map to its doors. From now on, enemies that arrive in the starting area carry no power-ups. Enemies that arrive in the new areas can.",
    carrier: "One enemy in this wave has a small coloured light on it. It is carrying a power-up. Kill it and the power-up drops where it falls, so you can walk over it.",
    hunter: "The enemy in black with a red light is a Hunter. It is bigger and tougher than the rest and it comes straight for you. A Scout joins it every few seconds until it dies, so kill it first. It drops a power-up when it dies.",
    slag: "You are standing in slag, the glowing floor. It hurts you and slows you for as long as you stand in it. It slows enemies even more.",
    grenade: {
      keys: "You have earned a grenade. Press F to throw a frag, which damages a group, or G to throw a shock, which stuns one. You can hold two, and kills earn more.",
      touch: "You have earned a grenade. Tap Frag, which damages a group, or Shock, which stuns one. Both are beside the map. You can hold two, and kills earn more.",
      pad: "You have earned a grenade. Pull the left trigger to throw a frag, which damages a group, or the right trigger to throw a shock, which stuns one. You can hold two, and kills earn more.",
    },
    annex: "The map has grown: a new room was just added, and its doors are marked on the map. This keeps happening as you go deeper.",
    recast: "The map has stopped growing. From now on one of the added rooms is rebuilt before each wave: the same doors, a new layout inside.",
    "weapon:lance": "Lance: when you fire, it charges for a moment first, and you move slowly while it does. The shot passes through up to five enemies in a line and kills each one.",
    "weapon:mortar": "Slag Mortar: it lobs a slow shell that leaves a burning patch on the floor for a few seconds. The patch hurts and slows enemies. It hurts you too.",
    "weapon:katana": "Katana: every hit kills. You get four hits, and they come back slowly, faster while the katana is put away. Use all four in a row and it breaks.",
    arrestor: "A ring of light is closing around you. It comes from the Arrestor, the tall enemy with a glowing hoop on top. Shoot it, or get behind a wall where it cannot see you, and the ring fails.",
    sighter: "The thin beam pointing at you comes from a Sighter. When the beam flashes it hits instantly, however far away it is, so you cannot dodge it afterwards. Get behind a wall before it fires, or shoot the Sighter while it aims to stop it.",
    shade: "A Shade has arrived. It runs fast while you are not looking at it and slows to a crawl while you are. Find it on the map or by the white marks at the screen's edge, look at it, and shoot it.",
    ram: "The enemy that just lowered its head is a Ram. The line on the floor is the path it will charge along, and it cannot turn once it starts. Step off the line and it runs past you into the wall, which stuns it. In a narrow corridor there is nowhere to step, so meet Rams in open rooms.",
    mite: "Those small green flying enemies are Mites. They come in groups of six and each one dies to a single shot, but a rifle cannot shoot fast enough to stop a whole group. A shotgun, a grenade, or a corridor that lines them up works better.",
    ring: "You are held inside the ring for four seconds. You can move and fight inside it but not walk out, and it does not hurt you. Kill the Arrestor to end it early: every enemy inside the ring is then stunned.",
    "elite:siegebound": "A Siegebound elite is in this wave: an enemy trimmed in pale white, with spikes at its feet. It cannot be stunned or knocked back. It is a little slower than others of its kind.",
    "elite:splitfeed": "A Splitfeed elite is in this wave: an enemy trimmed in green, carrying a glowing drum. When it dies, a Scout appears where it stood a moment later, so watch the spot.",
  };
  // FIRST_GUIDES are shown on the screens that hold the game, in a plate of their own under the
  // screen's title. A refit's guide has two steps: `pick` before a card is chosen, `seat` once a
  // module is waiting for its socket (left out when there is nothing more to say).
  // `again`: the small button that opens a screen's guides once more.
  const FIRST_GUIDE_COPY = { tag: "How this works", again: "i", againLabel: "How this works" };
  // What the Foundry's guide says when asked: the Foundry itself, then the shelf in view.
  const FOUNDRY_GUIDES = {
    foundry: "Marks are the points you earn for kills, and you keep them when a run ends. Spend them here on upgrades that stay for every future run. Anything you have bought can be switched off and on again, to shape a run the way you want it.",
    calibrations: "Calibrations make you stronger in every run, a little more with each level. The three at the bottom unlock better modules of one colour.",
    directives: "A directive is a rule change the game may apply to a wave, from wave 7 on. That wave is harder and pays more marks. Buying one adds it to those that can come up.",
    licences: "These add extra systems to your runs, such as wagers and grenades. Each row says what it adds.",
    armaments: "These are new weapons. Buying one means it can be offered to you between waves; you do not start a run with it.",
    kit: "This is the weapon you start each run with. You always carry two; the second is found during a run.",
    entry: "This is the wave your runs start at. A later start skips the waves before it: they pay no marks, and you get three upgrade picks in a row before the first fight in place of the ones you missed. Each start opens once you have reached five waves past it.",
    seals: "A seal is a harder difficulty you choose before a run: every wave is bigger, and every kill pays more marks. The first opens when you reach wave 8.",
  };
  // The Archive's file of everything above, for reading again: its headings, and each entry's.
  const FIRST_ARCHIVE = {
    title: "How To Play",
    note: "Everything the game explains the first time you meet it.",
    groups: [
      { title: "Between waves", ids: ["sockets", "variants", "armamentOffer", "wager", "directive", "forecast", "intercept"] },
      { title: "In a run", ids: ["plot", "edge", "fieldTool", "carrier", "district", "muster", "cache", "slag", "grenade", "annex", "recast"] },
      { title: "Weapons", ids: ["weapon:lance", "weapon:mortar", "weapon:katana"] },
      { title: "Enemies", ids: ["ram", "mite", "sighter", "arrestor", "ring", "shade", "hunter", "elite:siegebound", "elite:splitfeed"] },
      { title: "Between runs", ids: ["foundry", "entry"] },
    ],
    titles: {
      sockets: "Modules and sockets",
      variants: "Module strength",
      armamentOffer: "A weapon on offer",
      wager: "Wagers",
      directive: "Directives",
      forecast: "The next wave",
      plot: "The map",
      edge: "White lines at the screen's edge",
      entry: "A later start",
      fieldTool: "Field tools",
      carrier: "Who carries them",
      district: "New areas",
      muster: "Before a wave lands",
      cache: "Caches",
      intercept: "The cache's card",
      slag: "Slag",
      grenade: "Grenades",
      annex: "The growing map",
      recast: "Rebuilt rooms",
      "weapon:lance": "Lance",
      "weapon:mortar": "Slag Mortar",
      "weapon:katana": "Katana",
      ram: "The Ram",
      mite: "Mites",
      sighter: "The Sighter",
      shade: "The Shade",
      hunter: "The Hunter",
      arrestor: "The Arrestor",
      ring: "Inside its ring",
      "elite:siegebound": "Siegebound elites",
      "elite:splitfeed": "Splitfeed elites",
      foundry: "Marks and the Foundry",
    },
  };
  const FIRST_GUIDES = {
    sockets: {
      pick: "After each wave you may add one upgrade, called a module. Each card shows what it gives you (+) and what it costs you (−). Choose a card to pick it up, or press Skip Refit to take nothing.",
      seat: "Now choose one of the three sockets below. Each shows how strong the module would be there: Matched (the socket of its own colour) is full strength, Cross-wired is half. A socket holds one module for the rest of this run, and a new one replaces the old.",
    },
    armamentOffer: {
      pick: "One of these cards is a weapon, not a module. Choose it and it goes in your second weapon slot, and you can switch between your two weapons at any time. It uses up this refit's pick, so you take no module this time.",
    },
    wager: {
      pick: "The card marked Wager is an optional bet on the next wave. It says what gets harder and what you win for it. Choose it to accept, or leave it alone. Either way you still pick a module.",
    },
    variants: {
      pick: "The line under a module's name says how strong this copy is. Damped is weaker than normal, Tuned is normal, Overclocked is stronger. The percentage beside it is the exact strength.",
    },
    intercept: {
      pick: "The fourth card, marked Intercept, is the one your cache paid for. It was chosen to suit the wave named above the title. Take it in place of one of the others, or leave it.",
    },
    forecast: {
      pick: "The small line above the title names the kind of wave that comes next. Each kind is easier with the right modules and the right place to stand. The Archive says what each one asks.",
    },
    directive: "The next wave will have one changed rule, described above. It lasts for that wave only. Press Acknowledge to continue.",
  };
  // A field tool is explained the first time one lies in plain sight within `fieldToolWithin`
  // cells. `refits`: the guides a refit may carry, one a refit, the first in this list that
  // applies and has not been shown.
  const FIRST_NOTE_RULES = { fieldToolWithin: 6, refits: ["sockets", "forecast", "intercept", "armamentOffer", "wager", "variants"] };
  // The first wave of a save that has never cleared it prompts for these controls, one at a time,
  // each until it is used. `binding` is the control's label on the Controls screen, whose words
  // the prompt shows.
  const FIRST_PROMPTS = [
    { id: "move", binding: "Move" },
    { id: "fire", binding: "Fire" },
    { id: "melee", binding: "Melee" },
  ];
  const INTRO_COPY = {
    // Said in the run, the first time the marks are there.
    earned: "You now have enough marks to buy a permanent upgrade. When this run ends, open the Foundry.",
    // On the start and game-over screens.
    due: "You have enough marks to buy a permanent upgrade. Open the Foundry.",
    button: "Foundry",
    // In the Foundry's guide plate on that first visit, and once the row has been bought.
    guide(label, tab) {
      return `Marks are the points you earn for kills, and you keep them when a run ends. Spend them here on upgrades that stay for every future run. Try it now: buy the ${label}, on the ${tab} tab.`;
    },
    done(label) {
      return `Bought. The ${label} is yours in every run from now on. The other tabs above sell more: stronger stats, new weapons, and new rules for the game.`;
    },
  };

  // Tempering: at the refits after these waves, one seated module can be made stronger, in what
  // it gives and what it takes, in place of taking a new one.
  const TEMPER_RULES = { waves: [5, 10, 15], perRun: 3, maxLevel: 2 };
  LICENCES.tempering = {
    label: "Tempering Rig",
    description: "After waves 5, 10 and 15 a seated module can be tempered: more of what it gives, more of what it takes.",
    cost: 220,
  };

  // Modules V3 adds, in the shape of v1's (data/modules.js), each surfaced only to a save that
  // holds its `licence`. Each is built for one situation: its gain belongs there, and its price
  // bites somewhere else. Beside v1's fields a module may have:
  //   shot(sim, hostile, range, scale)   what it multiplies a shot's damage by; range in cells
  //   incoming(sim, hurt, scale)         what it multiplies damage to the frame by. hurt is
  //                                      { kind: "strike" | "shot" | "floor", seen }, seen being
  //                                      whether what hurt was in view (null for the floor)
  // and its apply() may set, on the stats it is given: holdResist (how much of a slow, a ring's
  // hold and a charge's throw is taken away, 0..1) and wake (how much hostiles close behind the
  // frame are slowed, 0..1).
  const MODULE_RULES = { chokeNear: 3, chokeFar: 6, counterNear: 2, wakeReach: 4, wakeFar: 5, wakeHold: 0.2, barb: 15 };
  const MODULES = {
    chokeChamber: {
      lane: "aggression",
      label: "Choke Chamber",
      summary: "+40% damage within 3 cells.",
      drawback: "-25% damage past 6 cells.",
      description: "Made for what has already reached you. Leave the far end of the hall to something else.",
      color: "#ff9d6e",
      licence: "counterAggression",
      apply() {},
      shot(sim, hostile, range, scale) {
        return range <= MODULE_RULES.chokeNear ? 1 + 0.4 * scale : range > MODULE_RULES.chokeFar ? 1 - 0.25 * scale : 1;
      },
    },
    counterCircuit: {
      lane: "aggression",
      label: "Counter Circuit",
      summary: "+60% damage to a hostile winding up a shot, a throw or a charge.",
      drawback: "-15% damage to anything within 2 cells.",
      description: "Punishes what announces itself. Says nothing to what is already on you.",
      color: "#ffb38f",
      licence: "counterAggression",
      apply() {},
      shot(sim, hostile, range, scale) {
        const announced = hostile.attackState === "windup" && (hostile.ranged || hostile.attackKind === "charge");
        return announced ? 1 + 0.6 * scale : range <= MODULE_RULES.counterNear ? 1 - 0.15 * scale : 1;
      },
    },
    fractureRail: {
      lane: "aggression",
      label: "Fracture Rail",
      summary: "+60% damage to a dazed or stunned hostile.",
      drawback: "-12% damage to any other.",
      description: "Break the Relay, shock the pack, lead the Ram into the wall. Then it pays.",
      color: "#ff7f86",
      licence: "counterAggression",
      apply() {},
      shot(sim, hostile, range, scale) {
        return sim.isDazed(hostile) ? 1 + 0.6 * scale : 1 - 0.12 * scale;
      },
    },
    deflectorMantle: {
      lane: "survival",
      label: "Deflector Mantle",
      summary: "-40% damage from shots.",
      drawback: "+20% damage from strikes.",
      description: "Turns what is fired at the frame. Whatever reaches it finds the plating thinner.",
      color: "#ffe9a8",
      licence: "counterSurvival",
      apply() {},
      incoming(sim, hurt, scale) {
        return hurt.kind === "shot" ? 1 - 0.4 * scale : hurt.kind === "strike" ? 1 + 0.2 * scale : 1;
      },
    },
    barbMesh: {
      lane: "survival",
      label: "Barb Mesh",
      summary: "A hostile that strikes the frame takes 15 damage.",
      drawback: "+15% damage from shots.",
      description: "Costs every bite a body. Does nothing to what never comes close.",
      color: "#c9ff9a",
      licence: "counterSurvival",
      apply() {},
      incoming(sim, hurt, scale) {
        return hurt.kind === "shot" ? 1 + 0.15 * scale : 1;
      },
      onDamage(sim, source, damage, scale) {
        if (source && "behavior" in source && source.health > 0) {
          sim.applyAuxDamage(source, MODULE_RULES.barb * scale);
        }
      },
    },
    dorsalSheath: {
      lane: "survival",
      label: "Dorsal Sheath",
      summary: "-40% damage from outside your view.",
      drawback: "+20% damage from inside it.",
      description: "Plates the back and thins the front. For the wave that never comes from ahead.",
      color: "#9fe6ff",
      licence: "counterSurvival",
      apply() {},
      incoming(sim, hurt, scale) {
        return hurt.seen === false ? 1 - 0.4 * scale : hurt.seen === true ? 1 + 0.2 * scale : 1;
      },
    },
    anchorCradle: {
      lane: "utility",
      label: "Anchor Cradle",
      summary: "Slows and a ring's hold are cut by 50%. A charge does not throw you.",
      drawback: "-12% move speed.",
      description: "Nothing moves the frame but the frame, and the frame moves less.",
      color: "#b9c8ff",
      licence: "counterUtility",
      apply(sim, stats, scale = 1) {
        stats.holdResist = 0.5 * scale;
        stats.moveSpeed *= 1 - 0.12 * scale;
      },
    },
    wakeLattice: {
      lane: "utility",
      label: "Wake Lattice",
      summary: "Hostiles within 4 cells and out of your view are slowed by 35%.",
      drawback: "-15% damage past 5 cells.",
      description: "Drags at whatever closes on the frame unseen. Thins the long shot to pay for it.",
      color: "#8fd0ff",
      licence: "counterUtility",
      apply(sim, stats, scale = 1) {
        stats.wake = 0.35 * scale;
      },
      shot(sim, hostile, range, scale) {
        return range > MODULE_RULES.wakeFar ? 1 - 0.15 * scale : 1;
      },
    },
    strideProtocol: {
      lane: "utility",
      label: "Stride Protocol",
      summary: "+20% move speed on open floor.",
      drawback: "-10% move speed in passages.",
      description: "Room to run is room to run faster. A hall is a hall.",
      color: "#a8f0e0",
      licence: "counterUtility",
      apply(sim, stats, scale = 1) {
        const open = sim.getFloorAround(sim.state.player.x, sim.state.player.y);
        stats.moveSpeed *= open >= 6 ? 1 + 0.2 * scale : open <= 2 ? 1 - 0.1 * scale : 1;
      },
    },
  };
  // What V3 adds to a module of v1's, because what it sold was worth nothing: health is won back
  // inside a fight, not between fights. `summary` takes the place of v1's on the card.
  const MODULE_REWORKS = {
    nanosplice: {
      summary: "+3 regen/sec. 50% of it runs under fire.",
      apply(sim, stats, scale = 1) {
        stats.combatRegen = 0.5 * scale;
      },
    },
    reservoirMesh: {
      summary: "-28% regen delay. Hits under 8 do not stop regen.",
      apply(sim, stats, scale = 1) {
        stats.regenShrug = 8 * scale;
      },
    },
  };
  // The difficulty pass (BOSS_PLAN.md section 4). Three levers, each on its own so that each can
  // be measured alone (tools/measure.js --module-gain, --frame-health, --slope). None of it
  // happens with sim.v3.classic on.
  //   moduleGain   what a seated module gives is multiplied by this; what it takes is not
  //   frameHealth  added to the frame's health before anything else touches it
  //   slope        past `fromWave`, what each further wave adds to a hostile's health and to its
  //                damage, in place of the first game's 0.16 and 0.11. Counts are not touched.
  //   pace         a chassis's speed over the ground, as a share of the first game's. The Brute
  //                is a heavy thing and walks as one (render/rigs/brute.js): at the first
  //                game's speed its legs had to hurry.
  //   melee        `stop`: where a chassis that walks up to the frame stops, as a share of its
  //                reach (the first game's is 0.9). `apart`: how near two such chassis may stand,
  //                as a share of their two bodies (the first game's is 0.84). At the first game's
  //                they stand inside each other's drawn width by a third of it.
  const TUNE = {
    moduleGain: 1.35, frameHealth: 10, slope: { fromWave: 5, healthPerWave: 0.12, damagePerWave: 0.07 }, pace: { brute: 0.8 },
    melee: { stop: 1, apart: 1 },
  };
  // A module whose gain is not TUNE.moduleGain. The Piercing Chamber's is a whole number of
  // hostiles, so it is doubled or it is nothing.
  const MODULE_GAINS = { piercing: 2 };
  function getModuleGain(id) {
    return MODULE_GAINS[id] ?? TUNE.moduleGain;
  }
  // What each module's card says it gives. A number in braces is one the gain multiplies; with
  // no gain each line reads as the module's own summary does.
  const MODULE_GAIN_TEXT = {
    glassChamber: "+{35}% damage.",
    burstChamber: "-{20}% shot cooldown.",
    reverbChamber: "Hits echo for {8} nearby damage.",
    ablativePlates: "+{22} max health.",
    nanosplice: "+{3} regen/sec. {50}% of it runs under fire.",
    reservoirMesh: "-{28}% regen delay. Hits under {8} do not stop regen.",
    kitingProtocol: "+{18}% move speed after 0.5s without firing.",
    disruptor: "Hits slow enemies by {15}% for 1.5s.",
    slipstreamBaffles: "+{12}% move speed while firing.",
    execution: "+{50}% damage above 75% enemy health.",
    piercing: (gain) => (Math.floor(gain) > 1 ? `Shots pierce ${Math.floor(gain)} enemies.` : "Shots pierce 1 enemy."),
    sunderArray: "+{26}% damage to brutes and elites.",
    reaperLoop: "Heal {4} on kill.",
    aegisLattice: "+{18}% damage reduction.",
    shockWeave: "Taking damage slows nearby hostiles by {26}% for 1.4s.",
    scavenger: "+{25}% pickup drop chance and +{1} banked point from brutes/spitters.",
    threatReader: "Enemy telegraphs last {20}% longer and elites are marked on spawn.",
    magClamp: "+{22}% hit window.",
    chokeChamber: "+{40}% damage within 3 cells.",
    counterCircuit: "+{60}% damage to a hostile winding up a shot, a throw or a charge.",
    fractureRail: "+{60}% damage to a dazed or stunned hostile.",
    deflectorMantle: "-{40}% damage from shots.",
    barbMesh: "A hostile that strikes the frame takes {15} damage.",
    dorsalSheath: "-{40}% damage from outside your view.",
    anchorCradle: "Slows and a ring's hold are cut by {50}%. A charge does not throw you.",
    wakeLattice: "Hostiles within 4 cells and out of your view are slowed by {35}%.",
    strideProtocol: "+{20}% move speed on open floor.",
  };
  function gainText(id) {
    const text = MODULE_GAIN_TEXT[id];
    if (!text) {
      throw new Error(`The module "${id}" has no line for what it gives.`);
    }
    const gain = getModuleGain(id);
    return typeof text === "function" ? text(gain) : text.replace(/\{([\d.]+)\}/g, (_, number) => String(Math.round(Number(number) * gain)));
  }
  // A module as the game has it: one of V3's, or one of v1's with what V3 adds to it, and each
  // with the line for what it gives now. The table is drawn up when first asked for: tools load
  // this file without v1's modules.
  let moduleTable = null;
  function getModule(id) {
    if (!moduleTable) {
      moduleTable = {};
      for (const [each, definition] of Object.entries(MODULES)) {
        moduleTable[each] = { ...definition, summary: gainText(each) };
      }
      for (const [each, definition] of Object.entries(RC.data.modules.RUN_BUFF_DEFS)) {
        const rework = MODULE_REWORKS[each];
        moduleTable[each] = rework
          ? {
              ...definition,
              summary: gainText(each),
              apply(sim, stats, scale, slotKey) {
                definition.apply(sim, stats, scale, slotKey);
                rework.apply(sim, stats, scale);
              },
            }
          : { ...definition, summary: gainText(each) };
      }
    }
    return moduleTable[id] || null;
  }
  for (const [id, lane] of [["counterAggression", "Aggression"], ["counterSurvival", "Survival"], ["counterUtility", "Utility"]]) {
    LICENCES[id] = {
      label: `${lane} Countermeasures`,
      description: `Three more ${lane.toLowerCase()} modules may surface at a refit, each built for one kind of wave.`,
      cost: 120,
      // A licence with `fromWave` cannot be bought until a descent has reached that wave.
      fromWave: 7,
    };
  }

  const REFIT_COPY = {
    // An armament offered with both weapon slots full.
    replacesChoice: "Replaces a weapon you choose",
    rigTitle: "Rig The Armament",
    rigBody(label) {
      return `${label} is primed. Choose the weapon it replaces.`;
    },
    weaponSlot(number) {
      return `Weapon ${number}`;
    },
    giveUp(label) {
      return `Give up for ${label}`;
    },
    // The first game says the next wave "is already moving", which the muster makes untrue.
    skipped(nextWave) {
      return `Refit skipped. Wave ${nextWave} is next.`;
    },
    wagerTag: "Wager",
    wagerTake: "Take it",
    wagerTaken: "Taken",
    wagerWon(marks) {
      return `Wager held. ${marks} marks added.`;
    },
    wagerLost(marks) {
      return `Wager lost. ${marks} marks stripped.`;
    },
    overclocked: "Overpressure held. The Relay surfaced overclocked modules.",
    temperBody: "Or temper a seated module: more of what it gives, more of what it takes.",
    temperTo(mark, output) {
      return `Temper to ${mark} // ${output} output`;
    },
    tempered(name) {
      return `${name} tempered. It gives more and takes more.`;
    },
  };

  // Armaments V3 adds. The rifle is always carried; an armament takes the one other slot, so
  // taking a new one gives up the one held. They are offered at a refit in place of a module, as
  // v1's shotgun is. The shape follows v1's weapon definitions, plus V3's own fields.
  const ARMAMENT_RULES = { offerChance: 0.2 };
  const ARMAMENTS = {
    lance: {
      id: "lance",
      label: "Lance",
      family: "armament",
      color: "#9fe8ff",
      fireRate: 1.6,
      spread: 0.02,
      swapTime: 0.22,
      // Seconds from the press to the shot, and the frame's speed while it winds up.
      windUp: 0.7,
      windUpSpeed: 0.55,
      // It destroys the first `maxTargets` hostiles on the line, whatever they are, and stops
      // there. `damageScale` rifle shots is the least it does, which only matters to modules.
      damageScale: 2.6,
      maxTargets: 5,
      fromWave: 4,
      summary: "Breach lance. One shot destroys the first five hostiles on the line, whatever they are.",
      drawback: "Slow to wind up, and the frame drags while it does. A miss is a long wait.",
      description: "A charged line armament. It rewards ground chosen well and punishes ground chosen badly.",
      role: "Line breaker.",
      note: "Elites, heavy chassis and braced Bulwarks all break to it. Five on a line is the most one shot takes, so line them up.",
    },
  };
  ARMAMENTS.mortar = {
    id: "mortar",
    label: "Slag Mortar",
    family: "armament",
    color: "#ffb02e",
    // Seconds between shells. The wait is the mortar's own: after `recover` seconds the frame can
    // fire again with whatever else it draws, so a shell is followed up with the rifle.
    fireRate: 1.6,
    recover: 0.35,
    spread: 0,
    swapTime: 0.22,
    // The shell lands this far ahead, or short of the first wall. Its flight takes `flightBase`
    // seconds plus the distance at `shellSpeed` cells a second.
    range: 5.5,
    wallInset: 0.35,
    flightBase: 0.25,
    shellSpeed: 8,
    impactDamage: 6,
    // Only this many patches burn at once; a new one puts the oldest out.
    maxPatches: 3,
    patch: {
      radius: 1.15,
      life: 4,
      interval: 0.5,
      // Hostiles: a share of one rifle shot each second, and their speed while in it.
      burnScale: 0.25,
      slow: 0.7,
      slowFor: 0.4,
      // The frame: what each interval costs it, and its speed while in it.
      frameDamage: 3,
      frameSlow: 0.8,
    },
    fromWave: 6,
    summary: "Slag mortar. Lobs a shell that leaves a burning, slowing patch for a few seconds.",
    drawback: "The patch burns the frame too. The shell is slow and hits for almost nothing.",
    description: "A control armament. It shapes where hostiles can stand; the rifle does the killing.",
    role: "Ground denial.",
    note: "Seal a passage, slow a pack being led around, burn behind a shield. Useless against what is already on top of the frame.",
  };
  LICENCES.mortar = {
    label: "Slag Mortar License",
    description: "Lets the Relay surface the Slag Mortar: a lobbed shell that leaves burning ground.",
    cost: 250,
  };
  // The katana: a weapon for the few things that must die now. Each cut that lands destroys what
  // it lands on and spends one of `edge`; a cut at nothing spends none. Edge comes back slowly,
  // and three times as slowly in hand. Spend the last of it and the blade breaks, leaving its
  // slot empty, unless the Unbreakable Edge is owned. `starter: false` keeps it off the Kit shelf.
  ARMAMENTS.katana = {
    id: "katana",
    label: "Katana",
    family: "armament",
    color: "#ff6a4a",
    fireRate: 0.2,
    spread: 0,
    swapTime: 0.22,
    edge: 4,
    // Seconds for one cut of edge to come back: put away, and in hand.
    regen: 10,
    regenInHand: 30,
    range: 1.4,
    // The frame's speed while the katana is the weapon in hand.
    handSpeed: 1.25,
    fromWave: 8,
    starter: false,
    summary: "Forge katana. Each cut that lands destroys what it lands on, and the frame runs 25% faster with it in hand.",
    drawback: "Four cuts of edge. It comes back slowly, slower still in hand. Spend the last and the blade breaks.",
    description: "A blade for the few hostiles that must die now. The gun beside it does the rest.",
    role: "Executioner.",
    note: "Three cuts, then put it away and let the edge come back: ten seconds a cut put away, thirty in hand. The fourth cut in a row is its last. In hand it is also the fastest way across a room.",
  };
  LICENCES.katana = {
    label: "Katana License",
    description: "Lets the Relay surface the Katana: four cuts that each kill outright, and a blade that breaks if all four are spent.",
    cost: 300,
  };
  // Which Foundry shelf a licence sits on: "directives" for the twists (set below), "armaments"
  // for weapons, and the Licenses shelf for everything else.
  LICENCES.katana.shelf = "armaments";
  LICENCES.unbreakableEdge = {
    label: "Unbreakable Edge",
    description: "The katana has no edge to spend. Every cut kills, none is waited for, and it never breaks.",
    cost: 20000,
    shelf: "armaments",
    needs: "katana",
  };
  const ARMAMENT_COPY = {
    katanaBrokenBanner: "Katana broken",
    edge(left, most) {
      return `Edge ${left}/${most}`;
    },
    katanaBroken: "The katana is spent. Its slot is empty.",
    // On the weapon plate, in place of the edge left, with the Unbreakable Edge.
    unbreakable: "Unbreakable",
    edgeBack(left, most) {
      return `Katana edge ${left} of ${most}.`;
    },
  };

  // Grenades: one belt for both kinds, so every throw is a choice between them. The belt holds
  // `belt` and fills by kills from wave `fromWave` (`primedFromWave` with the Primed Belt): one
  // grenade per `killsPer` kills, and kills a grenade makes do not count. A throw lands `range`
  // cells ahead, or short of the first wall. `gap` is the least time between two throws.
  const GRENADE_RULES = { fromWave: 4, primedFromWave: 1, belt: 2, killsPer: 12, range: 6, wallInset: 0.35, flightBase: 0.3, speed: 9, gap: 0.5 };
  const GRENADES = {
    frag: {
      id: "frag",
      label: "Frag",
      color: "#ff9a3c",
      radius: 1.9,
      // Rifle shots' worth at the centre, falling to `edgeShare` of that at the rim. What it does
      // to the frame is `frameDamage` at the centre, falling off the same way.
      damageScale: 4,
      edgeShare: 0.35,
      frameDamage: 28,
      // How far it throws a hostile at its centre back, in cells, falling off the same way.
      knockback: 0.5,
      role: "Breaks a pack.",
      note: "About four rifle shots at its centre, less toward the rim, and the frame is not spared. Walls stop the blast.",
    },
    shock: {
      id: "shock",
      label: "Shock",
      color: "#9fd4ff",
      radius: 2.6,
      // What it catches crawls at `slow` for `seconds`, and loses a strike it was winding up.
      seconds: 2.5,
      stagger: 0,
      slow: 0.3,
      role: "Stops a pack.",
      note: "No damage. Everything in the blast is dazed for a few seconds and loses the strike it was winding up. The way out of a surround.",
    },
  };
  // The handheld's two small keys (a phone held upright: js/ui/deck.js).
  const DECK_COPY = { swap: "Swap", pause: "Pause", turn: "Turn", view: "View" };
  // The overhead view's words outside the Foundry: its best score on the start screen.
  const VIEW_COPY = { bestLabel: "Best // Relay" };

  const GRENADE_COPY = {
    beltLabel: "Belt",
    groupTitle: "Grenades",
    groupNote: "One belt of two, shared by both kinds and refilled by kills from wave 4, or from the first wave with the Primed Belt.",
    hint: "This grenade has not yet been thrown.",
    earned: "Belt: one grenade ready.",
  };
  LICENCES.grenades = {
    label: "Grenade Belt",
    description: "A belt of two grenades, refilled by kills from wave 4. Frag breaks a pack; shock stops one.",
    cost: 320,
  };
  LICENCES.primedBelt = {
    label: "Primed Belt",
    description: "The belt fills by kills from the first wave, not the fourth.",
    cost: 600,
    needs: "grenades",
  };
  // A licence with `needs` cannot be bought until that licence is held.
  // A bought licence or calibration can be switched off and on again in the Foundry, between
  // descents.
  const LICENCE_COPY = {
    needs(label) {
      return `Needs ${label}.`;
    },
    fromWave(wave) {
      return `Opens once a descent reaches wave ${wave}.`;
    },
    owned: "Owned",
    on: "On",
    off: "Off",
    switched(label, on) {
      return on ? `${label} is on.` : `${label} is off. It stays out of your runs until you switch it back on.`;
    },
  };
  // Hostiles (sim/hostiles.js). None of it exists with sim.v3.classic on.
  //
  // Three chassis of v1's behave a little differently. A Seeder's pod slows a hostile standing in
  // it as it slows the frame (`podWake` is how long the slow outlasts its last step in one). A
  // Spitter killed while it winds up bursts: hostiles within `cookOff.radius` of it are dazed. And
  // a dazed Bulwark cannot brace, which needs no number.
  const HOSTILE_RULES = {
    podWake: 0.1,
    cookOff: { radius: 1.3, seconds: 1.6, stagger: 1, slow: 0.3 },
  };
  // Elite modifiers beside v1's three, shaped as v1's are (data/enemies.js). From `fromWave`, an
  // elite whose chassis is one of `carriers` takes the modifier in place of the one it drew, with
  // ELITE_RULES.chance; a wave has no more elites than v1 gives it. What they set on a hostile:
  //   steady   it cannot be dazed, staggered or knocked back
  //   splits   the chassis cast in where it stood when it dies, ELITE_RULES.splitCastIn later
  const ELITE_RULES = { chance: 0.3, splitCastIn: 0.8 };
  const ELITES = {
    siegebound: {
      label: "Siegebound",
      accent: "#f1ead8",
      fromWave: 9,
      carriers: ["brute", "bulwark", "seeder"],
      apply(enemy) {
        enemy.steady = true;
        enemy.speed *= 0.88;
      },
    },
    splitfeed: {
      label: "Splitfeed",
      accent: "#b9ff5a",
      fromWave: 17,
      carriers: ["brute", "spitter", "skulker"],
      apply(enemy) {
        enemy.splits = "scout";
      },
    },
  };
  // Chassis beside v1's seven, shaped as v1's archetypes are (data/enemies.js) so that the same
  // code builds them. They join a wave by `schedule`, after v1 has drawn its roster: [from wave,
  // how many], the last that applies.
  const HOSTILES = {
    arrestor: {
      label: "Arrestor",
      role: "control",
      behavior: "ring_thrower",
      color: "#5470ff",
      health: 58,
      speed: 1.5,
      damage: 0,
      // Read as the wind-up of its throw, and as the pause before a ranged chassis may strike again.
      attackRange: 6,
      attackWindup: 1.2,
      attackRecovery: 6,
      projectileTelegraph: 1.2,
      size: 0.26,
      threatCost: 2.6,
      reward: 70,
      points: 4,
      ranged: true,
      introWave: 12,
      specialist: true,
      eliteMods: [],
      schedule: [[12, 1], [21, 2]],
    },
    // The Sighter and the Shade, as the Ram and the Mite, join a wave only in their formation's lead.
    sighter: {
      label: "Sighter",
      role: "ranged",
      behavior: "line_marksman",
      color: "#ff4f8b",
      health: 46,
      speed: 1.5,
      damage: 14,
      attackRange: 12,
      attackWindup: 1.4,
      attackRecovery: 3.5,
      projectileTelegraph: 1.4,
      size: 0.25,
      threatCost: 2.4,
      reward: 72,
      points: 4,
      ranged: true,
      introWave: 11,
      specialist: true,
      eliteMods: ["armored"],
      schedule: [],
    },
    shade: {
      label: "Shade",
      role: "flanker",
      behavior: "unseen_stalker",
      color: "#b7a6ff",
      health: 64,
      // Neither of its speeds rises with the wave.
      flatSpeed: true,
      speed: 3.2,
      damage: 15,
      attackRange: 0.98,
      attackWindup: 0.45,
      attackRecovery: 0.7,
      size: 0.24,
      threatCost: 2.3,
      reward: 70,
      points: 4,
      ranged: false,
      introWave: 14,
      specialist: true,
      eliteMods: [],
      schedule: [],
    },
    // The Ram and the Mite join a wave only as the lead of their formation (FORMATIONS).
    ram: {
      label: "Ram",
      role: "frontline",
      behavior: "line_charger",
      color: "#ffd23f",
      health: 105,
      speed: 1.35,
      damage: 20,
      // How far off it will plant, the plant itself, and the pause after a run.
      attackRange: 9,
      attackWindup: 0.9,
      attackRecovery: 1.4,
      size: 0.32,
      threatCost: 2.8,
      reward: 80,
      points: 4,
      ranged: false,
      introWave: 7,
      specialist: false,
      eliteMods: ["armored"],
      schedule: [],
    },
    mite: {
      label: "Mite",
      role: "swarm",
      behavior: "melee_chaser",
      color: "#9dff6b",
      health: 12,
      // Its health does not rise with the wave: one rifle shot always kills one.
      flatHealth: true,
      speed: 2.7,
      damage: 4,
      attackRange: 0.8,
      attackWindup: 0.25,
      attackRecovery: 0.4,
      size: 0.13,
      threatCost: 0.37,
      reward: 8,
      points: 0,
      ranged: false,
      introWave: 9,
      specialist: false,
      eliteMods: [],
      schedule: [],
    },
  };
  // The Sighter keeps between `near` and `far` cells off with a line of sight and paints a beam on
  // the frame for its wind-up. Its aim follows the frame until `lock` seconds before it fires, and
  // is then fixed; the beam hits at once along that line, at any range, whatever stands within
  // `width` of it. Out of its sight for `sightGrace`, hurt for `stopShare` of its health, or
  // dazed, it does not fire.
  const SIGHTER_RULES = { near: 7, far: 12, lock: 0.25, width: 0.14, sightGrace: 0.3, stopShare: 0.25, flash: 0.14 };
  // The Shade moves at its own speed while the frame cannot see it, and at `watched` cells a
  // second while it is in the frame's view with nothing between them. It says so every `stir`
  // seconds while it moves unseen within `heard` cells.
  const SHADE_RULES = { watched: 0.5, stir: 0.9, heard: 9 };
  // The Ram: with a straight way to the frame within its attackRange it plants (its wind-up) and
  // the line it will run is fixed there and then. It then runs that line at `speed` for up to
  // `run` cells. Hurt for `stopShare` of its health while planted, or dazed, it does not run. A
  // wall stuns it (`stun`); the frame is struck and thrown `shove` cells along the line; a
  // hostile in its way is knocked down (`knock`).
  const RAM_RULES = {
    run: 10, speed: 7.5, stopShare: 0.25, shove: 1,
    stun: { seconds: 1.8, stagger: 1.8, slow: 0.3 },
    knock: { seconds: 1.6, stagger: 1, slow: 0.3 },
  };
  // The view: the eye's height off the floor. The view cannot look down, and its field is as
  // tall as constants.HALF_FOV makes it on a 16:9 screen, so within a cell of the frame nothing
  // lower than a shin is on screen. A chassis that strikes from close has its body in the band the
  // view does show at its reach (tests/models.test.js); that is why a Mite flies.
  const VIEW_RULES = { eye: 0.6 };
  // Mites are cast in clutches of `clutch`, each clutch landing together within `spread` cells.
  // Every `marksEvery`th pays a mark, `killShare` of one counts toward a grenade, and none carries
  // a field tool.
  const MITE_RULES = { clutch: 6, spread: 1.6, marksEvery: 2, killShare: 1 / 3 };
  // The Arrestor holds the frame in a ring. It keeps between `near` and `far` cells off with a
  // line of sight. Its throw (the archetype's wind-up) closes a ring from `throwRadius` to
  // `radius` around the frame, following it. The throw fails if the frame is out of its sight for
  // `sightGrace`, if it is hurt for `stopShare` of its health, or if it is dazed or killed; it
  // then waits out its recovery. A ring that closes holds the frame inside it for `hold` seconds,
  // and the frame cannot be ringed again for `immunity` after any ring ends. Killed while it
  // holds, the Arrestor's ring dazes the hostiles inside it (`discharge`).
  const ARRESTOR_RULES = {
    near: 5, far: 7, throwRadius: 3, radius: 2, hold: 4, immunity: 3, stopShare: 0.25, sightGrace: 0.2,
    // The wall is heard no oftener than this while the frame leans on it.
    pressEvery: 0.3,
    discharge: { seconds: 2.5, stagger: 0.8, slow: 0.3 },
  };
  // The Archive's file on each chassis of V3's, as v1's ENEMY_WIKI has them, and the line V3 adds
  // to the file of a chassis it changed.
  const HOSTILE_WIKI = {
    arrestor: {
      summary: "Control unit. It strikes nothing. It throws a ring of light round the frame and holds it there for the rest.",
      counter: "Break its line of sight or hurt it while the ring closes. Kill it while it holds and the ring turns on whatever followed you in.",
    },
    sighter: {
      summary: "Marksman. It keeps its distance, paints a beam on the frame, and the beam lands the moment it fires, at any range.",
      counter: "Leave its line of sight, or step across the beam in the last instant. Hurt it while it aims and it does not fire. Open floor is where it wants you.",
    },
    shade: {
      summary: "Stalker. Faster than the frame while unseen. Looked at, it all but stops.",
      counter: "Keep it in view and kill it where it stands. Put a wall at your back when there are two.",
    },
    ram: {
      summary: "Line breaker. It plants, marks the line it will run, and runs it to the wall, through whatever stands on it.",
      counter: "Step off the line and it stuns itself on the wall. Hurt it while it is planted and it does not run. Never meet one in a passage.",
    },
    mite: {
      summary: "Swarm unit. Cast in clutches of six, on the wing at the height of the frame's eye. Each dies to one shot and there is always another.",
      counter: "Spread, a blast, or a passage that lines them up. A rifle alone is one shot behind.",
    },
  };
  const HOSTILE_NOTES = {
    spitter: "Killed while it winds up, its cast goes off in the lance and dazes whatever stands beside it.",
    bulwark: "Dazed, it cannot hold its brace. A shock, or its Relay's death, opens the front.",
    seeder: "Its pod slows whatever stands in it, its own side included. A pack can be led through one.",
  };
  const HOSTILE_COPY = {
    neverElite: "Never elite.",
    hint(wave) {
      return `Not yet met. It is first cast at wave ${wave}.`;
    },
    elitesTitle: "Elite Modifiers",
    elitesNote(wave) {
      return `From wave ${wave} the Relay marks some of a wave as elite. Each elite carries one of these.`;
    },
    eliteMeta(wave, carriers) {
      return `From wave ${wave} • ${carriers.join(", ")}`;
    },
    elites: {
      frenzied: "Winds up and recovers faster, and moves a little quicker.",
      armored: "A fifth more integrity, on a larger body.",
      burstfire: "Looses two casts in a volley, each a little slower, and rests longer after.",
      siegebound: "Cannot be dazed, staggered or thrown back. It pays for that in pace.",
      splitfeed: "Carries a Scout. When it dies the Scout is cast in where it stood, a moment later.",
    },
    eliteHint: "The Relay has not yet marked a hostile with this.",
    ringClosed: "The ring has closed. You are held.",
    ringFailed: "The throw is broken.",
    ringDischarged(count) {
      return `Ring discharged. ${count} ${count === 1 ? "hostile" : "hostiles"} dazed.`;
    },
    cookOff(count) {
      return `Cast cooked off. ${count} ${count === 1 ? "hostile" : "hostiles"} dazed.`;
    },
  };
  // Any chassis, v1's or V3's.
  function getChassis(type) {
    const chassis = RC.data.enemies.ENEMY_ARCHETYPES[type] || HOSTILES[type];
    if (!chassis) {
      throw new Error(`There is no chassis "${type}".`);
    }
    return chassis;
  }

  LICENCES.openRack = {
    label: "Open Rack",
    description: "Lets a descent begin with a weapon other than the rifle. Set it on the Kit shelf.",
    cost: 1500,
  };
  // The overhead view (OVERHEAD_RULES; sim/views.js), sold mid-way up the shelf.
  LICENCES.relaySight = {
    label: "Relay Sight",
    description: "The descent seen from above, as the Relay sees it. Switch between the frame's eye and the Relay's at any moment: C, or View on a phone. The frame cannot fire while the view changes.",
    cost: 1500,
  };
  // Last on its shelf: it sells nothing for a descent, only the Archive's file of test codes.
  LICENCES.fortyTwo = {
    label: "42",
    description: "The answer. The Archive files the questions under Overrides.",
    cost: 42424,
  };
  LICENCES.mortar.shelf = "armaments";
  LICENCES.lance = {
    shelf: "armaments",
    label: "Lance License",
    description: "Lets the Relay surface the Lance: a wound-up shot that runs a whole lane.",
    cost: 250,
  };

  // Seals: a harder descent, chosen in the Foundry before it begins. A seal raises the threat every
  // wave is built from and what every kill pays. The first opens when any run reaches
  // SEAL_RULES.openWave; each one after opens when a run under the one before reaches it.
  const SEAL_RULES = { openWave: 8 };
  const SEALS = [
    // More threat is already more hostiles to strip marks from, so the bonus per kill is small.
    { label: "Seal I", threat: 0.15, marks: 0.1 },
    { label: "Seal II", threat: 0.3, marks: 0.2 },
    { label: "Seal III", threat: 0.5, marks: 0.35 },
  ];
  const SEAL_COPY = {
    none: "Unsealed",
    noneTerms: "The descent as the Relay first cast it.",
    terms(seal) {
      return `+${Math.round(seal.threat * 100)}% threat in every wave. +${Math.round(seal.marks * 100)}% marks from every kill.`;
    },
    locked(wave, under) {
      return under ? `Reach wave ${wave} under ${under} to break it.` : `Reach wave ${wave} to break it.`;
    },
    set: "Set",
    active: "Active",
    sealed: "Sealed",
    chosen(label) {
      return `${label} set. The next descent runs under it.`;
    },
    cleared: "Seal lifted. The next descent runs as first cast.",
    broken(label) {
      return `${label} broken`;
    },
    statLabel: "Seal",
  };

  // Entries: a descent may begin at the wave a district opens instead of at wave 1. An entry can
  // be bought once the save has reached `lead` waves past it (by then that district is open to
  // its last cell). A descent begun at one passes the waves before it unfought and unpaid, and
  // opens with `refits` refits, one after another: the first ones carry no wager or directive,
  // the last is the refit before its first wave.
  const START_RULES = { lead: 5, refits: 3 };
  const START_COSTS = { quenchHall: 400, slagDeep: 800, synodVault: 1400 };
  const ENTRY_COPY = {
    first: "Wave 1. Every wave fought, every refit earned.",
    terms(wave, refits) {
      return `Wave ${wave}. The waves before it are passed unfought and unpaid. ${refits} refits stand in for theirs.`;
    },
    locked(wave) {
      return `Reach wave ${wave} to open it.`;
    },
    set: "Set",
    active: "Active",
    bought(label) {
      return `${label} stamped. Set it to begin there.`;
    },
    chosen(label, wave) {
      return `${label} set. The next descent begins at wave ${wave}.`;
    },
    // On the refit screen, while a descent begun deep is still arriving.
    refit(number, of, wave) {
      return `Arrival refit ${number} of ${of}. Wave ${wave} follows the last.`;
    },
    statLabel: "Entry",
    statValue(wave) {
      return `Wave ${wave}`;
    },
  };
  const STARTS = DISTRICTS.filter((district) => district.wave).map((district) => {
    if (!START_COSTS[district.id]) {
      throw new Error(`The entry at ${district.label} has no cost.`);
    }
    return { wave: district.wave, label: district.label, licence: `start:${district.id}` };
  });
  for (const start of STARTS) {
    LICENCES[start.licence] = {
      shelf: "entry",
      label: `${start.label} Entry`,
      description: ENTRY_COPY.terms(start.wave, START_RULES.refits),
      cost: START_COSTS[start.licence.slice("start:".length)],
    };
  }

  // The Foundry's shelves, in order. One is in view at a time.
  const FOUNDRY_SHELVES = [
    { id: "calibrations", label: "Calibrations", note: "What the frame is before a descent begins." },
    { id: "directives", label: "Directives", note: "Rules the Relay may change for a wave, from wave 7. A harder wave that pays more." },
    { id: "licences", label: "Licenses", note: "What the Relay may put in front of the frame on later descents." },
    { id: "armaments", label: "Armaments", note: "Weapons the Relay may surface at a refit, and what makes them better." },
    { id: "kit", label: "Kit", note: "The weapon a descent begins with. The frame holds two; the second is found at a refit." },
    { id: "entry", label: "Entry", note: "The wave a descent begins at. Deeper is sooner, and poorer." },
    { id: "seals", label: "Seals", note: "A harder descent, chosen before it begins. The Relay sends more and pays more." },
  ];
  const FOUNDRY_COPY = {
    bought(label) {
      return `${label} stamped. The Relay may issue it on later descents.`;
    },
    // The marks a purchase took, shown falling away under the total.
    spent(marks) {
      return `\u2212${marks}`;
    },
  };

  // The Archive's V3 cards. An entry with a record shows as an outline until the player has met it.
  const ARCHIVE_COPY = {
    unknownTitle: "Unrecorded",
    districtsTitle: "Districts",
    directivesTitle: "Relay Directives",
    directivesNote: "From wave 7 the Relay changes a rule on most waves, never three running. From wave 15 it is every wave, sometimes two.",
    wagersTitle: "Wagers",
    wagersNote: "Offered beside a refit now and then. Taking one never costs the module pick.",
    ritesTitle: "Refit Rites",
    opensAt(wave) {
      return wave ? `Opens at wave ${wave}` : "Where every descent begins";
    },
    directiveMeta: "Directive",
    wagerMeta: "Wager",
    hints: {
      district(wave) {
        return `Not yet reached. It opens at wave ${wave}.`;
      },
      twist: "The Relay has not yet issued this directive.",
      wager: "This wager has not yet been taken.",
      weapon: "This armament has not yet been rigged.",
    },
    districts: {
      foundry: {
        lead: "Narrow halls, small rooms, short sight. Every descent is cast here first.",
        note: "Corners and arm's length. Nothing has far to come.",
      },
      quenchHall: {
        lead: "The cooling floor: one open hall under teal light, studded with pillars.",
        note: "Long lines and little cover. Hostiles close from every side at once.",
      },
      slagDeep: {
        lead: "A lake of slag under black glass. Dry platforms, and narrow causeways between them.",
        note: "Slag slows whatever wades it and burns the frame. Hold a platform and hostiles come to you slowly; leave it and you pay to cross.",
      },
      synodVault: {
        lead: "Bone-white stone under gold light. A ring, four spokes, and one chamber at the heart.",
        note: "Nowhere has its back to a wall. Pressure comes round the ring and down the spokes together.",
      },
    },
    front: "Once the map has grown past the Foundry, the Relay casts each wave in around the frame, wherever it stands. From wave 8 it builds annexes onto ground that is fully open; past twenty-four of them it recasts one each wave instead.",
    seals: {
      title: "Seals",
      lead: "A seal is set in the Foundry before a descent. Under it the Relay sends more in every wave and every kill pays more.",
      note: "The first breaks when a descent reaches wave 8. Each one after breaks when a descent under the one before reaches it.",
    },
    tempering: {
      title: "Tempering",
      lead: "At the refits after waves 5, 10 and 15 a seated module can be tempered in place of taking a new one.",
      note: "A tempered module gives more and takes more. Twice at most for one module; three temperings in a descent. Replacing the module loses its temper.",
    },
    firstMet(labels) {
      return `First recorded: ${labels.join(", ")}.`;
    },
  };

  // V3's sound effects, in the shape of v1's library plus `pitch`: the random spread per play, as
  // a fraction either side of the file's own pitch. The files are made by tools/synth-sfx.js.
  const SOUNDS = {
    frameDeath: { src: "assets/audio/v3/frame_death.wav", volume: 0.7, poolSize: 1, pitch: 0 },
    frameDerez: { src: "assets/audio/v3/frame_derez.wav", volume: 0.5, poolSize: 1, pitch: 0 },
    frameCast: { src: "assets/audio/v3/frame_cast.wav", volume: 0.42, poolSize: 1, pitch: 0 },
    frameCastShort: { src: "assets/audio/v3/frame_cast_short.wav", volume: 0.32, poolSize: 1, pitch: 0 },
    // The frame's own body under a heavy blow, in three takes (js/audio/audio.js, MIX.strain).
    frameStrain1: { src: "assets/audio/v3/frame_strain_1.wav", volume: 0.6, poolSize: 1, pitch: 0.04 },
    frameStrain2: { src: "assets/audio/v3/frame_strain_2.wav", volume: 0.6, poolSize: 1, pitch: 0.04 },
    frameStrain3: { src: "assets/audio/v3/frame_strain_3.wav", volume: 0.6, poolSize: 1, pitch: 0.04 },
    // The menus' own, one for each kind of answer: the cursor moved by a key or a stick, a
    // choice made, a step back, something bought, a press that cannot do what it asks. The
    // refusal is the quietest of the four a press can make.
    uiMove: { src: "assets/audio/v3/ui_move.wav", volume: 0.3, poolSize: 3, pitch: 0.03, cooldownMs: 45 },
    uiConfirm: { src: "assets/audio/v3/ui_confirm.wav", volume: 0.4, poolSize: 3, pitch: 0.02, cooldownMs: 30 },
    uiBack: { src: "assets/audio/v3/ui_back.wav", volume: 0.34, poolSize: 2, pitch: 0.02, cooldownMs: 30 },
    uiPurchase: { src: "assets/audio/v3/ui_purchase.wav", volume: 0.38, poolSize: 2, pitch: 0 },
    uiRefuse: { src: "assets/audio/v3/ui_refuse.wav", volume: 0.24, poolSize: 2, pitch: 0, cooldownMs: 120 },
    lanceCharge: { src: "assets/audio/v3/lance_charge.wav", volume: 0.42, poolSize: 2, pitch: 0.02 },
    lanceShot: { src: "assets/audio/v3/lance_shot.wav", volume: 0.62, poolSize: 2, pitch: 0.03 },
    mortarShot: { src: "assets/audio/v3/mortar_shot.wav", volume: 0.6, poolSize: 2, pitch: 0.04 },
    mortarLand: { src: "assets/audio/v3/mortar_land.wav", volume: 0.55, poolSize: 3, pitch: 0.06 },
    grenadeThrow: { src: "assets/audio/v3/grenade_throw.wav", volume: 0.4, poolSize: 2, pitch: 0.06 },
    fragBurst: { src: "assets/audio/v3/frag_burst.wav", volume: 0.7, poolSize: 2, pitch: 0.05 },
    shockBurst: { src: "assets/audio/v3/shock_burst.wav", volume: 0.6, poolSize: 2, pitch: 0.05 },
    katanaBreak: { src: "assets/audio/v3/katana_break.wav", volume: 0.7, poolSize: 1, pitch: 0.02 },
    hunterAlert: { src: "assets/audio/v3/hunter_alert.wav", volume: 0.6, poolSize: 1, pitch: 0 },
    relayBreak: { src: "assets/audio/v3/relay_break.wav", volume: 0.55, poolSize: 2, pitch: 0.04 },
    ringThrow: { src: "assets/audio/v3/ring_throw.wav", volume: 0.5, poolSize: 2, pitch: 0 },
    ringClose: { src: "assets/audio/v3/ring_close.wav", volume: 0.65, poolSize: 1, pitch: 0 },
    ringEnd: { src: "assets/audio/v3/ring_end.wav", volume: 0.5, poolSize: 1, pitch: 0 },
    ringFail: { src: "assets/audio/v3/ring_fail.wav", volume: 0.5, poolSize: 2, pitch: 0.03 },
    ringDischarge: { src: "assets/audio/v3/ring_discharge.wav", volume: 0.65, poolSize: 1, pitch: 0 },
    ringPress: { src: "assets/audio/v3/ring_press.wav", volume: 0.3, poolSize: 2, pitch: 0.05 },
    cookOff: { src: "assets/audio/v3/cook_off.wav", volume: 0.55, poolSize: 2, pitch: 0.05 },
    ramPlant: { src: "assets/audio/v3/ram_plant.wav", volume: 0.5, poolSize: 3, pitch: 0.03 },
    ramRun: { src: "assets/audio/v3/ram_run.wav", volume: 0.55, poolSize: 3, pitch: 0.03 },
    ramCrash: { src: "assets/audio/v3/ram_crash.wav", volume: 0.65, poolSize: 3, pitch: 0.04 },
    sighterAim: { src: "assets/audio/v3/sighter_aim.wav", volume: 0.45, poolSize: 3, pitch: 0.02 },
    sighterShot: { src: "assets/audio/v3/sighter_shot.wav", volume: 0.65, poolSize: 3, pitch: 0.04 },
    shadeStir: { src: "assets/audio/v3/shade_stir.wav", volume: 0.4, poolSize: 3, pitch: 0.08 },
    // A shot stopped by a braced shield, in place of the hit's own sound.
    bracedHit: { src: "assets/audio/v3/braced_hit.wav", volume: 0.5, poolSize: 3, pitch: 0.04, cooldownMs: 30 },
    // A hostile's call (CALL_RULES).
    callScout: { src: "assets/audio/v3/call_scout.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callBrute: { src: "assets/audio/v3/call_brute.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callSpitter: { src: "assets/audio/v3/call_spitter.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callSkulker: { src: "assets/audio/v3/call_skulker.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callRelay: { src: "assets/audio/v3/call_relay.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callBulwark: { src: "assets/audio/v3/call_bulwark.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callSeeder: { src: "assets/audio/v3/call_seeder.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callRam: { src: "assets/audio/v3/call_ram.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    callSighter: { src: "assets/audio/v3/call_sighter.wav", volume: 0.3, poolSize: 1, pitch: 0.03 },
    callArrestor: { src: "assets/audio/v3/call_arrestor.wav", volume: 0.36, poolSize: 1, pitch: 0.03 },
    // A wind-up heard: the blow falls where each file's strain ends (js/audio/audio.js, MIX.windUps).
    windUpBrute: { src: "assets/audio/v3/windup_brute.wav", volume: 0.57, poolSize: 3, pitch: 0.02 },
    windUpBulwark: { src: "assets/audio/v3/windup_bulwark.wav", volume: 0.6, poolSize: 3, pitch: 0.02 },
    windUpSkulker: { src: "assets/audio/v3/windup_skulker.wav", volume: 0.62, poolSize: 3, pitch: 0.02 },
    windUpShade: { src: "assets/audio/v3/windup_shade.wav", volume: 0.41, poolSize: 3, pitch: 0.02 },
  };

  // The frame's death as it is heard, in seconds from the killing hit. The picture's side of the
  // same moment is timed in js/ui/death.js.
  const DEATH_SOUND = {
    derezDelay: 0.12,
    // The music does not fade: it drops in pitch and winds down like a machine losing power.
    windDown: 0.9,
    windDownRate: 0.32,
  };

  // Test codes, typed during a run like v1's "boomstick" (data/cheats.js, which the tests pin).
  // Same shape as v1's. The typed buffer is as long as v1's longest code, so none here is longer.
  // The Kit shelf.
  const KIT_COPY = {
    starting: "Starting",
    set: "Set",
    chosen(label) {
      return `${label} set. The next descent begins with it.`;
    },
  };
  const CHEAT_COPY = {
    overhead: "Overhead view",
    overheadStatus: "Seen from overhead. C, or View on a phone, switches the view.",
    eye: "Frame view",
    eyeStatus: "Back behind the frame's eyes.",
    override(label) {
      return `${label} override`;
    },
    rigged(label) {
      return `${label} rigged in the second slot.`;
    },
    hostile(label) {
      return `${label} cast in`;
    },
    hostileStatus(label) {
      return `One ${label} joins the wave.`;
    },
    clutch: "Mite clutch",
    clutchStatus: "One clutch of Mites joins the wave.",
    formationStatus(label) {
      return `The next wave is cast in the ${label} formation.`;
    },
    tutorial: "Tutorial reset",
    tutorialStatus: "Every first-time note and prompt will show again.",
    marks: "Marks override",
    marksStatus(marks) {
      return `${marks} marks added.`;
    },
    // The Archive's file of codes, which the licence "42" opens.
    archiveTitle: "Overrides",
    archiveNote: "Typed during a descent, letter by letter. Pause first to keep the frame still while you type. On a phone: the code line on the pause hold. A descent a code has touched sets no best score and no deepest wave.",
    archiveMeta: "Override code",
    // v1's own code, whose table is not V3's to add to.
    boomstick: "Rigs the shotgun and puts it in hand.",
    unbreakable: "Frame unbreakable",
    unbreakableStatus: "Nothing can break the frame. Type the code again to lift it.",
    mortal: "Frame mortal",
    mortalStatus: "The frame can break again.",
    tagKind: "Override",
    tag: "Unbreakable",
    unlocked: "Foundry override",
    unlockedStatus: "Every calibration, license, seal and record is open.",
    belt: "Belt override",
    beltStatus: "The belt is full and does not empty for this descent.",
    rapid: "Rapid fire",
    rapidStatus(times) {
      return `Every weapon cycles ${times} times as fast. Type the code again to lift it.`;
    },
    rapidLifted: "Chamber as built",
    rapidLiftedStatus: "Every weapon cycles as it was built to.",
    rapidTag: "Rapid fire",
    plot: "Plot override",
    plotStatus: "The whole map is charted. Type the code again to lift it.",
    plotLifted: "Plot as walked",
    plotLiftedStatus: "The map shows only where the frame has walked.",
    plotTag: "Full plot",
    demoStatus: "A new descent: every wave is cast from the four new chassis alone.",
    waveStatus(wave) {
      return `A new descent, begun at wave ${wave}.`;
    },
    noWave: "A descent begins at wave 01 or deeper.",
    purged: "Wave purged",
    purgedStatus: "Every hostile in the wave is down.",
    wiped: "Save wiped",
    wipedStatus: "Marks, calibrations, licenses, seals, records and bests are gone.",
  };

  // Puts an armament in the frame's second slot, in place of whatever is there. What is in hand
  // stays in hand, unless it was the weapon replaced.
  function forceArmament(sim, weaponId) {
    const { state } = sim;
    const weapon = ARMAMENTS[weaponId];
    sim.rigArmament(weaponId, state.weaponInventory[1]);
    sim.emit("sfx", { soundId: "pickupCollect" });
    state.armament.windUp = null;
    state.armament.mortarReadyAt = 0;
    sim.emit("banner", { text: CHEAT_COPY.override(weapon.label) });
    sim.emit("status", { text: CHEAT_COPY.rigged(weapon.label) });
    sim.emit("burst", {
      x: state.player.x + Math.cos(state.player.angle) * 0.7,
      y: state.player.y + Math.sin(state.player.angle) * 0.7,
      color: weapon.color,
      count: 10,
    });
  }

  // `note` is what the Archive's file of codes says of each. A code with `digits` is typed as its
  // letters and then that many digits ("warp07"), which apply() is given as a number.
  const CHEAT_MARKS = 99999;
  // What the "rapidfire" code does to every weapon's cycle time.
  // The overhead view: the same descent seen from a lens that hangs over the frame, behind a
  // code (SETTINGS_ISO_PLAN.md). The lens is `distance` cells from the frame, `pitch` above the
  // floor, looking along `yaw` (the sim's angle, 0 being +x: so the floor's tiles are diamonds)
  // through a lens `fov` tall, which is long enough to flatten the picture.
  const OVERHEAD_RULES = {
    pitch: (38 * Math.PI) / 180,
    yaw: (135 * Math.PI) / 180,
    distance: 17,
    fov: (20 * Math.PI) / 180,
    // The height above the floor the lens is aimed at, the cursor aims on, and the wall cut is
    // centred on: about the frame's chest.
    aimHeight: 0.55,
    // Fog is measured from the frame and is thin: the room stays lit, a big arena's far side dims.
    fogDensity: 0.02,
    voidColor: [0.012, 0.01, 0.016],
    chromatic: 0.003,
    // Walls between the lens and the frame are cut open in a circle this many pixels across its
    // radius, on a picture 720 tall. In a corridor the cut is carried along the run of floor the
    // frame stands in, up to `reach` cells each way, opening and closing at `ease` a second.
    cutRadius: 120,
    run: { reach: 7, ease: 7 },
    // The lens looks at a point this many cells down the picture from the frame.
    drop: 1,
    // A hostile a wall hides shows through it as a line round its shape, `line` cells wide, when
    // it is within `near` cells of the frame (at `faint` of the line's full strength), or winding
    // up or carrying out an attack (at full). What it has sent at the frame shows the same way.
    // `fade`: seconds to come and go. `spared`: hostiles the nearness rule leaves hidden.
    // `lines`: how strongly the line of an attack, and of the frame's own aim, shows through a wall.
    ghost: { near: 3, fade: 0.2, line: 0.028, color: [1, 0.09, 0.06], faint: 0.55, spared: ["shade"], lines: 0.7 },
    // A Sighter's line is drawn this many times wider than first person draws it, which is 2 to
    // 3 pixels from here. While it aims, a ring in its colour closes on the frame from the first
    // of these radii to the second, and thickens at the lock.
    sight: { wide: 3.2, ring: [1.1, 0.55] },
    // A strike with at least `slow` seconds of wind-up can be walked out of, so its ring closes
    // on where the strike will land: the hostile's reach and the `slack` the sim allows it
    // (sim/enemies.js, resolveEnemyAttack). A faster strike keeps the small ring round its body:
    // there is no walking out of it, and a ring would promise there was.
    strike: { slow: 0.4, slack: 0.12 },
    // A hostile attacking from beyond the picture's edge is pointed at by a chevron on the floor,
    // `at` cells from the frame and `size` cells long, in its attack's colour.
    pointer: { at: 1.05, size: 0.24, width: 0.04 },
    // A lobbed weapon (a grenade, a mortar shell) aimed with a cursor lands at the cursor's
    // distance, between `least` cells and the weapon's own range. Without a cursor it lands at
    // its range, as in the frame's own view.
    lob: { least: 2 },
    // A blade's swing shows the sector it tests, at its reach, for this many seconds.
    reach: { time: 0.2, width: 0.03 },
    // Switching the view takes `time` seconds, in which the lens travels between the frame's eye
    // and its place overhead. The weapon first person holds up to the lens is never drawn on the
    // way: it is fixed to the lens, and would make the frame seem to fly. The figure is drawn
    // once the lens is `clear` of the way out, by which it is above the figure's head (inside
    // it there is nothing to see). `ahead`: how far in front of the eye the lens looks at the
    // start of the way out, in cells.
    switch: { time: 0.5, clear: 0.03, ahead: 3 },
    // The line of the frame's aim: dashes `dash` cells long and `gap` apart, starting `from` cells
    // ahead of it at `height`, running to the first wall, to the weapon's reach, or `length` at
    // most. It dims over `fade` cells to `faint` of its `glow`. A weapon whose shots scatter by
    // more than `cone` radians to a side shows the two edges of the scatter and no middle line.
    // Past the first hostile a shot would stop at, the line is at `spent` of what it would be.
    // While the lance winds up, two guides close on the line from `guide` radians to each side.
    aim: { from: 0.8, dash: 0.16, gap: 0.13, width: 0.014, glow: 1.1, fade: 6, faint: 0.3, height: 0.5, cone: 0.03, length: 12, spent: 0.35, guide: 0.2 },
  };

  const CHEAT_CYCLE = 0.25;
  const CHEATS = [
    { sequence: "lance", note: "Rigs the Lance in the second slot.", apply: (sim) => forceArmament(sim, "lance") },
    { sequence: "mortar", note: "Rigs the Slag Mortar in the second slot.", apply: (sim) => forceArmament(sim, "mortar") },
    { sequence: "katana", note: "Rigs the Katana in the second slot.", apply: (sim) => forceArmament(sim, "katana") },
    {
      sequence: "payday",
      note: "Adds 99,999 marks.",
      apply(sim) {
        sim.state.bankedPoints += CHEAT_MARKS;
        sim.saveMetaProgress();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.marks });
        sim.emit("status", { text: CHEAT_COPY.marksStatus(CHEAT_MARKS) });
      },
    },
    {
      // Typed again, it is lifted. It ends with the run.
      sequence: "ironframe",
      note: "Nothing can break the frame. Typed again, it is lifted. It ends with the descent.",
      apply(sim) {
        const { state } = sim;
        state.invincible = !state.invincible;
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: state.invincible ? CHEAT_COPY.unbreakable : CHEAT_COPY.mortal });
        sim.emit("status", { text: state.invincible ? CHEAT_COPY.unbreakableStatus : CHEAT_COPY.mortalStatus });
      },
    },
    {
      // Typed again, it is lifted. It ends with the run.
      sequence: "rapidfire",
      note: `Every weapon cycles ${1 / CHEAT_CYCLE} times as fast. Typed again, it is lifted. It ends with the descent.`,
      apply(sim) {
        const { state } = sim;
        state.rapidFire = !state.rapidFire;
        sim.recomputePlayerStats();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: state.rapidFire ? CHEAT_COPY.rapid : CHEAT_COPY.rapidLifted });
        sim.emit("status", { text: state.rapidFire ? CHEAT_COPY.rapidStatus(1 / CHEAT_CYCLE) : CHEAT_COPY.rapidLiftedStatus });
      },
    },
    {
      // The view without the licence for it (Relay Sight): it switches the view, and opens the
      // switch itself (C, the View key) until the page is loaded again. Nothing of it is kept.
      sequence: "overhead",
      note: "The descent seen from overhead, with or without the Relay Sight license. From then on C, or View on a phone, switches the view, until the page is loaded again.",
      apply(sim) {
        const overhead = !sim.overhead;
        sim.v3.viewOpened = true;
        if (!sim.switchView()) {
          return;
        }
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: overhead ? CHEAT_COPY.overhead : CHEAT_COPY.eye });
        sim.emit("status", { text: overhead ? CHEAT_COPY.overheadStatus : CHEAT_COPY.eyeStatus });
      },
    },
    {
      // The belt works for the rest of the run whatever the save or wave, and a throw spends nothing.
      sequence: "grenades",
      note: "Fills the belt, which does not empty for the rest of the descent.",
      apply(sim) {
        sim.state.grenades.endless = true;
        sim.state.grenades.belt = GRENADE_RULES.belt;
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.belt });
        sim.emit("status", { text: CHEAT_COPY.beltStatus });
      },
    },
    {
      sequence: "arrestor",
      note: "Casts an Arrestor into the wave, whatever the wave.",
      apply(sim) {
        const { label } = HOSTILES.arrestor;
        sim.castHostileIn("arrestor");
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.hostile(label) });
        sim.emit("status", { text: CHEAT_COPY.hostileStatus(label) });
      },
    },
    {
      sequence: "ramrod",
      note: "Casts a Ram into the wave, whatever the wave.",
      apply(sim) {
        const { label } = HOSTILES.ram;
        sim.castHostileIn("ram");
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.hostile(label) });
        sim.emit("status", { text: CHEAT_COPY.hostileStatus(label) });
      },
    },
    ...["sighter", "shade"].map((type) => ({
      sequence: type,
      note: `Casts a ${HOSTILES[type].label} into the wave, whatever the wave.`,
      apply(sim) {
        const { label } = HOSTILES[type];
        sim.castHostileIn(type);
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.hostile(label) });
        sim.emit("status", { text: CHEAT_COPY.hostileStatus(label) });
      },
    })),
    {
      sequence: "mites",
      note: "Casts a clutch of Mites into the wave, whatever the wave.",
      apply(sim) {
        sim.castMiteClutch();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.hostile(CHEAT_COPY.clutch) });
        sim.emit("status", { text: CHEAT_COPY.clutchStatus });
      },
    },
    {
      // Every hostile standing dies, paying as any kill does, and the wave ends as it would.
      sequence: "purge",
      note: "Every hostile in the wave dies, paying as any kill does.",
      apply(sim) {
        // Twice: what a Splitfeed casts in as it dies goes with it.
        for (let pass = 0; pass < 2; pass += 1) {
          sim.landArrivals();
          for (const enemy of [...sim.state.enemies]) {
            sim.applyAuxDamage(enemy, enemy.health + 1);
          }
        }
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.purged });
        sim.emit("status", { text: CHEAT_COPY.purgedStatus });
      },
    },
    {
      // The run under way is given up, and with it every code typed into it. It was "wave", which
      // the keys of play can type by themselves: W, A, V, E, then a weapon's 1 or 2.
      sequence: "warp",
      digits: 2,
      note: "Typed with two digits, as in warp07 or warp12: begins a new descent at that wave. Past wave 1 it opens with three refits, as a bought entry does.",
      apply(sim, wave) {
        if (wave < 1) {
          sim.emit("status", { text: CHEAT_COPY.noWave });
          return;
        }
        sim.beginRunAt(wave);
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("status", { text: CHEAT_COPY.waveStatus(wave) });
      },
    },
    {
      // The run under way is given up, as the "warp" code gives it up.
      sequence: "demo",
      note: "Begins a new descent in which every wave is cast from the Ram, Mites, the Sighter and the Shade alone.",
      apply(sim) {
        sim.beginDemo();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("status", { text: CHEAT_COPY.demoStatus });
      },
    },
    {
      // Typed again, it is lifted. It ends with the run.
      sequence: "nofog",
      note: "The whole map is charted, wherever the frame has walked. Typed again, it is lifted. It ends with the descent.",
      apply(sim) {
        const { state } = sim;
        state.fullPlot = !state.fullPlot;
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: state.fullPlot ? CHEAT_COPY.plot : CHEAT_COPY.plotLifted });
        sim.emit("status", { text: state.fullPlot ? CHEAT_COPY.plotStatus : CHEAT_COPY.plotLiftedStatus });
      },
    },
    // One for each formation, named as it is.
    ...Object.entries(FORMATIONS).map(([id, formation]) => ({
      sequence: id,
      note: `The next wave is cast in the ${formation.label} formation, whatever the wave.`,
      apply(sim) {
        sim.setFormation(id);
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.override(formation.label) });
        sim.emit("status", { text: CHEAT_COPY.formationStatus(formation.label) });
      },
    })),
    {
      sequence: "unlockall",
      note: "Opens every calibration, license, seal and record. Marks are left as they are.",
      apply(sim) {
        sim.unlockEverything();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.unlocked });
        sim.emit("status", { text: CHEAT_COPY.unlockedStatus });
      },
    },
    {
      // For reading the tutorial again as a new player would, without wiping the save.
      sequence: "tutorial",
      note: "Forgets everything the game has explained, so each first-time note and prompt shows again.",
      apply(sim) {
        sim.forgetTold();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.tutorial });
        sim.emit("status", { text: CHEAT_COPY.tutorialStatus });
      },
    },
    {
      sequence: "resetall",
      note: "Wipes the save: marks, calibrations, licenses, seals, records and bests.",
      apply(sim) {
        sim.resetEverything();
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("banner", { text: CHEAT_COPY.wiped });
        sim.emit("status", { text: CHEAT_COPY.wipedStatus });
      },
    },
  ];

  // What V3 changes in v1's menu screens, by screen. v1's own lists are compared with the old game
  // by the tests, so changes are kept here and applied when a screen is drawn.
  // `buttons` go in after the screen's first. `without` are v1's buttons V3 does not draw: a page
  // cannot close its own tab, so Quit did nothing. `settings` puts the way to Settings in the corner.
  // What broke the frame, as the game-over screen names it, by its cause (sim/player.js): a
  // hostile by its chassis, whatever blow it was; a shot or a pod by the chassis that made it;
  // ground by its kind; each blow of a boss by itself.
  const DEATH_CAUSES = {
    scout: "a Scout's blades",
    brute: "a Brute's maul",
    spitter: "a Spitter's shot",
    skulker: "a Skulker's lunge",
    relay: "a Relay",
    bulwark: "a Bulwark's blow",
    seeder: "a Seeder's pod",
    ram: "a Ram's charge",
    mite: "a Mite",
    shade: "a Shade",
    sighter: "a Sighter",
    arrestor: "an Arrestor",
    beam: "a Sighter's beam",
    vent: "a vent in the floor",
    slag: "your own slag",
    slagFloor: "the slag",
    grenade: "your own grenade",
    riserStrike: "the Riser's strike",
    riserBite: "the Riser's bite",
    blackheatLunge: "the Black Heat's lunge",
    blackheatSwipe: "the Black Heat's swipe",
    salamanderBite: "the Salamander's bite",
    salamanderGnash: "the Salamander's coils",
    assayShot: "the Assay's shot",
    assayTouch: "the Assay's touch",
    diePour: "the Die's pour",
    dieBlock: "the Die's block",
    swarfGraze: "the Swarf's filings",
    swarfLunge: "the Swarf's lunge",
    millGrind: "the Mill's grind",
  };
  // What the game-over screen says under the first game's title, in place of the first game's
  // two lines: what broke the frame, called out large, and that the marks are kept. (The wave is
  // in the screen's figures.)
  const DEATH_COPY = {
    callout(cause) {
      return `Broken by ${DEATH_CAUSES[cause]}`;
    },
    body: "Your marks remain.",
  };
  const SCREEN_ADDITIONS = {
    start: { without: ["quit"], settings: true },
    gameover: { stats: ["Marks"] },
    pause: { buttons: [{ text: "Archive", action: "open-wiki" }], settings: true },
  };
  // A button with one of these actions leads back out of its screen. It is not drawn in the
  // screen's list: it is the one Back control at the head's left, the same on every screen that
  // has one, and it carries the button's own words as its spoken name.
  const BACK_COPY = { label: "Back", actions: ["back-menu", "back-pause"] };
  // The player's settings (js/core/settings.js keeps them, the Settings page shows them). Each is
  // a bar of `steps` equal steps from `min` to `max`; `initial` is the game as it was before it
  // had settings. A volume is the bar's share, and what is heard is its square (js/audio/audio.js).
  const SETTINGS_KEY = "roguecaster-settings";
  const SETTINGS = [
    { id: "master", label: "Master volume", min: 0, max: 1, steps: 20, initial: 1, reads: "percent" },
    { id: "music", label: "Music", min: 0, max: 1, steps: 20, initial: 1, reads: "percent" },
    { id: "sounds", label: "Sounds", min: 0, max: 1, steps: 20, initial: 1, reads: "percent" },
    { id: "turn", label: "Turn sensitivity", min: 0.5, max: 2.5, steps: 20, initial: 1, reads: "times" },
    // Degrees across a 16:9 picture; a wider stage sees further to the sides at any setting. 60
    // is the lens the game was made with, and the narrowest that tests/models.test.js allows.
    { id: "fov", label: "Field of view", min: 60, max: 90, steps: 6, initial: 75, reads: "degrees" },
    // How much the picture shakes, and how hard it flashes (a struck hostile, a kill, the wash
    // when the frame is hurt, the light of a shot): each a share of the game as it is made.
    { id: "shake", label: "Screen shake", min: 0, max: 1, steps: 10, initial: 1, reads: "percent" },
    { id: "flashes", label: "Flashes", min: 0, max: 1, steps: 10, initial: 1, reads: "percent" },
    // Kept with the settings and not shown with them: whether the overhead view's code is on.
    { id: "overhead", hidden: true, min: 0, max: 1, steps: 1, initial: 0 },
  ];
  const SETTINGS_COPY = {
    open: "Settings",
    eyebrow: "Settings",
    title: "Settings",
    body: "Levels for what you hear, how fast the view turns, how wide it is, and how much the picture shakes and flashes. Kept on this device.",
    reset: "Reset to defaults",
    back: "Back",
    backToPause: "Back To Pause",
    percent(value) {
      return `${Math.round(value * 100)}%`;
    },
    times(value) {
      return `${value.toFixed(1)}\u00D7`;
    },
    degrees(value) {
      return `${Math.round(value)}\u00B0`;
    },
  };
  // The Archive opened from the pause screen leads back to it.
  const PAUSE_ARCHIVE = {
    buttons: [{ text: "Back To Pause", action: "back-pause" }],
  };

  RC.data.v3 = {
    V3_SAVE_KEY, V3_SAVE_VERSION, LICENCES, FOUNDRY_COPY, DISTRICTS, DISTRICT_COPY, TWIST_RULES, HUNTER_RULES, TWISTS, TWIST_COPY,
    MODULE_RULES, MODULES, MODULE_REWORKS, getModule, TUNE, MODULE_GAINS, MODULE_GAIN_TEXT, getModuleGain,
    FORMATION_RULES, FORMATIONS, FORMATION_DEBUTS, FORMATION_COPY, DEMO_RULES, MUSTER_RULES, MUSTER_COPY, PAD_RULES, PAD_COPY, CACHE_RULES, CACHE_COPY,
    WAGER_RULES, WAGERS, TEMPER_RULES, REFIT_COPY, ARMAMENT_RULES, ARMAMENTS, SOUNDS, DEATH_SOUND, DEATH_CAUSES, DEATH_COPY, SCREEN_ADDITIONS,
    SLAG_FLOOR, SLAG_COPY, ARRIVAL_RULES, PLOT_RULES, EDGE_RULES, START_RULES, STARTS, ENTRY_COPY, WAVE_COPY, CALL_RULES, ARRIVAL_COPY, RELAY_BREAK, DISTRICT_RULES, GROWTH_RULES, SEAL_RULES, SEALS, SEAL_COPY, FOUNDRY_SHELVES, ARCHIVE_COPY, CHEATS, CHEAT_COPY, CHEAT_CYCLE, PAUSE_ARCHIVE, KIT_COPY,
    GRENADE_RULES, GRENADES, GRENADE_COPY, DECK_COPY, ARMAMENT_COPY, LICENCE_COPY, HOSTILE_RULES, ELITE_RULES, ELITES, HOSTILES, ARRESTOR_RULES, RAM_RULES, MITE_RULES, VIEW_RULES, SIGHTER_RULES, SHADE_RULES, HOSTILE_COPY, HOSTILE_WIKI, HOSTILE_NOTES, getChassis,
    SETTINGS_KEY, SETTINGS, SETTINGS_COPY, OVERHEAD_RULES, VIEW_COPY, BACK_COPY, INTRO_RULES, INTRO_COPY, FIRST_NOTES, FIRST_GUIDES, FIRST_GUIDE_COPY, FOUNDRY_GUIDES, FIRST_ARCHIVE, FIRST_NOTE_RULES, FIRST_PROMPTS,
  };
})();
