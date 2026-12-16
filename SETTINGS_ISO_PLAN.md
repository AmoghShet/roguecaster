# Roguecaster: settings page and isometric view plan

Status: a plan, written 2026-12-17 at the owner's request ("come up with a full plan md on how we would do these changes"). Nothing in it is built. What exists so far is two picture-only tools in `dev/runs/` (`settings.js`, `iso.js` with `iso.pre.js`) and the pictures under `screenshots/settings/` and `screenshots/iso/`. Sections 3 and 4 say what would be built, section 6 in what order, section 7 what still needs the owner's word.

## 1. What is being built, and in what order

Two things, asked for together on 2026-12-16:

1. **A settings page**: master volume, music volume, sound volume, turn sensitivity. It replaces the music switch in the corner. It is for every player.
2. **An isometric view behind a secret code**: the same game seen from overhead, as a bonus mode for trying an idea. It needs a body for the player, which the first-person game has never had.

**Order: settings first, then the isometric view in three steps.** Settings is the smaller job, it goes to every player, and the isometric view has nothing to wait for from it. The isometric view is built as a playable test first and dressed afterwards, because the expensive part (the character and its animation) says nothing about whether the mode plays well.

**What the owner has already decided** (2026-12-16 and 17, from mock-ups):

| Question | Decision |
|---|---|
| Camera angle | 38 degrees above the floor, fixed. No setting for it. |
| Camera turn | 45 degrees to the grid, so floor tiles are diamonds. Fixed. |
| Lighting | The room's own lights at full, as in first person. No pool of light on the player. |
| Walls in front of the player | Cut open round the player. |
| Player figure | Design B, "the runner": lean, hunched on long legs, the icon's oval for a face. |
| Hostiles behind walls | Shown through the wall as a red outline, but only when near the player or attacking the player. Otherwise a wall hides them. |
| Mute switch | Goes, once there is a settings page. |

## 2. What does not change

- **The first-person game.** With the code off, the picture, the controls and the rules are what they are today. The test for this is strict: the same seed gives the same first-person picture before and after each step (section 5, T3).
- **The simulation's rules.** The isometric view is a camera, a body and a way of steering. Hostiles, waves, weapons, damage, modules and the refit are the same code in both views. Two small additions to the sim are inputs, not rules (4.4).
- **The first game's tables and the suites that compare against them.** Every new string and number goes in `js/data/v3.js`, none in `js/data/copy.js`.
- **The save.** Marks, licences and records are untouched. Settings are kept beside the save, not in it (3.3).
- **Menus.** The start menu, pause, refit, Foundry and Archive look and work the same in both views. Only the corner control changes, from a speaker to a gear.
- **No new dependencies, no build step.**

## 3. Settings

### 3.1 What the player sees

- **A gear in the top right corner** of the start menu and the pause screen, where the speaker is now. Pressing it opens Settings. (`screenshots/settings/3-corner-gear.png`)
- **The page**: a title, four rows, and Reset to defaults. Each row is a name, a bar of twenty segments, and its value. Back is at the head's left, as on every other page; from pause it returns to pause. (`screenshots/settings/1-settings-desktop.png`)
- **On a phone held upright**: the title on the picture, the four rows and two buttons (Back, Reset to defaults) on the lower screen. (`screenshots/settings/2-settings-upright.png`) The mock-up is a 390×664 page, where it fits. The smallest upright page the audit holds (375×548) has about 290 px of lower screen, which four two-line rows and two buttons do not fit: there each row is one line (name, bar, value). T4 holds both.

| Row | Range | Step | Default |
|---|---|---|---|
| Master volume | 0 to 100% | 5% | 100% |
| Music | 0 to 100% | 5% | 100% |
| Sounds | 0 to 100% | 5% | 100% |
| Turn sensitivity | 0.5× to 2.5× | 0.1× | 1.0× |

The defaults are today's levels, so a player who never opens the page hears and feels no change.

**How a row is worked:**

- Mouse or finger: press or drag along the bar.
- Keyboard: up and down move between rows, left and right change the row under the cursor by one step. Space and Enter act on buttons only.
- Changing Sounds plays one short sound at the new level. Music changes as the bar moves.

### 3.2 What each setting does

