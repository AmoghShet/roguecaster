# Measurement: boss2-from10

120 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 10, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.38 (standard error 0.07), median 11, middle half 11 to 12, range 10 to 14.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 31%, 15: 0%, 20: 0%.
- Run length: median 96 s, middle half 76 to 127 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: kind,x,y,sighter 32%, brute 19%, skulker 13%, scout 9%, bulwark 8%, spitter 6%, pod:seeder 5%, blackheat 5%.
- Where the last blow came from: in view 42%, underfoot 38%, out of view, marked 20%, out of view, unmarked 1%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 88%. Different socket sets at the end: 116 in 120 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 120 | 6 | 0 | 0 | 0.0 | 54.5 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 114 | 77 | 20 | 8 | 4.1 | 65.8 | 100% | 100% (64% to 100%) | 3.7 / 16.3 | 0.0 |
| 12 | 37 | 25 | 24 | 8 | 4.1 | 63.2 | 97% | 100% (80% to 100%) | 3.1 / 10.8 | 0.0 |
| 13 | 12 | 9 | 27 | 9 | 5.1 | 94.0 | 100% | 91% (88% to 95%) | 9.0 / 9.1 | 0.0 |
| 14 | 3 | 3 | 28 | 9 | 5.0 | - | 98% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 10 | 1568 | 12% / 37% / 52% | 0% / 49% / 51% | - / - / - | - / - / - | 4% | - |
| 11 | 1926 | 10% / 36% / 54% | 0% / 65% / 35% | 0% / 66% / 34% | 0% / 26% / 74% | 2% | 4.3 |
| 12 | 1995 | 9% / 35% / 56% | 1% / 63% / 36% | 2% / 63% / 36% | 1% / 37% / 62% | 2% | 3.2 |
| 13 | 2083 | 9% / 34% / 57% | 2% / 71% / 27% | 3% / 73% / 24% | 0% / 37% / 63% | 1% | 3.1 |
| 14 | 2266 | 8% / 34% / 59% | 0% / 81% / 19% | 0% / 88% / 12% | 0% / 53% / 47% | 1% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 10 | 0% | 0% | - | - | Foundry 52%, Quench Hall 48% | Quench Hall 100% | - |
| 11 | 5% | 0% | 0% | 0% | Foundry 44%, Quench Hall 43%, Slag Deep 13% | Foundry 1%, Quench Hall 99%, Slag Deep 0% | Foundry 0%, Quench Hall 100%, Slag Deep 0% |
| 12 | 4% | 0% | 0% | 0% | Foundry 43%, Quench Hall 41%, Slag Deep 17% | Foundry 4%, Quench Hall 94%, Slag Deep 2% | Foundry 2%, Quench Hall 97%, Slag Deep 1% |
| 13 | 4% | 0% | 0% | 0% | Foundry 41%, Quench Hall 40%, Slag Deep 20% | Foundry 3%, Quench Hall 96%, Slag Deep 1% | Foundry 3%, Quench Hall 95%, Slag Deep 1% |
| 14 | 5% | 0% | 0% | 0% | Foundry 37%, Quench Hall 42%, Slag Deep 21% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 10 | 35 | strike 100% | blackheat 100% | 17% | 0% | blackheat 100% | 97% / 3% / 0% / 0% |
| 11 | 145 | other 54%, strike 31%, shot 9%, floor 6% | kind,x,y,sighter 54%, brute 11%, spitter 9%, scout 8%, skulker 7% | 29% | 2% | spitter 30%, skulker 21%, scout 19%, brute 18% | 72% / 23% / 4% / 0% |
| 12 | 122 | strike 86%, shot 9%, floor 5% | skulker 33%, scout 22%, brute 18%, spitter 9%, bulwark 6% | 43% | 2% | skulker 42%, scout 18%, brute 16%, spitter 8% | 71% / 21% / 7% / 1% |
| 13 | 127 | strike 60%, other 16%, shot 15%, floor 10% | skulker 25%, scout 24%, kind,x,y,sighter 16%, spitter 15%, pod:seeder 9% | 35% | 0% | skulker 53%, spitter 24%, scout 12%, brute 11% | 69% / 25% / 6% / 1% |
| 14 | 170 | strike 85%, floor 15% | skulker 76%, pod:seeder 15%, scout 9% | 41% | 2% | skulker 85%, scout 15% | 68% / 28% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 10 | 8% | 13% | 3% | 0.0 |
| 11 | 8% | 3% | 1% | 0.0 |
| 12 | 10% | 6% | 2% | 0.0 |
| 13 | 9% | 1% | 0% | 0.0 |
| 14 | 11% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 10 | 6.7 | rifle 96%, shotgun 2%, lance 2% | - |
| 11 | 8.9 | rifle 94%, shotgun 3%, lance 2%, mortar 0% | rifle 69%, lance 13%, shotgun 10%, katana 3%, melee 3%, aux 1% |
| 12 | 8.9 | rifle 93%, shotgun 4%, lance 2%, mortar 1% | rifle 54%, katana 14%, melee 11%, lance 10%, shotgun 9%, aux 1% |
| 13 | 8.6 | rifle 97%, lance 1%, shotgun 1%, mortar 0% | rifle 54%, katana 23%, lance 10%, melee 9%, shotgun 3%, aux 1% |
| 14 | 17.3 | rifle 100% | katana 77%, rifle 19%, aux 2%, melee 2% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 10 | - |
| 11 | spitter 24%, brute 17%, scout 16%, skulker 10%, sighter 10%, seeder 9%, relay 7%, bulwark 7% |
| 12 | scout 18%, skulker 17%, brute 17%, mite 14%, spitter 11%, bulwark 6%, relay 6%, seeder 4%, arrestor 4% |
| 13 | scout 25%, brute 15%, spitter 14%, skulker 10%, bulwark 8%, relay 6%, seeder 6%, mite 5%, ram 5% |
| 14 | skulker 33%, scout 17%, spitter 12%, brute 11%, shade 7%, bulwark 6%, relay 6%, seeder 4%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| execution | 24 | 3 | 3 |
| reaperLoop | 23 | 2 | 3 |
| strideProtocol | 23 | 15 | 0 |
| ablativePlates | 23 | 2 | 1 |
| shotgun | 21 | 0 | 0 |
| slipstreamBaffles | 21 | 10 | 0 |
| glassChamber | 20 | 3 | 5 |
| barbMesh | 19 | 3 | 4 |
| wakeLattice | 19 | 9 | 0 |
| shockWeave | 19 | 0 | 0 |
| disruptor | 18 | 9 | 0 |
| anchorCradle | 18 | 11 | 1 |
| piercing | 18 | 3 | 1 |
| magClamp | 17 | 9 | 1 |
| fractureRail | 17 | 2 | 3 |
| dorsalSheath | 17 | 3 | 2 |
| counterCircuit | 17 | 2 | 2 |
| aegisLattice | 17 | 4 | 1 |
| reservoirMesh | 17 | 3 | 1 |
| sunderArray | 16 | 3 | 3 |
| reverbChamber | 15 | 4 | 5 |
| burstChamber | 15 | 5 | 3 |
| threatReader | 14 | 8 | 0 |
| chokeChamber | 14 | 1 | 1 |
| deflectorMantle | 11 | 0 | 1 |
| mortar | 10 | 0 | 0 |
| scavenger | 10 | 4 | 1 |
| nanosplice | 8 | 2 | 3 |
| katana | 6 | 0 | 0 |
| lance | 6 | 0 | 0 |
| kitingProtocol | 5 | 2 | 0 |
