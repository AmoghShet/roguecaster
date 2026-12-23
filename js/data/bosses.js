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

  // What a boss's bodies are to everything that asks about a hostile. They are in no ordinary
  // wave (`schedule` empty), and their health is the boss's, not their own.
  const body = (label, color, size) => ({
    label, role: "Boss", behavior: "boss", color, health: 1, speed: 0, damage: 0, attackRange: 0, attackWindup: 0, attackRecovery: 0,
    size, threatCost: 0, reward: 0, points: 0, ranged: false, introWave: Infinity, specialist: false, eliteMods: [], schedule: [],
    flatHealth: true, flatSpeed: true, boss: true,
  });
  Object.assign(HOSTILES, {
    riser: body("The Riser", "#ff9a3c", RISER_RULES.size),
  });
  Object.assign(HOSTILE_WIKI, {
    riser: {
      summary: "Capstone of wave 5. It lives under the floor and is seen as a glow going along beneath the plates. It comes up where the frame stood a moment ago.",
      counter: "Keep walking. The floor cracks a second before it breaks: be off that cell. It can only be hurt while it is up, and it snaps at what stands close.",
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
    bounty(label, marks) {
      return `${label} is down. ${marks} marks banked for the first kill.`;
    },
  };

  RC.data.bosses = { BOSS_RULES, SETS, BOSSES, RISER_RULES, BOSS_COPY };
})();