- **Loudness follows the square of the bar**: a bar at 50% plays at a quarter of the gain, which is about what "half as loud" sounds like. A straight line would put nearly all the change in the bottom fifth of the bar.
- **Sounds** sets the one gain every sound effect already passes through (`master` in `js/audio/audio.js`).
- **Music** scales the level the music is already set through (`setMusicLevel`), so fades and the wind-down on death keep their shape. At 0 the music is paused, as "off" does today.
- **Master** multiplies both.
- **Turn sensitivity** multiplies every turn the player makes by hand: mouse, the drag on a phone on its side, the turn wheel on a phone held upright, the drag from Fire, and the turn keys. It is applied in one place, where the sim turns a pending turn into an angle (`state.turnScale` in `js/sim/player.js`), so no input has its own copy of it. At 1.0× every one of them turns exactly as far as it does today.

**iPhone.** An iPhone ignores a volume set on a music element. The game already routes its music through WebAudio there for that reason (`musicGain`), so the Music bar should work on an iPhone as written. That is reasoned from the code and has to be heard on the owner's phone (section 5, P1).

### 3.3 Where it is kept

- One entry in the browser's storage, `roguecaster-settings`, holding the four numbers. Per device, like the save, and separate from it: clearing progress does not touch levels, and a save moved to another device does not bring them.
- **The old music switch.** A save with the music switched off (`musicOff` in the V3 save) starts with Music at 0, once; the field is then dropped. `isMusicOn`, `setMusicOn` and the `musicSetting` event leave the sim.
- A value the page cannot show (a hand-edited store) throws at load. No silent repair.

### 3.4 How it is built

| File | Change |
|---|---|
| `js/core/settings.js` (new) | The store: `get`, `set`, `reset`, `onChange`. Knows the four settings, their ranges and steps. No DOM, no sim. |
| `js/data/v3.js` | The page's words and the four rows' names (`SETTINGS_COPY`). The corner control's entry in `SCREEN_ADDITIONS` changes from `music` to `settings`. |
| `js/audio/audio.js` | Takes the store. Applies the three levels; listens for changes. |
| `js/sim/player.js`, `js/render/scene.js` | `state.turnScale`, applied where a pending turn becomes an angle; the camera's preview of a turn in progress uses the same function. |
| `js/sim/v3.js` | The music switch removed; the one-time carry-over of `musicOff`. |
| `js/main.js` | Makes the store, hands it to the audio and the interface, keeps `state.turnScale` equal to the setting. |
| `js/ui/overlay.js` | A `settings` mode (wide layout on its side). The corner button opens it. Back goes to the start menu or to pause, as the Archive's does. The rows are drawn and changed here. |
| `js/ui/nav.js` | A control marked as a bar takes left and right as "one step down, one step up" instead of moving the cursor. |
| `styles/main.css` | The rows and bars; the gear; the upright arrangement. |

### 3.5 Upright and touch

Settings is laid out for an upright phone from the start, unlike the Foundry, Archive and Controls, which still ask for the phone to be turned. It uses the rule the other upright menus follow: title on the picture, the rest on the lower screen. A finger changes a bar by pressing or dragging on it; the bar is at least a finger tall.

### 3.6 What is deliberately left out

- No separate sensitivity per input. Settings are per device, and a device has one way of turning in practice.
- No graphics options, key rebinding or language. Nothing asked for them.
- No mute button. Master at 0 is silence, two presses away.

## 4. The isometric view

### 4.1 What it is

The same run, drawn from a camera that hangs over the player and looks down at 38 degrees, turned 45 degrees to the grid. The player is a figure on the floor. On a desk the mouse points where the figure aims and the keys move it relative to the screen. It is switched on and off by a code (4.9).

It is not a true isometric projection. It is a long lens from far off (about 20 degrees of field, 17 cells away), which flattens the picture nearly as much and keeps the engine's lighting, fog and depth as they are. The pictures the owner approved were made this way.

**Why the engine can do this cheaply.** The game is not a column raycaster. It draws a 3D world mesh with a camera that already takes a position, a turn and a pitch (`renderer.setCamera`), and hostiles are 3D models. A quick test that only moved the camera produced the first pictures. The work is in what the test faked or skipped: wall tops, see-through walls, fog, steering, and the player's body.

### 4.2 Camera and lens

