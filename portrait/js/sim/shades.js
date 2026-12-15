(function () {
  "use strict";
  const RC = globalThis.RC;
  const proto = RC.sim.proto;
  const { SHADE_RULES, EDGE_RULES } = RC.data.v3;
  const { normalizeAngle } = RC.core.math;

  // The Shade (V3, SHADE_RULES). It chases as a Scout does. hostile.watched is whether the frame
  // has it in view with nothing between them, by the rule the view's edge marks use; watched, it
  // moves at SHADE_RULES.watched cells a second whatever its own speed.
  // Event: "shadeStirred" { shade }, as it moves unseen within hearing.
  proto.isWatched = function (hostile) {
    const { player } = this.state;
    const bearing = Math.atan2(hostile.y - player.y, hostile.x - player.x);
    return Math.abs(normalizeAngle(bearing - player.angle)) <= EDGE_RULES.cone && this.hasClearPath(player.x, player.y, hostile.x, hostile.y);
  };

  proto.runUnseenStalkerBehavior = function (enemy, context) {
    const state = this.state;
    const chase = this.runMeleeChaserBehavior(enemy, context);
    enemy.watched = this.isWatched(enemy);
    if (!enemy.watched && (chase.moveX || chase.moveY) && context.distToPlayer <= SHADE_RULES.heard && state.time >= (enemy.stirAt || 0)) {
      enemy.stirAt = state.time + SHADE_RULES.stir;
      this.playSfx("shadeStir", {}, enemy);
      this.emit("shadeStirred", { shade: enemy });
    }
    // Held still under the frame's eye: the model reads this as a Bulwark's reads its brace.
    return { ...chase, speedScale: enemy.watched ? SHADE_RULES.watched / enemy.speed : 1, shielded: enemy.watched };
  };
})();
