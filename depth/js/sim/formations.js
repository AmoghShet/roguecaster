(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { FORMATION_RULES, FORMATIONS, FORMATION_DEBUTS, FORMATION_COPY, HOSTILES, getChassis } = RC.data.v3;
  const W = RC.data.waves;
  const ROSTER_LIMIT = RC.data.constants.TUNING.waves.rosterLimit;

  // Formations (V3, FORMATION_RULES). state.formation:
  //   active  the formations the wave being fought was cast in (ids); none before the first wave
  //           of them, and none with sim.v3.classic on
  //   next    the formations drawn for wave `wave`; the refit before that wave names them
  //   wave    the wave `next` was drawn for
  function createFormationState() {
    return { active: [], next: [], wave: 0 };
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
    if (this.v3.classic || wave < FORMATION_RULES.firstWave) {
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

  // What the wave being fought is announced as, or null where no chassis leads it.
  proto.getFormationBanner = function () {
    const led = this.state.formation.active.filter((id) => FORMATIONS[id].lead.length > 0);
    return led.length ? FORMATION_COPY.banner(this.state.wave, led.map((id) => FORMATIONS[id].label)) : null;
  };

  // The next wave will be cast in this formation, whatever was drawn for it.
  proto.setFormation = function (id) {
    formation(id);
    this.state.formation.wave = this.state.wave + 1;
    this.state.formation.next = [id];
  };

  // Called as a wave's roster is drawn, before v1 draws any of it: the wave's formations come
  // into force and their leads are put on the roster. Returns the threat that cost.
  proto.draftFormation = function (roster, budget) {
    const state = this.state;
    const plan = state.formation;
    if (plan.wave !== state.wave) {
      this.planFormation(state.wave);
    }
    plan.active = plan.next;
    plan.next = [];
    const share = plan.active.length > 1 ? FORMATION_RULES.pairShare : FORMATION_RULES.share;
    let spent = 0;
    const draft = (type) => {
      if (HOSTILES[type]) {
        this.record(`hostile:${type}`);
      }
      roster.push(type);
      spent += getChassis(type).threatCost;
      return getChassis(type).threatCost;
    };
    for (const id of plan.active) {
      const { lead, always } = formation(id);
      this.record(`formation:${id}`);
      let left = budget * share;
      // What each line of the lead holds so far; a chassis it always holds counts against its first.
      const held = lead.map(() => 0);
      for (const [type, fromWave] of always) {
        if (state.wave < fromWave) {
          continue;
        }
        left -= draft(type);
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
            open: roster.length < ROSTER_LIMIT && state.wave >= fromWave && held[line] < most && getChassis(type).threatCost <= left + 0.001,
          }))
          .filter((entry) => entry.open);
        if (!pool.length) {
          break;
        }
        const line = W.pickWeighted(pool, this.v3.formationRng.next());
        held[line] += 1;
        left -= draft(lead[line][0]);
      }
    }
    return spent;
  };

  RC.sim.wiring.push((sim) => {
    sim.state.formation = createFormationState();
    sim.on("runReset", () => {
      sim.state.formation = createFormationState();
    });
  });
})();