- **Position**: 17 cells from the player along the view line. On a 16:9 picture that takes in about 10 cells of floor front to back and 11 side to side, and the figure stands about an eighth of the picture's height.
- **Follows the player exactly.** No lag, no lead toward the cursor. First-person bob, strafe roll and recoil pitch do not apply. Shake stays, as a small shift of the whole view.
- **Lens**: the renderer gets a second lens beside the first-person one (`js/render/renderer.js`), chosen by the view.
- **Menus** keep their first-person backdrop. The isometric camera is for a run in progress.

### 4.3 The world from above

| What | Now | In the isometric view |
|---|---|---|
| Ceilings | Drawn from below | Not seen: a ceiling faces down, and faces turned away from the camera are already skipped. No change needed. |
| Wall tops | None; no first-person eye could see one | Added to the world mesh for every solid cell, with a dark plate texture (`js/render/worldmesh.js`, one new layer in `js/render/textures.js`). Built always, in both views: one mesh, and from below they are never seen. |
| Beyond the arena | Fog colour | Near-black. |
| Fog | Measured from the eye, thick (density 0.052) | Measured from the player, thin: the room stays bright and only the far side of a big arena dims. The fog's origin becomes its own value in the lighting shader; in first person it is the eye, as now. |
| Room lights | Full | Full. No lamp on the player. |
| Colour fringing at the picture's edges | Tuned for first person | Turned down; it smears the small figures. |
| First-person weapon | Drawn | Not drawn. |

**See-through walls.** A wall 1.5 cells tall hides about 1.9 cells of floor behind it at 38 degrees. Round the player, anything of a wall that stands between the camera and the player is cut away in a circle, solid in the middle and dotted at the rim; the floor is never cut and no hostile is. (`screenshots/iso/round3/6-see-through-walls.png`)

- It is a few lines in the world's fragment shader and three values the renderer sets each frame: the player's place on the picture, the player's place in the world, and the way the camera looks. With the radius at zero, which is what first person uses, it does nothing.
- The mock-up did exactly this through a patch applied as the shaders compiled, so the method is proven on a pillar and in a one-cell corridor.

**Hostiles behind walls.** The cut shows the player. It does not show a hostile standing in the strip a wall hides somewhere else in the room, and that hostile can see the player perfectly well. The owner's rule (2026-12-17): such a hostile is drawn through the wall as a faint tint, but only when it matters. Walls go on hiding everything else, so the overhead view does not hand the player the whole map.

A hostile hidden by a wall is tinted when either is true:

- **It is near.** Within 3 cells of the player. A Scout covers that in a little over a second, the slower hostiles in about two, so nothing reaches the player without having been shown.
- **It is attacking the player.** From the start of its wind-up to the end of the attack, at any distance: a Ram that has planted at the far end of a hall, a Sighter taking its lock, a Spitter about to fire. This is the wind-up the sim already has and already shows in first person as a glow; nothing new is decided per hostile. What it has sent at the player (a bolt, a lob, a ring) is tinted in flight too, for the same reason.

How it looks (changed by the owner on 2026-12-17, after seeing the first build: a pale solid shape read as a white block; `screenshots/iso/built/5-through-a-wall-three-looks.png`):

- **A red line round the hostile's shape**, with nothing filled in.
- **Near**: the line is dim. It says "something is there".
- **Attacking**: the line is at full strength. It says "this is about to hit you".
- It fades in and out over a fifth of a second, so nothing pops at the edge of the 3 cells.
- Only the part of a hostile that a wall hides is outlined. A hostile in the open is drawn as it always is.

How it is built: the hostiles' models are drawn twice more, straight after the world and before anything else, wherever the world is in front of them. The first draw marks their shapes in a stencil and paints nothing; the second draws them grown by the line's width, wherever no mark is. What is left is one line round the whole figure. The picture's depth buffer gains a stencil for this; first person draws nothing into it. The pass has its own small shader: the first build added a branch to the shader every model shares, and T3 caught first-person pixels moving.

**The Shade is the exception** (section 7, D8). Its whole design is that it moves while unseen. The plan keeps it out of the "near" rule: a Shade behind a wall is tinted only while it strikes.

### 4.4 Steering

| | First person | Isometric, on a desk |
|---|---|---|
| Aim | Mouse moves the view (pointer locked) | The figure aims at the floor under the cursor (pointer free, a reticle for a cursor) |
| Move | W A S D relative to where you face | W A S D relative to the screen: W is up the picture |
| Arrow keys | Up and down move, left and right turn | The same: up and down move (up the picture), left and right turn the figure |
| Q and E | Turn | Turn the figure |
| Fire, knife, grenades, swap, call, pause | As now | As now |

