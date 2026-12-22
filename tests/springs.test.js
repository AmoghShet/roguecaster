"use strict";

// The springs that carry recoil, flinches and the view's kick (js/core/math.js): they travel the
// same at any frame rate.
// Run: node tests/springs.test.js   (no dependencies; exits non-zero on any failure)

const { CORE_AND_DATA, loadV2, createChecker } = require("./harness.js");

const RC = loadV2(CORE_AND_DATA);
const { check, report } = createChecker();
const { createSpring, stepSpring } = RC.core.math;

// A kick of `impulse`, then `seconds` of frames `rate` to the second: where the spring is at the
// end of each sixtieth, and the furthest it went.
function travel(rate, impulse = 7, seconds = 0.5, stiffness = 260, damping = 22) {
  const spring = createSpring();
  spring.v = impulse;
  const sixtieths = [];
  let furthest = 0;
  const frames = Math.round(seconds * rate);
  for (let frame = 1; frame <= frames; frame += 1) {
    stepSpring(spring, 0, stiffness, damping, 1 / rate);
    furthest = Math.max(furthest, Math.abs(spring.x));
    if ((frame * 60) % rate === 0) {
      sixtieths.push(spring.x);
    }
  }
  return { sixtieths, furthest };
}

// What a spring stepped once a frame by the frame's own length did, which is what the game did.
function byTheFrame(rate, impulse = 7, seconds = 0.5, stiffness = 260, damping = 22) {
  const spring = { x: 0, v: impulse };
  let furthest = 0;
  for (let frame = 0; frame < Math.round(seconds * rate); frame += 1) {
    spring.v += ((0 - spring.x) * stiffness - spring.v * damping) / rate;
    spring.x += spring.v / rate;
    furthest = Math.max(furthest, Math.abs(spring.x));
  }
  return furthest;
}

const at60 = travel(60);
const at30 = travel(30);
const at120 = travel(120);
const near = (a, b) => Math.abs(a - b) < 1e-9;

check("at sixty frames a second a spring goes exactly as it always did", at60.furthest === byTheFrame(60));
check("at thirty it is where sixty has it, every thirtieth", at30.sixtieths.every((x, i) => near(x, at60.sixtieths[i * 2 + 1])), `${at30.furthest} against ${at60.furthest}`);
check("and travels as far, where it used to travel under half", near(at30.furthest, Math.max(...at30.sixtieths.map(Math.abs))) && at30.furthest > at60.furthest * 0.9 && byTheFrame(30) < at60.furthest * 0.5, `${at30.furthest}, was ${byTheFrame(30)}, sixty ${at60.furthest}`);
check("at a hundred and twenty it is where sixty has it, every sixtieth", at120.sixtieths.every((x, i) => near(x, at60.sixtieths[i])));
check("and travels exactly as far", at120.furthest === at60.furthest, `${at120.furthest} against ${at60.furthest}`);

// Frames of uneven length, as a real screen gives: the same travel, and no time lost.
{
  const spring = createSpring();
  spring.v = 7;
  let furthest = 0;
  let time = 0;
  for (const ms of [16.2, 17.1, 16.7, 16.6, 33.4, 8.3, 8.4, 16.7, 16.9, 16.4, 50, 16.7, 16.7, 16.6, 16.8]) {
    stepSpring(spring, 0, 260, 22, ms / 1000);
    time += ms / 1000;
    furthest = Math.max(furthest, Math.abs(spring.x));
  }
  check("uneven frames reach the same furthest point", near(furthest, at60.furthest), `${furthest} against ${at60.furthest}`);
  check("and the spring is never more than half a step behind the clock", Math.abs(spring.left) <= 1 / 120 + 1e-9, `${spring.left}`);
}

report("springs");
