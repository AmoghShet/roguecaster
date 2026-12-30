(function () {
  "use strict";
  const RC = globalThis.RC;
  const { HOSTILES, HOSTILE_WIKI } = RC.data.v3;

  // Bosses (sim/bosses.js, sim/grounds.js, BOSS_PLAN.md). None of it exists with sim.v3.classic on.
  //
  // A capstone is the whole of its wave: its gate stands open, and the wave is the fight the
  // frame walks in to. A hidden boss waits in ground of its own behind a gate that has to be found.
  //   settle   seconds a boss does nothing once its film has ended
  //   lance, katana   what the two weapons that kill are worth against a boss, in rifle shots
  //   bounty   marks banked the first time a save kills each
  //   hidden   how many hidden bosses a descent has
  //   hitShown seconds a hit shows on a boss's body and on its bar
  //   skipHold seconds the one skip control is held to skip a film
  const BOSS_RULES = {
    settle: 1.5,
    lance: 8,
    katana: 6,
    bounty: { riser: 60, blackheat: 120, salamander: 180, assay: 240, die: 300, swarf: 220, mill: 220 },
    hidden: 1,
    hitShown: 0.09,
    skipHold: 1.5,
  };

  // The sets a boss's ground is built from, as rows: "#" wall, "." floor, "~" slag. `hall` is the
  // hall the four capstones' films were shot in, cell for cell.
  const SETS = {
    hall: [
      "########################",
      "#.....................##",
      "#.....................##",
      "#..#..##.###...#...#..##",
      "#.....................##",
      "#.....................##",
      "#.....................##",
      "#..#...##..#.......##.##",
      "#.....................##",
      "#.....................##",
      "#.....................##",
      "#.##...#.......#......##",
      "#.....................##",
      "#.....................##",
      "#.....................##",
      "#..#...#...#...#...#..##",
      "#.....................##",
      "#.....................##",
      "#.....................##",
      "#.....................##",
      "########################",
    ],
    // The Swarf's room and the Mill's gallery, as their films had them cut. The gallery is longer
    // than its film used: the far wall is the fight's clock.
    room: [
      "################",
      "#...........####",
      "#...........####",
      "#..............#",
      "#...........####",
      "#...........####",
      "#...........####",
      "################",
    ],
    // The Salamander's lake: two islands, a causeway between them and one in from the door. Its
    // film was shot on the western island and the slag north of it.
    lake: [
      "#####################",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~.....~~~~.....~~#",
      "#........~~~~.....~~#",
      "#~~~..............~~#",
      "#~~~.....~~~~.....~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#~~~~~~~~~~~~~~~~~~~#",
      "#####################",
    ],
    gallery: [
      "##################################",
      "#................................#",
      "##################################",
    ],
  };

  // Each boss.
  //   wave     the wave a capstone is; `fromWave` the wave a hidden one's ground is laid
  //   set      its ground (SETS); `spot` the cell of it the film and the fight are staged from,
  //            `way` the direction that staging faces, `door` the wall cell its one door is cut
  //            through, all as the set is drawn
  //   zone     the district whose surfaces its ground wears. A capstone's is built against that
  //            district, and is the last thing in it: the next district opens when it dies. A
  //            hidden boss's is built against any district that is whole by its wave.
  //   death    seconds it takes to die once its health is gone
  const BOSSES = {
    riser: { label: "The Riser", wave: 5, set: "hall", spot: [17, 9], way: [1, 0], door: [0, 9], zone: "foundry", health: 1300, death: 3.2 },
    blackheat: { label: "The Black Heat", wave: 10, set: "hall", spot: [13, 13], way: [1, 0], door: [0, 13], zone: "quenchHall", health: 1900, death: 3.6 },
    salamander: { label: "The Salamander", wave: 15, set: "lake", spot: [7, 5], way: [1, 0], door: [0, 6], zone: "slagDeep", health: 2200, death: 3.6 },
    assay: { label: "The Assay", wave: 20, set: "hall", spot: [9, 17], way: [1, 0], door: [19, 20], zone: "synodVault", health: 1600, death: 3.0 },
    die: { label: "The Die", wave: 25, set: "hall", spot: [19, 9], way: [-1, 0], door: [0, 9], zone: "synodVault", health: 1400, death: 3.4 },
    swarf: { label: "The Swarf", fromWave: 12, set: "room", spot: [5, 3], way: [1, 0], door: [15, 3], zone: "foundry", health: 2400, death: 2.8 },
    mill: { label: "The Mill", fromWave: 9, set: "gallery", spot: [2, 1], way: [1, 0], door: [9, 2], zone: "foundry", health: 900, death: 3.2 },
  };

  // The Riser (sim/bosses/riser.js). It travels under the floor toward where the frame stood
  // `lag` seconds ago, at `speed`. There the floor cracks for `crack` seconds and it comes up
  // through that cell: whatever stands within `reach` of the cell's middle takes `strike`. It is
  // up for `up` seconds, and only then can it be hurt. While up it snaps at a frame within
  // `biteReach`, `biteWarn` seconds after it bends. Then it sinks, and `rest` seconds later hunts
  // again. Under `quickBelow` of its health the crack and the rest are `quick` times as long.
  const RISER_RULES = {
    speed: 4.6, lag: 1.2, crack: 1.0, up: 3.0, sink: 0.5, rest: 0.8, strike: 38, reach: 0.8, size: 0.42,
    biteReach: 1.35, biteWarn: 0.6, bite: 28, biteRest: 1.2, quickBelow: 0.5, quick: 0.75,
  };

  // The Black Heat (sim/bosses/blackheat.js). The lamps are out for as long as it lives. It
  // stalks: round the frame at `stalk.radius`, cold. It heats for `warn` seconds where it stands,
  // a line on the floor showing the way it will go, then runs that line at `lunge.speed` and
  // strikes what is within `lunge.reach` of it. Every other time it first goes cold and comes
  // round to the frame's back, `cold.away` cells off. A frame within `swipe.within` of it when it
  // is not running gets a swipe, `swipe.warn` seconds after it rears.
  // It is long: beside the body at its middle it has one at its head and one at its tail,
  // `ends` cells along the way it faces and `endSize` wide, so that a shot at any of it lands.
  const BLACKHEAT_RULES = {
    size: 0.6, clear: 0.5, warn: 1.2, recover: 0.9, ends: [0.85, -0.8], endSize: 0.5,
    stalk: { speed: 2.0, radius: 5, time: [1.6, 3.0] },
    lunge: { speed: 9, reach: 0.8, strike: 56, most: 11 },
    cold: { speed: 5.5, away: [4, 6], most: 3 },
    swipe: { within: 1.5, warn: 0.5, reach: 1.7, strike: 35, rest: 1.5 },
  };

  // The Assay (sim/bosses/assay.js). A cast walks where the frame walked `delays[i]` seconds
  // ago and makes every shot it made, from where it made it: a thin line for `aim` seconds, then
  // the shot, `shot` to a frame standing within `width` of the line. The second and third casts
  // come when its health is under `joins`. A cast has `castHealth`; one that falls is cast again
  // `recast` seconds later. A cast that walks into the frame strikes it for `touch`.
  const ASSAY_RULES = {
    delays: [4, 7, 10], joins: [1, 0.66, 0.33], castHealth: 350, recast: 2, size: 0.3,
    aim: 0.7, shot: 31, width: 0.3, reach: 14, touch: 25, touchWithin: 0.5, touchRest: 1, keep: 12,
  };

  // The Die (sim/bosses/die.js). A cycle: it marks `blocks` cells for `mark` seconds and a block
  // of wall comes up out of each (`crush` to a frame standing there, which is put out of it);
  // it turns its mould to the frame, `turn` radians a second; a thin line for `warn` seconds;
  // then metal runs down that line at `pour.speed` until a wall or a block stops it, for
  // `pour.long` seconds, and what it ran over burns for `strip` more (`burn` each half second to
  // a frame within `pour.width`). The mould is open, and it can be hurt from in front, while it
  // pours and for `open` seconds after. Then the blocks sink, it rolls `roll` cells, and begins
  // again.
  const DIE_RULES = {
    size: 0.62, blocks: 6, mark: 0.9, rise: 0.28, sink: 0.5, crush: 63, turn: 1.4, aim: 1.2, warn: 1.0, open: 2.2, front: 1.0,
    pour: { speed: 8, long: 1.6, width: 0.45, most: 16 }, strip: 4, burn: 17, rest: 1.0, roll: { speed: 1.2, most: 3 },
  };

  // The Swarf (sim/bosses/swarf.js). Its size is its health. It goes for the frame at `speed`
  // but can turn only `turn` radians a second, so it swings wide. A frame inside it is ground
  // for `graze` each half second. Every `every` seconds it stops, draws tight for `warn`
  // seconds with a line on the floor, and goes down that line at `lunge.speed`: `lunge.strike`
  // to a frame within its reach. Then it is spent for `spent` seconds.
  const SWARF_RULES = {
    filings: 240, speed: 2.7, turn: 1.7, least: 0.28, most: 0.85, graze: 14, every: [3.5, 5.5], warn: 1.0, spent: 1.2,
    lunge: { speed: 8, strike: 35, most: 8 },
  };

  // The Mill (sim/bosses/mill.js). It fills its gallery from wall to wall and comes on at
  // `speeds[lamps out]`. Each `lamp` of damage puts out one of its three lamps: it is thrown
  // back `thrown` cells and stands `stun` seconds. A frame its rolls reach takes `grind` each
  // `grindEvery` seconds and is pushed on ahead of it. The third lamp is its end.
  // `hurl`: cells a second it goes back at when it is thrown, so that it is seen to go.
  const MILL_RULES = { size: 0.45, face: 0.6, lamp: 300, speeds: [1.6, 2.0, 2.5], thrown: 5, hurl: 13, stun: 0.8, grind: 30, grindEvery: 0.4, hold: 0.95 };

  // Where something about a boss changes as it is worn down, as shares of its health. They are
  // marked on its bar (ui/hud.js): the Riser quickens, the Assay's second and third casts join,
  // and each third of the Mill is a lamp.
  const BOSS_TICKS = { riser: [RISER_RULES.quickBelow], assay: ASSAY_RULES.joins.filter((share) => share < 1), mill: [1 / 3, 2 / 3] };

  // The Salamander. `parts`: how far behind its lead each part of it that can be hit is. `speed`
  // and `dive`: cells a second up and under. `warn`: seconds reared over the cells it has marked;
  // `drag`: seconds it takes them over; `back`: seconds to slide back in; `under`: seconds dived
  // after. `cells`: how many it takes at a bite, by how many times it has struck. `bite`: what a
  // frame standing on a cell as it goes is hurt; `gnash`: what touching it costs, every `gnashEvery`.
  const SALAMANDER_RULES = {
    size: 0.42, parts: [0, 1.0, 1.9, 2.8], long: 6, speed: 2.6, dive: 4.2, warn: 1.15, drag: 0.5, back: 0.45, under: 2.4, away: 6,
    cells: [2, 2, 3], bite: 42, gnash: 22, gnashEvery: 0.6, reach: 0.85, start: { f: 8, s: -3 },
  };

  // What a boss's bodies are to everything that asks about a hostile. They are in no ordinary
  // wave (`schedule` empty), and their health is the boss's, not their own.
  // `portrait`: whether the Archive has a model of it to show (render/bosses/<id>.js).
  const body = (label, color, size, portrait = true) => ({
    label, role: "Boss", behavior: "boss", color, health: 1, speed: 0, damage: 0, attackRange: 0, attackWindup: 0, attackRecovery: 0,
    size, threatCost: 0, reward: 0, points: 0, ranged: false, introWave: Infinity, specialist: false, eliteMods: [], schedule: [],
    flatHealth: true, flatSpeed: true, boss: true, portrait,
  });
  Object.assign(HOSTILES, {
    riser: body("The Riser", "#ff9a3c", RISER_RULES.size),
    blackheat: body("The Black Heat", "#ff5a2c", BLACKHEAT_RULES.size),
    assay: body("The Assay", "#c8ecff", ASSAY_RULES.size),
    die: body("The Die", "#ffb347", DIE_RULES.size),
    swarf: body("The Swarf", "#ff8a3c", SWARF_RULES.most, false),
    salamander: body("The Salamander", "#ffb12e", SALAMANDER_RULES.size, false),
    mill: body("The Mill", "#ffd27a", MILL_RULES.size),
  });
  Object.assign(HOSTILE_WIKI, {
    riser: {
      summary: "Capstone of wave 5, in the Foundry. It lives under the floor and is seen as a glow going along beneath the plates. It comes up where the frame stood a moment ago.",
      counter: "Keep walking. The floor cracks a second before it breaks: be off that cell. It can only be hurt while it is up, and it snaps at what stands close.",
    },
    blackheat: {
      summary: "Capstone of wave 10. The lamps are out while it lives. It is seen by your own fire, by the plates you have hit, and by its heat before it strikes.",
      counter: "Turn with it. When it heats, a line on the floor shows where it will run: be off the line. Keep off it, or it swipes. Its death brings the lamps back.",
    },
    assay: {
      summary: "Capstone of wave 20. A black cast of the frame that walks your own path a few seconds behind you and makes every shot you made, from where you made it.",
      counter: "Keep ahead of your own trail and never stand on a line you fired down. More casts join as it weakens. Any of them can be hurt, and they share one health.",
    },
    die: {
      summary: "Capstone of wave 25. It raises blocks of wall out of marked floor, and pours a line of metal that burns. It can be hurt only at its open mould.",
      counter: "Be off the marks. Its own blocks stop its pour: stand behind one, then step out while the mould is still open, in front of it.",
    },
    swarf: {
      summary: "Hidden. The Foundry's filings moving as one body. Its size is its health: every shot cuts some away.",
      counter: "It is heavy and swings wide at a turn. When it draws tight a line shows where it will go: step off it. Do not let it over you.",
    },
    salamander: {
      summary: "Capstone of wave 15. It swims a lake of slag and cannot climb out of it. It takes the ground instead: it rears over the shore, and the cells it has marked go under.",
      counter: "Be off the marked cells. It can be hurt whenever its back is above the slag, and not while it is dived. It takes causeways too. The ground is how long you have, and it comes back when the Salamander is dead.",
    },
    mill: {
      summary: "Hidden. A wall of iron as wide as its gallery, coming on. Three lamps.",
      counter: "Give ground and aim. It dies three times: each lamp shot out throws it back down the gallery, and it comes on faster. The far wall is how long you have.",
    },
  });

  const BOSS_COPY = {
    forecast(label) {
      return label;
    },
    status(label) {
      return `${label}.`;
    },
    killed(label) {
      return `${label} is down.`;
    },
    gate: "A gate opens. Something is behind it.",
    // The plate that stands where the wave's clock would, while a capstone waits for the frame.
    waitsPlate(label) {
      return `${label} waits`;
    },
    waits: "Walk through its gate",
    waitsStatus(label, district) {
      return `${label} waits behind its gate in ${district}. The wave begins when you walk in.`;
    },
    // Beside a film, for as long as it plays: the one control that skips it, by the controls in
    // use (a controller's by its button's name).
    skip: {
      keys: "Hold Space to skip",
      touch: "Hold here to skip",
      pad(names) {
        return `Hold ${names.bottom} to skip`;
      },
    },
    // The Archive's line under a boss's name, and what stands in for an unmet one.
    meta(rules) {
      return rules.wave ? `Capstone • wave ${rules.wave}` : `Hidden • behind a gate, from wave ${rules.fromWave}`;
    },
    hint(rules) {
      return rules.wave ? `Not yet met. It holds wave ${rules.wave}.` : "Not yet met. Some walls are gates.";
    },
    hiddenRun(label, wave) {
      return `A descent from wave ${wave}. ${label} is behind a gate in it: type opengate once the refits are taken.`;
    },
    through: "Through the gate.",
    noGate: "No gate to go through: no capstone waits, and this descent's hidden boss is met or its ground is not laid yet.",
    bounty(label, marks) {
      return `${label} is down. ${marks} marks banked for the first kill.`;
    },
  };

  // Test codes, beside V3's (data/v3.js). A capstone is reached with warp05, warp10, warp15,
  // warp20 and warp25.
  RC.data.v3.CHEATS.push(
    ...[["themill", "mill"], ["theswarf", "swarf"]].map(([sequence, id]) => ({
      sequence,
      note: `Begins a new descent at wave ${BOSSES[id].fromWave} whose hidden boss is ${BOSSES[id].label}. Take the refits, then type opengate.`,
      apply(sim) {
        sim.beginRunWithHidden(id);
        sim.emit("sfx", { soundId: "pickupCollect" });
        sim.emit("status", { text: BOSS_COPY.hiddenRun(BOSSES[id].label, BOSSES[id].fromWave) });
      },
    })),
    {
      sequence: "opengate",
      note: "Puts the frame through the gate of the boss that waits: the capstone whose wave it is, or else this descent's hidden boss.",
      apply(sim) {
        const through = sim.enterGate();
        sim.emit("sfx", { soundId: through ? "pickupCollect" : "ringFail" });
        sim.emit("status", { text: through ? BOSS_COPY.through : BOSS_COPY.noGate });
      },
    },
  );

  RC.data.bosses = { BOSS_RULES, SETS, BOSSES, BOSS_TICKS, RISER_RULES, BLACKHEAT_RULES, ASSAY_RULES, DIE_RULES, SWARF_RULES, MILL_RULES, SALAMANDER_RULES, BOSS_COPY };
})();
