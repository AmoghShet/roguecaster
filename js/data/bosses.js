(function () {
  "use strict";
  const RC = globalThis.RC;
  const { HOSTILES, HOSTILE_WIKI } = RC.data.v3;

  // Bosses (sim/bosses.js, sim/grounds.js, BOSS_PLAN.md). None of it exists with sim.v3.classic on.
  //
  // A capstone is the whole of its wave. A hidden boss waits in ground of its own behind a gate.
  //   settle   seconds a boss does nothing once its film has ended
  //   lance, katana   what the two weapons that kill are worth against a boss, in rifle shots
  //   bounty   marks banked the first time a save kills each
  //   hidden   how many hidden bosses a descent has
  const BOSS_RULES = {
    settle: 1.5,
    lance: 8,
    katana: 6,
    bounty: { riser: 60, blackheat: 120, assay: 180, die: 300, swarf: 220, mill: 220, salamander: 220 },
    hidden: 1,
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
  //   start    where the frame stands when the film ends, along `way` (f) and to its right (s),
  //            and `turn`, how far round from `way` it faces
  //   zone     the district whose surfaces the ground wears
  const BOSSES = {
    riser: { label: "The Riser", wave: 5, set: "hall", spot: [17, 9], way: [1, 0], door: [0, 9], start: { f: -9, s: 0, turn: 0 }, zone: "quenchHall", health: 1300 },
    blackheat: { label: "The Black Heat", wave: 10, set: "hall", spot: [13, 13], way: [1, 0], door: [0, 13], start: { f: -6.6, s: 0, turn: 0 }, zone: "quenchHall", health: 3200 },
    assay: { label: "The Assay", wave: 15, set: "hall", spot: [9, 17], way: [1, 0], door: [19, 20], start: { f: 6.8, s: 1.3, turn: Math.PI }, zone: "quenchHall", health: 4200 },
    die: { label: "The Die", wave: 20, set: "hall", spot: [19, 9], way: [-1, 0], door: [0, 9], start: { f: 7, s: 0, turn: Math.PI }, zone: "quenchHall", health: 2600 },
    salamander: { label: "The Salamander", fromWave: 16, set: "lake", spot: [7, 5], way: [1, 0], door: [0, 6], zone: "slagDeep", health: 3000 },
    swarf: { label: "The Swarf", fromWave: 12, set: "room", spot: [5, 3], way: [1, 0], door: [15, 3], zone: "foundry", health: 3400 },
    mill: { label: "The Mill", fromWave: 8, set: "gallery", spot: [2, 1], way: [1, 0], door: [9, 2], zone: "foundry", health: 900 },
  };

  // The Riser (sim/bosses/riser.js). It travels under the floor toward where the frame stood
  // `lag` seconds ago, at `speed`. There the floor cracks for `crack` seconds and it comes up
  // through that cell: whatever stands within `reach` of the cell's middle takes `strike`. It is
  // up for `up` seconds, and only then can it be hurt. While up it snaps at a frame within
  // `biteReach`, `biteWarn` seconds after it bends. Then it sinks, and `rest` seconds later hunts
  // again. Under `quickBelow` of its health the crack and the rest are `quick` times as long.
  const RISER_RULES = {
    speed: 4.6, lag: 1.2, crack: 1.0, up: 3.0, sink: 0.5, rest: 0.8, strike: 30, reach: 0.8, size: 0.42,
    biteReach: 1.35, biteWarn: 0.6, bite: 22, biteRest: 1.2, quickBelow: 0.5, quick: 0.75,
  };

  // The Black Heat (sim/bosses/blackheat.js). The lamps are out for as long as it lives. It
  // stalks: round the frame at `stalk.radius`, cold. It heats for `warn` seconds where it stands,
  // a line on the floor showing the way it will go, then runs that line at `lunge.speed` and
  // strikes what is within `lunge.reach` of it. Every other time it first goes cold and comes
  // round to the frame's back, `cold.away` cells off. A frame within `swipe.within` of it when it
  // is not running gets a swipe, `swipe.warn` seconds after it rears.
  const BLACKHEAT_RULES = {
    size: 0.6, clear: 0.5, warn: 1.2, recover: 0.9,
    stalk: { speed: 2.0, radius: 5, time: [1.6, 3.0] },
    lunge: { speed: 9, reach: 0.8, strike: 40, most: 11 },
    cold: { speed: 5.5, away: [4, 6], most: 3 },
    swipe: { within: 1.5, warn: 0.5, reach: 1.7, strike: 25, rest: 1.5 },
  };

  // The Assay (sim/bosses/assay.js). A cast walks where the frame walked `delays[i]` seconds
  // ago and makes every shot it made, from where it made it: a thin line for `aim` seconds, then
  // the shot, `shot` to a frame standing within `width` of the line. The second and third casts
  // come when its health is under `joins`. A cast has `castHealth`; one that falls is cast again
  // `recast` seconds later. A cast that walks into the frame strikes it for `touch`.
  const ASSAY_RULES = {
    delays: [4, 7, 10], joins: [1, 0.66, 0.33], castHealth: 350, recast: 2, size: 0.3,
    aim: 0.7, shot: 22, width: 0.3, reach: 14, touch: 18, touchWithin: 0.5, touchRest: 1, keep: 12,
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
    size: 0.62, blocks: 6, mark: 0.9, rise: 0.28, sink: 0.5, crush: 45, turn: 1.4, aim: 1.2, warn: 1.0, open: 2.2, front: 1.0,
    pour: { speed: 8, long: 1.6, width: 0.45, most: 16 }, strip: 4, burn: 12, rest: 1.0, roll: { speed: 1.2, most: 3 },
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
  const MILL_RULES = { size: 0.45, face: 0.6, lamp: 300, speeds: [1.6, 2.0, 2.5], thrown: 5, stun: 0.8, grind: 30, grindEvery: 0.4, hold: 0.95 };

  // The Salamander. `parts`: how far behind its lead each part of it that can be hit is. `speed`
  // and `dive`: cells a second up and under. `warn`: seconds reared over the cells it has marked;
  // `drag`: seconds it takes them over; `back`: seconds to slide back in; `under`: seconds dived
  // after. `cells`: how many it takes at a bite, by how many times it has struck. `bite`: what a
  // frame standing on a cell as it goes is hurt; `gnash`: what touching it costs, every `gnashEvery`.
  const SALAMANDER_RULES = {
    size: 0.42, parts: [0, 1.0, 1.9, 2.8], long: 6, speed: 2.6, dive: 4.2, warn: 1.15, drag: 0.5, back: 0.45, under: 2.4, away: 6,
    cells: [2, 2, 3], bite: 30, gnash: 16, gnashEvery: 0.6, reach: 0.85, start: { f: 8, s: -3 },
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
      summary: "Capstone of wave 5. It lives under the floor and is seen as a glow going along beneath the plates. It comes up where the frame stood a moment ago.",
      counter: "Keep walking. The floor cracks a second before it breaks: be off that cell. It can only be hurt while it is up, and it snaps at what stands close.",
    },
    blackheat: {
      summary: "Capstone of wave 10. The lamps are out while it lives. It is seen by your own fire, by the plates you have hit, and by its heat before it strikes.",
      counter: "Turn with it. When it heats, a line on the floor shows where it will run: be off the line. Keep off it, or it swipes. Its death brings the lamps back.",
    },
    assay: {
      summary: "Capstone of wave 15. A black cast of the frame that walks your own path a few seconds behind you and makes every shot you made, from where you made it.",
      counter: "Keep ahead of your own trail and never stand on a line you fired down. More casts join as it weakens. Any of them can be hurt, and they share one health.",
    },
    die: {
      summary: "Capstone of wave 20. It raises blocks of wall out of marked floor, and pours a line of metal that burns. It can be hurt only at its open mould.",
      counter: "Be off the marks. Its own blocks stop its pour: stand behind one, then step out while the mould is still open, in front of it.",
    },
    swarf: {
      summary: "Hidden. The Foundry's filings moving as one body. Its size is its health: every shot cuts some away.",
      counter: "It is heavy and swings wide at a turn. When it draws tight a line shows where it will go: step off it. Do not let it over you.",
    },
    salamander: {
      summary: "Hidden. It swims a lake of slag and cannot climb out of it. It takes the ground instead: it rears over the shore, and the cells it has marked go under.",
      counter: "Be off the marked cells. It can be hurt whenever its back is above the slag, and not while it is dived. It takes causeways too. The ground is how long you have.",
    },
    mill: {
      summary: "Hidden. A wall of iron as wide as its gallery, coming on. Three lamps.",
      counter: "Give ground and aim. Each lamp shot out throws it back. The far wall is how long you have.",
    },
  });

  const BOSS_COPY = {
    forecast(label) {
      return label;
    },
    banner(label) {
      return label.toUpperCase();
    },
    status(label) {
      return `${label}.`;
    },
    killed(label) {
      return `${label} is down.`;
    },
    gate: "A gate opens. Something is behind it.",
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
    noGate: "No gate to open: this descent's hidden boss is met, or its ground is not laid yet.",
    bounty(label, marks) {
      return `${label} is down. ${marks} marks banked for the first kill.`;
    },
  };

  // Test codes, beside V3's (data/v3.js). A capstone is reached with warp05, warp10, warp15 and warp20.
  RC.data.v3.CHEATS.push(
    ...[["themill", "mill"], ["theswarf", "swarf"], ["thesala", "salamander"]].map(([sequence, id]) => ({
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
      note: "Opens the gate of this descent's hidden boss and puts the frame through it.",
      apply(sim) {
        const through = sim.enterHiddenGround();
        sim.emit("sfx", { soundId: through ? "pickupCollect" : "ringFail" });
        sim.emit("status", { text: through ? BOSS_COPY.through : BOSS_COPY.noGate });
      },
    },
  );

  RC.data.bosses = { BOSS_RULES, SETS, BOSSES, RISER_RULES, BLACKHEAT_RULES, ASSAY_RULES, DIE_RULES, SWARF_RULES, MILL_RULES, SALAMANDER_RULES, BOSS_COPY };
})();
