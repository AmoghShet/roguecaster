"use strict";

// V3 foundations: the save entry, licences, records and the second random stream.
// Run: node tests/v3.test.js   (no dependencies; exits non-zero on any failure)
//
// None of this exists in v1, so there is no v1 side to compare with. What v1 does care about is
// checked from the other direction: adding V3 must not move anything the old tests compare.

const { CORE_AND_DATA, SIM, loadV2, createStorage, createChecker } = require("./harness.js");

const RC = loadV2([...CORE_AND_DATA, ...SIM]);
const { check, report } = createChecker();
const { V3_SAVE_KEY, LICENCES } = RC.data.v3;
const { STORAGE_KEYS } = RC.data.constants;

function createSim(seed, storage = createStorage()) {
  const sim = RC.sim.createSim({ seed, storage });
  sim.v3.castIn = 0;
  return sim;
}

function throws(action) {
  try {
    action();
  } catch {
    return true;
  }
  return false;
}

// A licence only this test knows, so the checks do not depend on which features exist yet.
LICENCES.sample = { label: "Sample", cost: 30 };

// 1. A new save
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("a new save owns nothing", !sim.hasLicence("sample"));
  check("a new save has met nothing", !sim.hasRecord("quench-hall"));
  check("creating a sim writes nothing", storage.values.size === 0, [...storage.values.keys()].join(","));
  check("v1's save keys do not include V3's", !Object.values(STORAGE_KEYS).includes(V3_SAVE_KEY));
}

// 2. Licences
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("an unknown licence is an error", throws(() => sim.hasLicence("nonsense")) && throws(() => sim.buyLicence("nonsense")));
  sim.state.bankedPoints = 29;
  check("too few marks buys nothing", sim.buyLicence("sample") === false && !sim.hasLicence("sample") && sim.state.bankedPoints === 29);
  sim.state.bankedPoints = 45;
  check("enough marks buys it", sim.buyLicence("sample") === true && sim.hasLicence("sample"));
  check("the cost is taken", sim.state.bankedPoints === 15, String(sim.state.bankedPoints));
  check("buying it again does nothing", sim.buyLicence("sample") === false && sim.state.bankedPoints === 15);
  const later = createSim(2, storage);
  check("the licence is kept in the save", later.hasLicence("sample"));
  check("the marks spent are kept in the save", later.state.bankedPoints === 15, String(later.state.bankedPoints));
}

// 3. Records
{
  const storage = createStorage();
  const sim = createSim(1, storage);
  check("meeting something the first time is news", sim.record("quench-hall") === true && sim.hasRecord("quench-hall"));
  check("meeting it again is not", sim.record("quench-hall") === false);
  check("the record is kept in the save", createSim(2, storage).hasRecord("quench-hall"));
}

// 4. A save that cannot be read
{
  for (const text of ["{not json", "[]", JSON.stringify({ version: 999, licences: { sample: true } })]) {
    const storage = createStorage();
    storage.setItem(V3_SAVE_KEY, text);
    const sim = createSim(1, storage);
    check(`an unreadable save (${text.slice(0, 12)}) starts as new`, !sim.hasLicence("sample") && !sim.hasRecord("quench-hall"));
  }
}

// 5. The second random stream
{
  const draws = (sim, count) => Array.from({ length: count }, () => sim.v3.rng.next());
  const first = draws(createSim(77), 50);
  check("the same seed gives the same V3 stream", JSON.stringify(first) === JSON.stringify(draws(createSim(77), 50)));
  check("another seed gives another", JSON.stringify(first) !== JSON.stringify(draws(createSim(78), 50)));
  check("it is not the main stream", first[0] !== createSim(77).random());

  // Drawing from V3's stream must not move the game: two runs on one seed stay identical.
  const digest = (sim) => JSON.stringify([
    sim.state.wave,
    sim.state.player.x,
    sim.state.player.y,
    sim.state.map.cells ? Array.from(sim.state.map.cells).join("") : "",
    sim.state.enemies.map((enemy) => [enemy.type, enemy.x, enemy.y, enemy.health]),
  ]);
  const plain = createSim(4242);
  const busy = createSim(4242);
  plain.beginRun();
  busy.beginRun();
  for (let tick = 0; tick < 600; tick += 1) {
    draws(busy, 3);
    plain.state.keys.add("KeyW");
    busy.state.keys.add("KeyW");
    plain.state.player.health = plain.state.player.maxHealth;
    busy.state.player.health = busy.state.player.maxHealth;
    plain.step();
    busy.step();
  }
  check("drawing from it does not move the run", digest(plain) === digest(busy));
  check("the run went somewhere", plain.state.enemies.length > 0 && plain.state.time > 9);
}

delete LICENCES.sample;
report("v3");
