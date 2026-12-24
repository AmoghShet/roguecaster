# Measurement: boss/bosses-deep

150 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 10, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.41 (standard error 0.06), median 11, middle half 11 to 12, range 11 to 14.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 31%, 15: 0%, 20: 0%.
- Run length: median 84 s, middle half 66 to 112 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: kind,x,y,sighter 29%, brute 26%, skulker 15%, bulwark 14%, scout 9%, pod:seeder 4%, spitter 3%, shade 1%.
- Where the last blow came from: in view 41%, underfoot 33%, out of view, marked 25%, out of view, unmarked 1%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 95%. Different socket sets at the end: 142 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 150 | 0 | 0 | 0 | 0.0 | 48.8 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 150 | 104 | 20 | 8 | 4.1 | 62.3 | 100% | 85% (56% to 100%) | 2.8 / 17.4 | 0.0 |
| 12 | 46 | 36 | 25 | 8 | 4.2 | 62.9 | 90% | 100% (88% to 100%) | 2.8 / 7.8 | 0.0 |
| 13 | 10 | 5 | 28 | 9 | 5.0 | 72.8 | 100% | 100% (80% to 100%) | 4.0 / 19.3 | 0.0 |
| 14 | 5 | 5 | 28 | 9 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 10 | 2131 | 8% / 34% / 58% | 0% / 68% / 32% | - / - / - | - / - / - | 2% | - |
| 11 | 2291 | 8% / 34% / 58% | 1% / 66% / 34% | 0% / 65% / 35% | 0% / 31% / 69% | 2% | 4.4 |
| 12 | 2366 | 8% / 33% / 59% | 4% / 58% / 38% | 4% / 61% / 35% | 2% / 32% / 67% | 1% | 3.3 |
| 13 | 2450 | 8% / 32% / 60% | 3% / 64% / 32% | 5% / 76% / 19% | 0% / 41% / 59% | 2% | 3.6 |
| 14 | 2663 | 8% / 32% / 60% | 4% / 38% / 59% | 4% / 61% / 36% | 0% / 25% / 75% | 1% | 2.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 10 | 0% | 0% | - | - | Foundry 38%, Quench Hall 53%, Slag Deep 8% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 37%, Quench Hall 52%, Slag Deep 11% | Foundry 3%, Quench Hall 97% | Foundry 2%, Quench Hall 98% |
| 12 | 3% | 0% | 1% | 0% | Foundry 36%, Quench Hall 50%, Slag Deep 14% | Foundry 12%, Quench Hall 87%, Slag Deep 1% | Foundry 7%, Quench Hall 92%, Slag Deep 1% |
| 13 | 3% | 0% | 0% | 0% | Foundry 36%, Quench Hall 48%, Slag Deep 16% | Foundry 14%, Quench Hall 86% | Foundry 17%, Quench Hall 83% |
| 14 | 3% | 0% | 0% | 0% | Foundry 37%, Quench Hall 47%, Slag Deep 16% | Foundry 23%, Quench Hall 77% | Foundry 18%, Quench Hall 82% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 10 | 0 | strike 100% | blackheat 100% | 13% | 0% | blackheat 100% | 98% / 2% / 0% / 0% |
| 11 | 143 | other 57%, strike 34%, shot 5%, floor 5% | kind,x,y,sighter 56%, skulker 10%, brute 9%, bulwark 7%, scout 7% | 33% | 2% | skulker 26%, brute 20%, spitter 18%, bulwark 16% | 73% / 22% / 5% / 1% |
| 12 | 127 | strike 91%, shot 5%, floor 4%, other 0% | brute 30%, skulker 28%, scout 25%, spitter 5%, bulwark 4% | 42% | 4% | skulker 35%, brute 27%, scout 22%, spitter 8% | 69% / 23% / 7% / 1% |
| 13 | 114 | strike 80%, floor 8%, other 8%, shot 4% | skulker 27%, scout 23%, bulwark 15%, brute 15%, pod:seeder 8% | 34% | 0% | skulker 36%, brute 22%, scout 20%, bulwark 15% | 79% / 17% / 4% / 1% |
| 14 | 135 | strike 99%, floor 1% | skulker 85%, brute 6%, shade 5%, scout 3%, pod:seeder 1% | 58% | 5% | skulker 94%, scout 6% | 60% / 24% / 12% / 3% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 10 | 2% | 8% | 1% | 0.0 |
| 11 | 9% | 5% | 2% | 0.0 |
| 12 | 11% | 7% | 2% | 0.0 |
| 13 | 8% | 12% | 2% | 0.2 |
| 14 | 20% | 8% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 10 | 5.2 | rifle 96%, shotgun 2%, lance 2% | - |
| 11 | 8.7 | rifle 92%, shotgun 5%, lance 2%, mortar 1% | rifle 65%, lance 17%, shotgun 11%, melee 3%, katana 3%, aux 1% |
| 12 | 9.8 | rifle 87%, shotgun 7%, lance 6%, mortar 0% | rifle 45%, lance 25%, shotgun 12%, katana 9%, melee 8%, aux 1% |
| 13 | 15.2 | rifle 93%, lance 4%, shotgun 3% | rifle 53%, lance 20%, katana 13%, shotgun 5%, melee 5%, aux 3% |
| 14 | 5.4 | rifle 90%, lance 7%, shotgun 3% | rifle 36%, katana 36%, lance 21%, melee 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 10 | - |
| 11 | spitter 23%, scout 16%, brute 16%, skulker 11%, sighter 10%, seeder 9%, relay 7%, bulwark 7% |
| 12 | brute 21%, scout 19%, skulker 16%, spitter 11%, bulwark 7%, mite 7%, relay 7%, seeder 6%, arrestor 4% |
| 13 | scout 21%, mite 16%, brute 15%, spitter 13%, skulker 11%, relay 6%, bulwark 6%, seeder 4%, arrestor 3% |
| 14 | skulker 32%, brute 19%, spitter 12%, scout 11%, shade 7%, relay 6%, bulwark 6%, seeder 4%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| shotgun | 34 | 0 | 0 |
| dorsalSheath | 30 | 5 | 3 |
| nanosplice | 27 | 1 | 5 |
| fractureRail | 25 | 3 | 2 |
| anchorCradle | 24 | 16 | 1 |
| scavenger | 23 | 15 | 0 |
| deflectorMantle | 23 | 1 | 0 |
| reverbChamber | 23 | 3 | 4 |
| reservoirMesh | 22 | 4 | 1 |
| piercing | 22 | 2 | 2 |
| slipstreamBaffles | 22 | 17 | 2 |
| magClamp | 22 | 11 | 0 |
| kitingProtocol | 21 | 14 | 1 |
| reaperLoop | 21 | 1 | 1 |
| shockWeave | 21 | 4 | 2 |
| disruptor | 20 | 11 | 0 |
| glassChamber | 20 | 5 | 3 |
| chokeChamber | 19 | 4 | 0 |
| sunderArray | 19 | 1 | 4 |
| burstChamber | 19 | 2 | 5 |
| mortar | 18 | 0 | 0 |
| strideProtocol | 18 | 8 | 1 |
| execution | 18 | 2 | 1 |
| threatReader | 18 | 11 | 0 |
| ablativePlates | 17 | 2 | 0 |
| lance | 16 | 0 | 0 |
| counterCircuit | 16 | 1 | 2 |
| wakeLattice | 15 | 7 | 0 |
| barbMesh | 14 | 1 | 4 |
| katana | 13 | 0 | 0 |
| aegisLattice | 13 | 1 | 0 |
