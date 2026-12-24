# Measurement: boss3-from10

120 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 10, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.37 (standard error 0.07), median 11, middle half 11 to 11, range 11 to 16.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 25%, 15: 1%, 20: 0%.
- Run length: median 88 s, middle half 74 to 107 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: kind,x,y,sighter 33%, brute 22%, scout 14%, skulker 12%, bulwark 7%, spitter 6%, pod:seeder 3%, ram 2%.
- Where the last blow came from: in view 38%, underfoot 37%, out of view, marked 24%, out of view, unmarked 1%.
- Refits per run: median 1. Different modules offered in a run: median 3. Runs ending with three sockets full: 96%. Different socket sets at the end: 111 in 120 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 120 | 0 | 0 | 0 | 0.0 | 51.4 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 120 | 90 | 20 | 8 | 4.1 | 56.0 | 100% | 97% (70% to 100%) | 2.0 / 19.7 | 0.0 |
| 12 | 30 | 23 | 25 | 8 | 4.1 | 46.2 | 99% | 79% (74% to 100%) | 1.9 / 10.3 | 0.0 |
| 13 | 7 | 2 | 26 | 8 | 5.0 | 38.6 | 86% | 89% (75% to 100%) | 7.0 / 8.6 | 0.0 |
| 14 | 5 | 4 | 27 | 9 | 5.0 | 52.4 | 80% | 34% (34% to 34%) | 0.0 / 0.0 | 0.0 |
| 15 | 1 | 0 | 0 | 0 | 0.0 | 55.0 | 45% | 0% (0% to 0%) | - / - | 0.0 |
| 16 | 1 | 1 | 31 | 9 | 6.0 | - | 98% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 10 | 1568 | 12% / 37% / 52% | 3% / 39% / 58% | - / - / - | - / - / - | 7% | - |
| 11 | 1925 | 10% / 36% / 54% | 1% / 64% / 35% | 0% / 65% / 35% | 0% / 26% / 73% | 2% | 4.0 |
| 12 | 2013 | 10% / 35% / 55% | 9% / 60% / 31% | 6% / 65% / 29% | 2% / 36% / 63% | 1% | 3.8 |
| 13 | 2084 | 9% / 35% / 56% | 1% / 65% / 34% | 0% / 68% / 32% | 1% / 22% / 76% | 3% | 5.2 |
| 14 | 2192 | 9% / 35% / 56% | 15% / 53% / 33% | 18% / 40% / 42% | 12% / 28% / 60% | 1% | 4.4 |
| 15 | 2418 | 10% / 35% / 55% | 9% / 44% / 47% | - / - / - | - / - / - | 6% | - |
| 16 | 2648 | 9% / 36% / 55% | 0% / 35% / 65% | 0% / 33% / 67% | 0% / 0% / 100% | 0% | 3.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 10 | 24% | 62% | - | - | Foundry 52%, Quench Hall 48% | Foundry 21%, Quench Hall 79% | - |
| 11 | 5% | 0% | 0% | 0% | Foundry 44%, Quench Hall 43%, Slag Deep 13% | Foundry 2%, Quench Hall 98% | Foundry 1%, Quench Hall 99% |
| 12 | 4% | 0% | 0% | 0% | Foundry 43%, Quench Hall 40%, Slag Deep 16% | Foundry 22%, Quench Hall 75%, Slag Deep 3% | Foundry 12%, Quench Hall 86%, Slag Deep 1% |
| 13 | 4% | 9% | 15% | 2% | Foundry 43%, Quench Hall 37%, Slag Deep 19% | Foundry 9%, Quench Hall 69%, Slag Deep 23% | Foundry 2%, Quench Hall 70%, Slag Deep 28% |
| 14 | 5% | 0% | 0% | 0% | Foundry 43%, Quench Hall 37%, Slag Deep 21% | Foundry 33%, Quench Hall 67% | Foundry 30%, Quench Hall 70% |
| 15 | 9% | 22% | - | - | Foundry 42%, Quench Hall 31%, Slag Deep 26% | Foundry 42%, Quench Hall 21%, Slag Deep 37% | - |
| 16 | 3% | 0% | 0% | 0% | Foundry 39%, Quench Hall 29%, Slag Deep 24%, Synod Vault 9% | Slag Deep 100% | Slag Deep 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 10 | 0 | strike 99%, other 1% | blackheat 99%, id,kind,x,y 1% | 52% | 0% | blackheat 100% | 97% / 2% / 0% / 0% |
| 11 | 147 | other 52%, strike 35%, shot 8%, floor 5% | kind,x,y,sighter 51%, brute 13%, skulker 11%, spitter 8%, scout 7% | 38% | 3% | brute 31%, skulker 28%, spitter 26%, scout 8% | 67% / 27% / 6% / 1% |
| 12 | 117 | strike 86%, shot 10%, floor 4% | skulker 33%, scout 23%, brute 10%, spitter 10%, bulwark 8% | 42% | 2% | skulker 31%, scout 17%, brute 15%, bulwark 12% | 77% / 17% / 5% / 1% |
| 13 | 114 | strike 34%, other 32%, floor 28%, shot 7% | kind,x,y,sighter 32%, slag 16%, bulwark 11%, pod:seeder 11%, skulker 11% | 33% | 7% | bulwark 55%, brute 25%, skulker 20% | 82% / 15% / 3% / 1% |
| 14 | 124 | strike 84%, shot 9%, floor 7% | skulker 34%, scout 17%, brute 16%, shade 15%, spitter 9% | 23% | 0% | skulker 60%, scout 31%, bulwark 10% | 79% / 17% / 4% / 0% |
| 15 | 100 | floor 100% | slag 100% | - | - | - | 100% / 0% / 0% / 0% |
| 16 | 139 | floor 55%, strike 45% | slag 55%, skulker 26%, scout 20% | 0% | 0% | - | 78% / 19% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 10 | 48% | 5% | 0% | 0.0 |
| 11 | 9% | 4% | 2% | 0.0 |
| 12 | 14% | 10% | 2% | 0.0 |
| 13 | 9% | 10% | 7% | 0.0 |
| 14 | 13% | 4% | 2% | 0.0 |
| 15 | 85% | 0% | 0% | 0.0 |
| 16 | 33% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 10 | 6.7 | rifle 94%, shotgun 3%, mortar 2%, lance 1% | - |
| 11 | 8.8 | rifle 92%, shotgun 5%, lance 2%, mortar 0% | rifle 63%, lance 15%, shotgun 14%, melee 5%, katana 3%, aux 1% |
| 12 | 12.0 | rifle 81%, lance 13%, shotgun 5%, mortar 1% | lance 45%, rifle 33%, katana 8%, melee 8%, shotgun 6%, aux 1% |
| 13 | 26.0 | rifle 76%, lance 24% | lance 69%, rifle 24%, katana 5%, melee 2% |
| 14 | 18.4 | rifle 55%, lance 45% | lance 88%, rifle 7%, melee 5% |
| 15 | 1.0 | lance 100% | - |
| 16 | 5.0 | rifle 63%, lance 38% | lance 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 10 | - |
| 11 | spitter 24%, brute 17%, scout 16%, skulker 11%, sighter 10%, seeder 9%, relay 7%, bulwark 7% |
| 12 | mite 19%, brute 17%, scout 16%, skulker 15%, spitter 11%, bulwark 7%, relay 6%, seeder 4%, arrestor 4% |
| 13 | brute 22%, scout 16%, spitter 15%, skulker 12%, mite 8%, seeder 8%, bulwark 6%, relay 6%, arrestor 4% |
| 14 | skulker 34%, brute 18%, spitter 11%, scout 10%, shade 7%, relay 7%, bulwark 4%, seeder 4%, arrestor 4% |
| 15 | - |
| 16 | scout 29%, skulker 19%, brute 13%, ram 10%, shade 6%, bulwark 6%, spitter 6%, relay 6%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| shotgun | 26 | 0 | 0 |
| threatReader | 25 | 11 | 0 |
| counterCircuit | 22 | 3 | 5 |
| reaperLoop | 21 | 3 | 2 |
| reverbChamber | 21 | 4 | 5 |
| barbMesh | 21 | 3 | 5 |
| sunderArray | 20 | 2 | 1 |
| chokeChamber | 19 | 2 | 1 |
| fractureRail | 19 | 4 | 4 |
| disruptor | 18 | 9 | 1 |
| dorsalSheath | 17 | 2 | 0 |
| kitingProtocol | 17 | 12 | 0 |
| deflectorMantle | 16 | 1 | 1 |
| glassChamber | 16 | 1 | 4 |
| ablativePlates | 16 | 3 | 0 |
| magClamp | 15 | 10 | 1 |
| burstChamber | 15 | 2 | 3 |
| reservoirMesh | 15 | 1 | 0 |
| shockWeave | 15 | 0 | 0 |
| slipstreamBaffles | 14 | 9 | 0 |
| wakeLattice | 14 | 11 | 0 |
| scavenger | 14 | 9 | 1 |
| anchorCradle | 14 | 8 | 0 |
| nanosplice | 14 | 1 | 3 |
| strideProtocol | 14 | 7 | 0 |
| execution | 12 | 5 | 1 |
| aegisLattice | 12 | 1 | 1 |
| piercing | 11 | 1 | 0 |
| mortar | 8 | 0 | 0 |
| lance | 7 | 0 | 0 |
| katana | 4 | 0 | 0 |
