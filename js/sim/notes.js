(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { FIRST_PROMPTS, FIRST_NOTE_RULES, ARMAMENTS, ELITES } = RC.data.v3;

  // First-time notes (V3): each thing a new player could miss is explained once per save, at
  // the moment it first appears. What has been said is kept in the save's `told`, as "note:<id>"
  // and "prompt:<id>" ("prompts" once the first wave has been cleared). The words are data
  // (FIRST_NOTES, FIRST_GUIDES); the interface shows them.
  //
  // A note said during play is the event "firstNote" { id }. A note for a screen that holds the
  // game is kept here for as long as that screen may be open:
  // state.notes:
  //   refit      the guide the refit now open carries (a key of FIRST_GUIDES), or null
  //   directive  the guide the directive now announced carries, or null
  //   prompt     the control the first wave is prompting for, or null
  //   from       where the frame stood when the first wave began
  function createNotesState() {
    return { refit: null, directive: null, prompt: null, from: null };
  }

  // Whether this is the first time the save meets `id`; from then on it has.
  proto.firstTime = function (id) {
    return !this.v3.classic && this.tell(`note:${id}`);
  };

  // Called when a wave is cleared, once the refit and the next directive are settled.
  proto.settleScreenNotes = function () {
    const { notes, refit, twists, formation, intermissionChoices } = this.state;
    // A guide about a card is for a refit that has that card.
    const applies = {
      armamentOffer: intermissionChoices.some((offer) => offer.kind === "armament"),
      wager: Boolean(refit.offer),
      forecast: formation.next.length > 0,
      intercept: intermissionChoices.some((offer) => offer.intercept),
    };
    notes.refit = FIRST_NOTE_RULES.refits.find((id) => applies[id] !== false && this.firstTime(id)) ?? null;
    notes.directive = twists.next.length > 0 && this.firstTime("directive") ? "directive" : null;
  };

  RC.sim.wiring.push((sim) => {
    const say = (id) => {
      if (sim.firstTime(id)) {
        sim.emit("firstNote", { id });
      }
    };
    const nextPrompt = () => FIRST_PROMPTS.map((prompt) => prompt.id).find((id) => !sim.isTold(`prompt:${id}`)) ?? null;
    // The player has done what `id` prompts for. Counted only while the first wave is prompting.
    const done = (id) => {
      const { notes } = sim.state;
      if (notes.prompt !== null) {
        sim.tell(`prompt:${id}`);
        notes.prompt = nextPrompt();
      }
    };

    sim.state.notes = createNotesState();
    sim.on("runReset", () => {
      sim.state.notes = createNotesState();
    });
    sim.on("waveStarted", ({ wave }) => {
      const state = sim.state;
      const { notes, player } = state;
      notes.refit = null;
      notes.directive = null;
      // The controls are prompted for in the first wave, until a save has once got past it.
      if (!sim.v3.classic && wave > 1) {
        sim.tell("prompts");
      }
      notes.prompt = !sim.v3.classic && wave === 1 && !sim.isTold("prompts") ? nextPrompt() : null;
      notes.from = { x: player.x, y: player.y };
      // One armament a wave: a second new one waits for the next.
      const held = state.weaponInventory.find((id) => ARMAMENTS[id] && !sim.isTold(`note:weapon:${id}`));
      if (held) {
        say(`weapon:${held}`);
      }
      // One elite modifier of V3's a wave, as with the armaments.
      const marked = [...state.enemies, ...state.arriving.hostiles].find(
        (hostile) => ELITES[hostile.eliteMod] && !sim.isTold(`note:elite:${hostile.eliteMod}`),
      );
      if (marked) {
        say(`elite:${marked.eliteMod}`);
      }
    });
    sim.on("musterBegan", () => say("muster"));
    sim.on("waveStarted", () => {
      if (sim.state.cache.ring) {
        say("cache");
      }
    });
    sim.on("ringThrown", () => say("arrestor"));
    sim.on("ramPlanted", () => say("ram"));
    sim.on("sighterAimed", () => say("sighter"));
    sim.on("arrivalsLanded", ({ hostiles }) => {
      if (hostiles.some((hostile) => hostile.type === "mite")) {
        say("mite");
      } else if (hostiles.some((hostile) => hostile.type === "shade")) {
        say("shade");
      }
    });
    sim.on("ringClosed", () => say("ring"));
    sim.on("hunterLanded", () => say("hunter"));
    // A carrier is worth a word once it is on the floor to be seen. The Hunter's own note says
    // what it drops.
    sim.on("arrivalsLanded", ({ hostiles }) => {
      if (hostiles.some((hostile) => hostile.carries && !hostile.hunter)) {
        say("carrier");
      }
    });
    sim.on("charted", ({ by }) => {
      if (by === "walk") {
        say("plot");
      }
    });
    sim.on("edgeLit", () => say("edge"));
    sim.on("districtOpened", () => say("district"));
    sim.on("grenadeEarned", () => say("grenade"));
    sim.on("groundAnnexed", () => say("annex"));
    sim.on("groundRecast", () => say("recast"));
    sim.on("shotFired", () => done("fire"));
    sim.on("meleeSwing", () => done("melee"));
    sim.on("tick", () => {
      if (sim.v3.classic) {
        return;
      }
      const state = sim.state;
      const { notes, player } = state;
      if (notes.prompt === "move" && Math.hypot(player.x - notes.from.x, player.y - notes.from.y) > 1.5) {
        done("move");
      }
      // Every wave sets a tool down somewhere; it is worth a word only once one can be seen.
      const inSight = (pickup) =>
        Math.hypot(pickup.x - player.x, pickup.y - player.y) <= FIRST_NOTE_RULES.fieldToolWithin && sim.hasClearPath(player.x, player.y, pickup.x, pickup.y);
      if (!sim.isTold("note:fieldTool") && state.pickups.some(inSight)) {
        say("fieldTool");
      }
      if (state.slagTimer !== null) {
        say("slag");
      }
    });
  });
})();
