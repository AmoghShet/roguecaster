(function () {
  "use strict";
  const RC = globalThis.RC;

  // Archive (v1 "wiki") copy. Card bodies come from RC.data.enemies.ENEMY_WIKI,
  // RC.data.weapons.WEAPON_WIKI, RC.data.powerups.FIELD_TOOL_WIKI and RUN_BUFF_DEFS.
  // v1's getEnemyArchiveArt (284-340) drew SVG portraits; v2 replaces it with live rigs.

  const WIKI_LORE_CARDS = [
    {
      title: "Cast-Sites",
      body: "Buried war-foundries that harden one battlefield shell per descent. The ground holds until the run ends.",
    },
    {
      title: "The Relay",
      body: "The war lattice that reopens the site, routes hostiles in, and measures frame survival under pressure.",
    },
    {
      title: "The Foundry",
      body: "Your temper cradle between descents. Marks stripped from the fallen feed back into the frame as calibrations and licenses.",
    },
    {
      title: "The World",
      body: "Not a simulation. A real machine-war underworld built by the Furnace Synod and still running after its makers died.",
    },
  ];

  // v1 renderWikiPanel 2535-2652. The three top-level entries are an accordion: opening one
  // closes the others (2640-2651).
  const ARCHIVE_SECTIONS = {
    world: {
      title: "World & Terms",
      note: "Roguecaster is a real machine-war underworld. Each descent casts one battlefield shell. The Relay keeps reopening it until the frame breaks or the pilot pulls out.",
    },
    enemies: {
      title: "Enemy Types",
      note: "Archive portraits and field notes for the hostile chassis currently in circulation.",
    },
    systems: {
      title: "Frame Systems",
      note: "Armaments change the gun line. Modules define the frame. Field tools buy space.",
    },
  };

  const ARCHIVE_LABELS = {
    armamentsTitle: "Armaments",
    fieldToolsTitle: "Field Tools",
    fieldToolMeta: "Field tool",
    moduleSectionNote: "Relay bias can surface damped, tuned, or overclocked each refit.",
    moduleFieldReady: "Field-ready",
    moduleSectionTitle(laneLabel) {
      return `${laneLabel} Modules`;
    },
    moduleRequires(upgradeLabel) {
      return `Requires ${upgradeLabel}`;
    },
    moduleMeta(laneLabel, requirement) {
      return `${laneLabel} module // ${requirement}`;
    },
    armamentMeta(family) {
      return family === "armament" ? "Armament" : "Frame gun";
    },
    enemyAttackText(enemy) {
      return enemy.ranged
        ? `Telegraph ${enemy.projectileTelegraph.toFixed(2)}s • Threat ${enemy.threatCost}`
        : `Windup ${enemy.attackWindup.toFixed(2)}s • Threat ${enemy.threatCost}`;
    },
    enemyMeta(enemy) {
      const roleLabel = `${enemy.role[0].toUpperCase()}${enemy.role.slice(1)}`;
      return `${roleLabel} role • ${ARCHIVE_LABELS.enemyAttackText(enemy)}`;
    },
    enemyEliteTags(eliteLabels) {
      return `Elite tags: ${eliteLabels.join(", ")}`;
    },
  };

  RC.data.archive = { WIKI_LORE_CARDS, ARCHIVE_SECTIONS, ARCHIVE_LABELS };
})();
