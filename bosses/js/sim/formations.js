(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { FORMATION_RULES, FORMATIONS, FORMATION_DEBUTS, FORMATION_COPY, DEMO_RULES, HOSTILES, getChassis } = RC.data.v3;
  const W = RC.data.waves;
  const ROSTER_LIMIT = RC.data.constants.TUNING.waves.rosterLimit;

  // Formations (V3, FORMATION_RULES). state.formation:
  //   active  the formations the wave being fought was cast in (ids); none before the first wave
  //           of them, and none with sim.v3.classic on
  //   next    the formations drawn for wave `wave`; the refit before that wave names them
  //   wave    the wave `next` was drawn for
  //   demo    the descent is the demo (the "demo" code): no formation is drawn, and every wave
  //           is cast from DEMO_RULES' chassis alone
  function createFormationState(demo = false) {
    return { active: [], next: [], wave: 0, demo };
  }

  function formation(id) {
    const definition = FORMATIONS[id];
    if (!definition) {
      throw new Error(`There is no formation "${id}".`);
    }
    return definition;
  }

  // Draws the formations wave `wave` will be cast in: the one that always holds that wave, or
  // else any open by then but the ones just fought, and from FORMATION_RULES.pairFromWave
  // sometimes a second beside it.
  proto.planFormation = function (wave) {
    const plan = this.state.formation;
    const rng = this.v3.formationRng;
    plan.wave = wave;
    plan.next = [];
    // A capstone's wave is cast in no formation (sim/bosses.js).
    if (this.v3.classic || plan.demo || wave < FORMATION_RULES.firstWave || this.capstoneAt(wave)) {
      return;
    }
    if (FORMATION_DEBUTS[wave]) {
      plan.next = [FORMATION_DEBUTS[wave]];
      return;
    }
    // Not what was just fought, and not what the wave after this one is always cast in.
    const open = Object.keys(FORMATIONS).filter((id) => wave >= (FORMATIONS[id].fromWave || 1) && !plan.active.includes(id) && id !== FORMATION_DEBUTS[wave + 1]);
    const first = rng.pick(open);
    plan.next = [first];
    const beside = open.filter((id) => id !== first && FORMATIONS[id].lead.length > 0);
    if (wave >= FORMATION_RULES.pairFromWave && FORMATIONS[first].lead.length > 0 && beside.length && rng.next() < FORMATION_RULES.pairChance) {
      plan.next.push(rng.pick(beside));
    }
  };

  // Begins a new descent as the demo, giving up whatever descent is under way.
  proto.beginDemo = function () {
    this.v3.demo = true;
    this.beginRun();
    this.v3.demo = false;
  };

  // What the wave being fought is announced as, or null where no chassis leads it.
  proto.getFormationBanner = function () {
    if (this.state.formation.demo) {
      return FORMATION_COPY.banner(this.state.wave, [DEMO_RULES.label]);
    }
    const led = this.state.formation.active.filter((id) => FORMATIONS[id].lead.length > 0);
    return led.length ? FORMATION_COPY.banner(this.state.wave, led.map((id) => FORMATIONS[id].label)) : null;
  };

  // The next wave will be cast in this formation, whatever was drawn for it.
  proto.setFormation = function (id) {
    formation(id);
    this.state.formation.wave = this.state.wave + 1;
    this.state.formation.next = [id];
  };

  // Puts a lead on the roster: the chassis it always holds by this wave, then whatever its lines
  // draw until `allowance` of threat is spent, a line is full, or the roster is. Returns the
  // threat that cost.
  function draftLead(sim, roster, { lead, always }, allowance) {
    const { wave } = sim.state;
    let left = allowance;
    const draft = (type) => {
      if (HOSTILES[type]) {
        sim.record(`hostile:${type}`);
      }
      roster.push(type);
      left -= getChassis(type).threatCost;
    };
    // What each line of the lead holds so far; a chassis it always holds counts against its first.
    const held = lead.map(() => 0);
    for (const [type, fromWave] of always) {
      if (wave < fromWave) {
        continue;
      }
      draft(type);
      const line = lead.findIndex((entry) => entry[0] === type);
      if (line >= 0) {
        held[line] += 1;
      }
    }
    for (;;) {
      const pool = lead
        .map(([type, weight, most, fromWave], line) => ({
          value: line,
          weight,
          open: roster.length < ROSTER_LIMIT && wave >= fromWave && held[line] < most && getChassis(type).threatCost <= left + 0.001,
        }))
        .filter((entry) => entry.open);
      if (!pool.length) {
        break;
      }
      const line = W.pickWeighted(pool, sim.v3.formationRng.next());
      held[line] += 1;
      draft(lead[line][0]);
    }
    return allowance - left;
  }

  // Called as a wave's roster is drawn, before v1 draws any of it: the wave's formations come
  // into force and their leads are put on the roster. Returns the threat that cost. In the demo
  // that is the whole of it, so that v1 draws nothing.
  proto.draftFormation = function (roster, budget) {
    const state = this.state;
    const plan = state.formation;
    if (plan.demo) {
      draftLead(this, roster, DEMO_RULES, budget);
      return budget;
    }
    if (plan.wave !== state.wave) {
      this.planFormation(state.wave);
    }
    plan.active = plan.next;
    plan.next = [];
    const share = plan.active.length > 1 ? FORMATION_RULES.pairShare : FORMATION_RULES.share;
    let spent = 0;
    for (const id of plan.active) {
      this.record(`formation:${id}`);
      spent += draftLead(this, roster, formation(id), budget * share);
    }
    return spent;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.formation = createFormationState();
    sim.on("runReset", () => {
      sim.state.formation = createFormationState(sim.v3.demo && !sim.v3.classic);
    });
  });
})();