Two additions to the sim, both inputs:

- **A frame for movement** (`state.moveFrame` in `js/sim/player.js`): when set, "forward" for the keys and the stick is that direction on the floor rather than the way the player faces. The isometric view sets it to the camera's direction. Unset, movement is what it is today.
- **Aim at a point** (`sim.aimAt(x, y)`): faces the player toward a floor point, under the same conditions a turn is allowed today. The page works the point out from the cursor (`renderer` gains "the floor under this pixel").

Turn sensitivity does not apply to the mouse here; pointing has no speed.

**Keys alone** (changed 2026-12-17, after the owner's first playtest: first person can be played without a mouse, and the first build of this view could not). Every key means what it means in first person; only "forward" is up the picture. The turn keys turn the figure, which is how it is aimed with no mouse. The cursor aims from the moment the mouse moves or is pressed; a turn key takes the aim from it until the mouse moves again.

**Touch.** Both phone layouts work in this view without new controls, because the stick already feeds the same movement the keys do and so follows the screen, and the turn wheel (upright) or the drag (on its side) still turn the figure. That is enough to try the mode on a phone. Whether a second stick that points the figure would be better is decided after it has been played (section 7, D6).

### 4.5 The player figure

Design B from the mock-ups (`screenshots/iso/6-player-designs-front.png`, centre), built from the parts the hostiles are built from: the shared leg kit and gait (`js/render/rigs/kit.js`), cubes, wedges, hexes and spikes.

- **Shape**: lean, hunched forward on long two-jointed legs with spiked toes, plates down its back, one antenna.
- **Face**: the icon's oval, as a stepped, pixel oval in the icon's proportions: an ember ring, a dark core, a pale slit that glows.
- **Glow**: an ember line down the spine, so it reads from behind, which is how it is seen half the time.

**It must not be lost in a crowd.** In the mock-ups B is dark and hunched like a Scout, and in a scrum it is hard to find. Three things fix that without changing the design, and the plan takes all three (section 7, D4): ember-trimmed plates in place of the darkest ones, a stronger spine and mask, and a thin ember ring on the floor under its feet.

**The weapon in its hands** is the first-person weapon's own model with its arms left off, turned to the figure's hands. All six exist already: rifle, shotgun, lance, mortar, katana, knife. Shots and muzzle flashes start at that weapon's muzzle; today they start at the first-person weapon's.

| File | Change |
|---|---|
| `js/render/rigs/frame.js` (new) | The figure's model and its poses. |
| `js/render/player.js` (new) | Draws the figure, its weapon and its ring in the isometric view; answers "where is the muzzle". |
| `js/render/viewmodel.js` | Offers each weapon's model and colours for the figure to hold. |
| `js/render/scene.js` | Chooses camera, body or first-person weapon, and muzzle by the view. |
| `js/render/impacts.js` | Takes the muzzle from the scene, not from the first-person weapon directly. |

### 4.6 Animation

Each line is a pose or a short motion driven by something the sim already reports.

| Motion | Driven by | What it looks like |
|---|---|---|
| Stand | Nothing | A slow breath; the antenna sways. |
| Walk and run | Distance moved | The leg kit's gait at the figure's stride. The legs follow the way it moves, the body the way it aims, so it can back away while firing. |
| Aim | The player's facing | The body and weapon turn to the aim point. |
| Fire | `shotFired` | A kick back through the arms and shoulders, sized by weapon as the first-person kick is. |
| Lance wind-up, mortar lob | The weapon's own state | Brace and lean; an upward tilt for the mortar. |
| Knife | `meleeSwing` | A short sweep across the front. |
| Katana | `katanaCut` (cut 1 to 4) | Four sweeps, alternating sides, the last the widest. |
| Throw | The grenade throw | One arm back and through. |
| Hit | `playerDamaged` | A flinch away from the source. |
| Death | `runEnded` | The figure breaks into its parts, as a hostile does. The camera holds; the screen's wash-out stays as it is. |

**Built 2026-12-17, ahead of approval**, because the owner's playtest found the rifle shown for every weapon and no knife motion, and asked for it fixed. To keep to what was already approved, no motion was invented: each weapon is first person's own model, hung from a point at the figure's neck where first person has its eye, and moved by first person's own motion (the katana's four cuts and the knife's hook were both settled from strips in first person). The figure's arms are drawn from its shoulders to the weapon's hands. Strips of every motion seen from the game's camera went to the owner with the build (`screenshots/iso/built/7-motions.png`); they are the approval step.

**Each motion is approved from a picture before it is finished**: a strip of the figure at the start, middle and end of the move, seen from the game's camera. The melee and katana animations of the first-person game each took several wrong builds from words alone; a strip settled both.

### 4.7 What is on the screen

- **Crosshair**: hidden. The cursor is the reticle.
- **The line of aim** (added 2026-12-17: the owner could not see where the figure pointed, and a phone has no cursor at all): a dashed ember line from the figure to the first wall, or as far as the weapon in hand reaches. The shotgun shows the two edges of its scatter, the mortar the ring where its shell lands, the katana its reach.
- **Damage numbers**: unchanged; they already sit on the hostile.
- **Hit confirm** (the tick at the crosshair): shown at the reticle.
- **Damage direction marks**: point across the screen from the figure to the source, not round a first-person view.
- **Marks at the picture's edge for threats out of view**: mark hostiles that are off the picture, in place of hostiles outside the first-person cone.
- **Minimap, health, weapons, belt, sockets, banners**: unchanged.
- **Sound**: left and right follow the screen. First person pans a sound by where it is relative to the way you face; here that would put a hostile on the picture's left in the right ear half the time.

### 4.8 Rules that lean on the first-person view

Nothing is changed in step one. These are the places the view changes what a rule means, to be judged in play:

- **The Shade** moves freely only while it is outside a cone in front of the player with a clear line. The rule still runs from the way the figure aims. But from overhead the player can watch a Shade that the rule says is unseen.
- **Arrival.** Waves land round the player, and part of their threat was not knowing what was behind you.
- **Mites** fly at eye height because the first-person view cannot look down. Harmless here.

### 4.9 The code

- **Typed like the others**: anywhere on a desk, or in the pause screen's code line on a phone. Typed again, it turns the view off.
- **It stays on** across runs and reloads on that device until typed again, so a tester does not retype it every run. It is kept with the settings, not in the save.
- **The word** is the owner's to choose (section 7, D2).
- **It can be typed mid-run.** The view changes at once; the run goes on.

### 4.10 What is deliberately left out

- No zoom, no turning the camera, no angle setting.
- No rooms that light up as you enter, no fog of war.
- No second stick for aiming on a phone, until the mode has been played on one.
- No showing of every hostile through every wall. The tint of 4.3 is for the near and the attacking only.
- No change to any hostile, weapon or wave for this view.

## 5. Predictions and tests

Written before building, so the results can disagree with them.

**Predictions**

| | Prediction | How it is checked |
|---|---|---|
| P1 | The Music bar changes loudness on an iPhone. | The owner's phone, on a test build. |
| P2 | At 1.0× every input turns exactly as far as today. | A sim test: the angle turned for a given mouse, drag and key input is unchanged; at 2.0× it doubles. |
| P3 | The isometric view is easier: the same player gets about two waves further. | The owner plays five runs in each view; the wave each ends on. If it is not easier, the reason is likely aim or hidden hostiles, and P4 says which. |
| P4 | With the tint rule of 4.3, no hit comes from a hostile the player was never shown; and walls still hide something: on average at least a fifth of the hostiles on the picture are hidden and untinted. | Counted by the game during the same runs: for each hit, whether the hostile had been in view or tinted during its wind-up; and each second, how many hostiles on the picture are hidden with no tint. Printed on the debug overlay. If the first fails the rule has a hole; if the second is near zero, 3 cells is too generous. |
| P5 | The isometric view costs no frames: one more value per frame and some wall-top triangles. | Frame time on the owner's phone and on this Mac, both views, same seed. |

**Tests**

- **T1 Settings store** (new node suite): ranges, steps, defaults, the carry-over of the old music switch, a bad stored value throws. The music switch's present test in `tests/v3.test.js` goes with the switch.
- **T2 Sim inputs** (node): `turnScale`; `moveFrame` (the same keys move the player along the frame, not the facing); `aimAt`.
- **T3 First person is untouched**: for three fixed seeds, the first-person picture after each step equals the picture before it, pixel for pixel. The harness steps time itself and can now fix a seed (`?seed=`), so a picture should repeat exactly; the first thing T3 does is shoot one seed twice with nothing changed, to prove that it does.
- **T4 The audit** (`dev/audit.sh`) gains the Settings page at its four sizes on its side and five upright: every row reachable by arrow keys, no text cut, bars a finger tall.
- **T5 The upright run** (`dev/runs/upright.js`) gains: the gear opens Settings; a made-up finger drag moves a bar; Back returns.
- **T6 Isometric pictures** (`dev/runs/iso.js`, rewritten to drive the real mode in place of the mock-up): the open room, the corridor, behind the pillar, and a later district, each compared by eye with the approved mock-ups; and a check that the figure's place on the picture is never fully behind a wall.

## 6. Order of work

Each step ends in something that can be looked at or played. Nothing is pushed without the owner's word for that push.

| Step | What | Done when |
|---|---|---|
| 1 | **Settings.** The store, the three levels, sensitivity, the page on its side and upright, the gear, the old switch carried over and removed. | T1, T2 (`turnScale`), T4, T5 pass; all suites and the audit pass; a test build is on the owner's phone and P1 holds. Then to the main game. |
| 2 | **Isometric, playable.** The code; camera and lens; wall tops; fog from the player; see-through walls; the tint for hostiles behind walls; the two sim inputs; mouse aim and screen-relative keys; the figure in one walking pose holding the rifle; shots from its muzzle; the screen changes of 4.7. | A run can be played from the first wave to death on a desk and on a phone; T2, T3, T6 pass. To a test address, not the main game. |
| 3 | **The figure.** Every weapon in hand; the motions of 4.6, each from an approved strip; the break-apart death; the changes that make B stand out. | The owner has approved each strip and played with all six weapons. |
| 4 | **Play and decide.** Five runs each view (P3, P4). Then, as the numbers say: the tint's 3 cells, the Shade, a second stick on phones, and whether the mode goes to the main game behind its code. | The owner has the numbers and has decided. |

Steps 2 to 4 go to a test address first, as the portrait build did, because they touch code both views share (the world mesh, the lighting shader, how the sim reads movement). The code keeps the view hidden either way; the test address is for the risk to first person.

## 7. Decisions for the owner

Each has the answer the plan assumes. Only D2 has none.

| | Question | Assumed |
|---|---|---|
| D1 | The gear takes the speaker's corner, rather than Settings being a fifth line in the menu. | Yes, as mocked. |
| D2 | The code's word. | None yet. It should be one word, easy to type on a phone, and not a real game's name. |
| D3 | The view stays on across runs and reloads until the code is typed again. | Yes. |
| D4 | Design B gets ember trim, a stronger spine and mask, and a ring under its feet, so it is not lost among hostiles. | Yes. |
| D5 | The first isometric build has no new phone controls; it uses the stick and the wheel or drag that exist. | Yes. |
| D6 | A second stick for aiming on phones. | Decided in step 4, after play. |
| D7 | Isometric steps go to a test address before the main game. | Yes. |
| D8 | The Shade is left out of the "near" rule for the tint, and shows through a wall only while it strikes. | Yes. |
| D9 | "Near" for the tint is 3 cells. | Yes, to be tuned in step 4. |

## 8. Risks

- **R1 It removes the ambush.** Seeing all round takes away what a wave landing behind you did. The owner chose bright lighting over a darkness that closes round the player, knowing this. P3 measures it. If the mode is much easier, the first thing to try is darkness only far from the player, which leaves the room lit.
- **R2 Hostiles hidden behind walls.** Answered by the tint of 4.3, which shows the near and the attacking and nothing else. The risk that remains is the number: too small a "near" and a fast hostile arrives unannounced, too large and walls hide nothing, since the picture is only about 10 cells deep. P4 measures both ends.
- **R3 Animation is a matter of taste, and words fail.** Hence the strip-first rule in 4.6.
- **R4 Aiming with a wheel at a figure seen from above may feel wrong.** It works, and is how the first phone test is done; D6 is the answer if it is poor.
- **R5 A change to shared code breaks first person.** T3 is the guard, with the suites and the audit.
- **R6 The figure is small on a phone held upright**, where the picture is already half the size it is on its side. Seen only on the phone; if it is too small there, the camera stands closer in that layout.
- **R7 Sensitivity in one place changes rounding.** P2's test holds 1.0× to today's values exactly.
