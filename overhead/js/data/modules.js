(function () {
  "use strict";
  const RC = globalThis.RC;

  const { distance } = RC.core.math;
  const { RUN_BUFF_LANES } = RC.data.constants;

  // Hook contract (v1 call sites in brackets). Every RUN_BUFF_DEFS hook takes `sim` first so the
  // caller has one calling convention; bodies are otherwise v1 verbatim.
  //   apply(sim, stats, scale, slotKey)                  [recomputePlayerStats, 3060]
  //   onHit(sim, enemy, damage, scale, slotKey, shotCtx) [applyRunBuffHitEffects, 4085]
  //   onDamage(sim, source, scaledDamage, scale, slotKey, entry) [damagePlayer, 3992]
  //   onKill(sim, enemy, slotKey, scale)                 [removeEnemy, 4053; no module defines it]
  //   onAcquire(sim, previous, slotKey, scale, offer)    [equipRunBuff, 3133; no module defines it]
  // `scale` is getRunBuffOutputScale(): lane match (1 or 0.5) times the variant's powerScale.
  // kitingProtocol, slipstreamBaffles and piercing read sim.state.time, so apply() is re-run
  // every tick (v1 applyPowerups -> recomputePlayerStats).

  const MODULE_VARIANTS = [
    { id: "damped", label: "Damped", scale: 0.82, weight: 0.24 },
    { id: "tuned", label: "Tuned", scale: 1, weight: 0.52 },
    { id: "overclocked", label: "Overclocked", scale: 1.18, weight: 0.24 },
  ];

  const RUN_BUFF_DEFS = {
    glassChamber: {
      lane: "aggression",
      label: "Glass Chamber",
      summary: "+35% damage.",
      drawback: "-20 max health.",
      description: "Hit harder immediately, but every mistake costs more.",
      color: "#ff8c68",
      apply(sim, stats, scale = 1) {
        stats.damage *= 1 + 0.35 * scale;
        stats.maxHealth -= 20 * scale;
      },
    },
    burstChamber: {
      lane: "aggression",
      label: "Burst Chamber",
      summary: "-20% shot cooldown.",
      drawback: "2x spread.",
      description: "Pushes tempo harder, but precision gets looser.",
      color: "#ffd166",
      apply(sim, stats, scale = 1) {
        stats.fireRate *= 1 - 0.2 * scale;
        stats.spread *= 1 + scale;
      },
    },
    reverbChamber: {
      lane: "aggression",
      label: "Reverb Chamber",
      summary: "Hits echo for 8 nearby damage.",
      drawback: "+12% shot cooldown.",
      description: "Breaks clusters faster, but drags chamber tempo.",
      color: "#ff9b7f",
      apply(sim, stats, scale = 1) {
        stats.fireRate *= 1 + 0.12 * scale;
      },
      onHit(sim, enemy, _damage, scale = 1) {
        for (const other of sim.state.enemies) {
          if (other === enemy || other.health <= 0) {
            continue;
          }
          if (distance(enemy.x, enemy.y, other.x, other.y) <= 0.95) {
            sim.applyAuxDamage(other, 8 * scale, "#ffb68c");
          }
        }
      },
    },
    ablativePlates: {
      lane: "survival",
      label: "Ablative Plates",
      summary: "+22 max health.",
      drawback: "-12% move speed.",
      description: "Gain more room for errors, but reposition more slowly.",
      color: "#ffd27a",
      apply(sim, stats, scale = 1) {
        stats.maxHealth += 22 * scale;
        stats.moveSpeed *= 1 - 0.12 * scale;
      },
    },
    nanosplice: {
      lane: "survival",
      label: "Nanosplice",
      summary: "+3 regen/sec.",
      drawback: "-15% max health.",
      description: "Makes reset windows more valuable, but lowers your buffer.",
      color: "#8dffd8",
      apply(sim, stats, scale = 1) {
        stats.regenRate += 3 * scale;
        stats.maxHealth *= 1 - 0.15 * scale;
      },
    },
    reservoirMesh: {
      lane: "survival",
      label: "Reservoir Mesh",
      summary: "-28% regen delay.",
      drawback: "+10% shot cooldown.",
      description: "Lets recovery start sooner, but shaves some tempo.",
      color: "#ffe091",
      apply(sim, stats, scale = 1) {
        stats.regenDelay *= 1 - 0.28 * scale;
        stats.fireRate *= 1 + 0.1 * scale;
      },
    },
    kitingProtocol: {
      lane: "utility",
      label: "Kiting Protocol",
      summary: "+18% move speed after 0.5s without firing.",
      drawback: "-10% damage.",
      description: "Rewards patient repositioning instead of constant spam.",
      color: "#71d4ff",
      apply(sim, stats, scale = 1) {
        stats.damage *= 1 - 0.1 * scale;
        if (sim.state.time - sim.state.player.lastShotAt > 0.5) {
          stats.moveSpeed *= 1 + 0.18 * scale;
        }
      },
    },
    disruptor: {
      lane: "utility",
      label: "Disruptor Rounds",
      summary: "Hits slow enemies by 15% for 1.5s.",
      drawback: "-15% damage.",
      description: "Trades burst for control and easier disengages.",
      color: "#a6d3ff",
      apply(sim, stats, scale = 1) {
        stats.damage *= 1 - 0.15 * scale;
      },
      onHit(sim, enemy, _damage, scale = 1) {
        enemy.slowUntil = Math.max(enemy.slowUntil || 0, sim.state.time + 1.5);
        enemy.slowFactor = Math.min(enemy.slowFactor || 1, 1 - 0.15 * scale);
      },
    },
    slipstreamBaffles: {
      lane: "utility",
      label: "Slipstream Baffles",
      summary: "+12% move speed while firing.",
      drawback: "+18% spread.",
      description: "Lets aggressive strafing hold pace, but broadens the cone.",
      color: "#7ad7ff",
      apply(sim, stats, scale = 1) {
        stats.spread *= 1 + 0.18 * scale;
        if (sim.state.time - sim.state.player.lastShotAt < 0.24) {
          stats.moveSpeed *= 1 + 0.12 * scale;
        }
      },
    },
    execution: {
      lane: "aggression",
      label: "Execution Circuit",
      summary: "+50% damage above 75% enemy health.",
      drawback: "-20% damage below 35% enemy health.",
      description: "Open fights faster, but finishing power gets worse.",
      color: "#ff7b9c",
      unlockedBy: "aggressionLicense",
      apply() {},
    },
    piercing: {
      lane: "aggression",
      label: "Piercing Chamber",
      summary: "Shots pierce 1 enemy.",
      drawback: "-15% move speed while firing.",
      description: "Rewards lined-up shots, but punishes panic spam.",
      color: "#ffb563",
      unlockedBy: "aggressionLicense",
      apply(sim, stats, scale = 1) {
        stats.pierceCount += scale;
        if (sim.state.time - sim.state.player.lastShotAt < 0.24) {
          stats.moveSpeed *= 1 - 0.15 * scale;
        }
      },
    },
    sunderArray: {
      lane: "aggression",
      label: "Sunder Array",
      summary: "+26% damage to brutes and elites.",
      drawback: "-10 max health.",
      description: "Sharpens pressure into hard targets, but trims your buffer.",
      color: "#ff958f",
      unlockedBy: "aggressionLicense",
      apply(sim, stats, scale = 1) {
        stats.maxHealth -= 10 * scale;
      },
    },
    reaperLoop: {
      lane: "survival",
      label: "Reaper Loop",
      summary: "Heal 4 on kill.",
      drawback: "Passive regen disabled.",
      description: "Stability now comes from clean kills, not downtime.",
      color: "#ff6f91",
      unlockedBy: "survivalLicense",
      apply(sim, stats, scale = 1) {
        stats.killHeal += 4 * scale;
        stats.regenRate *= 1 - scale;
      },
    },
    aegisLattice: {
      lane: "survival",
      label: "Aegis Lattice",
      summary: "+18% damage reduction.",
      drawback: "+15% shot cooldown.",
      description: "Lets you survive more mistakes, but lowers tempo.",
      color: "#c7a2ff",
      unlockedBy: "survivalLicense",
      apply(sim, stats, scale = 1) {
        stats.damageReduction += 0.18 * scale;
        stats.fireRate *= 1 + 0.15 * scale;
      },
    },
    shockWeave: {
      lane: "survival",
      label: "Shock Weave",
      summary: "Taking damage slows nearby hostiles by 26% for 1.4s.",
      drawback: "-10% move speed.",
      description: "Punishes a breach for touching you, but drags stride speed.",
      color: "#ffd0a2",
      unlockedBy: "survivalLicense",
      apply(sim, stats, scale = 1) {
        stats.moveSpeed *= 1 - 0.1 * scale;
      },
      onDamage(sim, source, _damage, scale = 1) {
        const pulseX = source?.x ?? sim.state.player.x;
        const pulseY = source?.y ?? sim.state.player.y;
        for (const enemy of sim.state.enemies) {
          if (enemy.health <= 0) {
            continue;
          }
          if (distance(pulseX, pulseY, enemy.x, enemy.y) <= 1.9) {
            enemy.slowUntil = Math.max(enemy.slowUntil || 0, sim.state.time + 1.4);
            enemy.slowFactor = Math.min(enemy.slowFactor || 1, 1 - 0.26 * scale);
          }
        }
      },
    },
    scavenger: {
      lane: "utility",
      label: "Scavenger Protocol",
      summary: "+25% pickup drop chance and +1 banked point from brutes/spitters.",
      drawback: "+12% next-wave threat budget.",
      description: "Improves comeback tools, but the director responds to your greed.",
      color: "#9fffb8",
      unlockedBy: "utilityLicense",
      apply(sim, stats, scale = 1) {
        stats.pickupDropChance += 0.25 * scale;
        stats.bonusBankPoints += scale;
        stats.threatBudgetMultiplier *= 1 + 0.12 * scale;
      },
    },
    threatReader: {
      lane: "utility",
      label: "Threat Reader",
      summary: "Enemy telegraphs last 20% longer and elites are marked on spawn.",
      drawback: "-8% move speed.",
      description: "Reads danger earlier, but trades away a little agility.",
      color: "#9ed8ff",
      unlockedBy: "utilityLicense",
      apply(sim, stats, scale = 1) {
        stats.telegraphScale *= 1 + 0.2 * scale;
        stats.moveSpeed *= 1 - 0.08 * scale;
        stats.eliteMarkIntensity = Math.max(stats.eliteMarkIntensity, scale);
      },
    },
    magClamp: {
      lane: "utility",
      label: "Mag Clamp",
      summary: "+22% hit window.",
      drawback: "+12% shot cooldown.",
      description: "Lets shots hold a wider line, but drags chamber cadence.",
      color: "#a9e5ff",
      unlockedBy: "utilityLicense",
      apply(sim, stats, scale = 1) {
        stats.aimAssist *= 1 + 0.22 * scale;
        stats.fireRate *= 1 + 0.12 * scale;
      },
    },
  };

  // v1 1348-1354.
  function getRunBuffScale(slotKey, buff) {
    return slotKey === buff.lane ? 1 : 0.5;
  }

  // V3: a tempered module is this much stronger per level, in what it gives and what it takes.
  const TEMPER_STEP = 1.33;

  function getRunBuffOutputScale(slotKey, buff, entry = null) {
    return getRunBuffScale(slotKey, buff) * (entry?.powerScale ?? 1) * TEMPER_STEP ** (entry?.temper ?? 0);
  }

  // v1 1364-1377, with the saved upgrade levels passed in instead of read from state.
  function getAvailableRunBuffIdsForLane(lane, persistentUpgrades) {
    return Object.entries(RUN_BUFF_DEFS)
      .filter(([, buff]) => {
        if (buff.lane !== lane) {
          return false;
        }
        if (buff.unlockedBy && !((persistentUpgrades[buff.unlockedBy] || 0) > 0)) {
          return false;
        }
        return true;
      })
      .map(([id]) => id);
  }

  // v1 getShotDamage 4061-4078: the module part of the shot damage pipeline. `equipped` is the
  // lane-ordered list [{ id, scale }] that v1's eachRunBuffDefinition visits. Brace blocking
  // (4079-4082) is applied by the sim after this.
  function scaleShotDamage(damage, enemy, equipped) {
    const healthRatio = enemy.health / Math.max(enemy.maxHealth, 1);
    for (const { id, scale } of equipped) {
      if (id !== "execution") {
        if (id === "sunderArray" && (enemy.type === "brute" || enemy.isElite)) {
          damage *= 1 + 0.26 * scale;
        }
        continue;
      }
      if (healthRatio > 0.75) {
        damage *= 1 + 0.5 * scale;
      } else if (healthRatio < 0.35) {
        damage *= 1 - 0.2 * scale;
      }
    }
    return damage;
  }

  // v1 1336-1338, 1389-1402: display strings for a slotted or offered module.
  function formatPercent(value) {
    return `${Math.round(value)}%`;
  }

  function getRunBuffDisplayName(entry) {
    // V3: a module may be one of its own (RC.data.v3.MODULES), which loads after this file.
    const buff = entry?.id ? RUN_BUFF_DEFS[entry.id] || RC.data.v3.MODULES[entry.id] : null;
    if (!buff) {
      return "";
    }
    // "Mk II" after one tempering, "Mk III" after two.
    const mark = entry.temper ? ` // Mk ${"I".repeat(entry.temper + 1)}` : "";
    return `${buff.label} // ${entry.variantLabel}${mark}`;
  }

  function getSlotPowerLabel(slotKey, buff, entry = null) {
    const aligned = getRunBuffScale(slotKey, buff) === 1;
    return `${aligned ? "Matched" : "Cross-wired"} // ${formatPercent(
      getRunBuffOutputScale(slotKey, buff, entry) * 100,
    )} output`;
  }

  function emptyRunBuffLoadout() {
    return Object.fromEntries(RUN_BUFF_LANES.map((lane) => [lane, null]));
  }

  RC.data.modules = {
    MODULE_VARIANTS,
    TEMPER_STEP,
    RUN_BUFF_DEFS,
    getRunBuffScale,
    getRunBuffOutputScale,
    getAvailableRunBuffIdsForLane,
    scaleShotDamage,
    formatPercent,
    getRunBuffDisplayName,
    getSlotPowerLabel,
    emptyRunBuffLoadout,
  };
})();
