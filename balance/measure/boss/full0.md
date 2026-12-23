# Measurement: boss/full0

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.89 (standard error 0.09), median 6, middle half 5 to 7, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 97%, 4: 91%, 5: 85%, 6: 63%, 7: 35%, 8: 15%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 177 s, middle half 139 to 228 s. Share of all play time spent in waves 1 and 2: 25%.
- What dealt the last blow: brute 35%, scout 30%, spitter 12%, skulker 10%, bulwark 7%, pod:seeder 6%, mite 0%.
- Where the last blow came from: in view 57%, out of view, marked 36%, underfoot 6%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 12. Runs ending with three sockets full: 88%. Different socket sets at the end: 248 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (86% to 100%) | 2.7 / 5.1 | 0.0 |
| 2 | 297 | 6 | 8 | 3 | 0.0 | 25.1 | 100% | 100% (83% to 100%) | 2.6 / 7.4 | 0.0 |
| 3 | 291 | 18 | 10 | 4 | 0.0 | 29.8 | 100% | 100% (81% to 100%) | 2.8 / 7.4 | 0.0 |
| 4 | 273 | 18 | 11 | 5 | 0.0 | 40.7 | 100% | 100% (84% to 100%) | 8.3 / 15.5 | 0.0 |
| 5 | 255 | 67 | 12 | 6 | 1.0 | 43.1 | 100% | 90% (72% to 100%) | 8.7 / 15.4 | 0.0 |
| 6 | 188 | 83 | 14 | 6 | 1.0 | 43.0 | 95% | 90% (68% to 100%) | 8.2 / 16.1 | 0.0 |
| 7 | 105 | 60 | 15 | 6 | 2.1 | 54.2 | 96% | 95% (71% to 100%) | 7.7 / 15.1 | 0.0 |
| 8 | 45 | 35 | 16 | 7 | 2.1 | 52.1 | 100% | 87% (66% to 99%) | 6.6 / 15.5 | 0.0 |
| 9 | 10 | 8 | 28 | 8 | 3.0 | 57.2 | 95% | 87% (80% to 93%) | 8.6 / 14.3 | 0.0 |
| 10 | 2 | 2 | 21 | 7 | 4.0 | - | 89% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 29% | 15% / 58% / 27% | 10% / 56% / 34% | 5% | 3.3 |
| 2 | 562 | 18% / 49% / 33% | 13% / 58% / 28% | 16% / 56% / 27% | 12% / 53% / 36% | 5% | 3.5 |
| 3 | 728 | 23% / 50% / 27% | 16% / 58% / 26% | 20% / 57% / 23% | 13% / 55% / 31% | 4% | 3.1 |
| 4 | 724 | 23% / 50% / 27% | 19% / 58% / 24% | 24% / 58% / 19% | 15% / 55% / 29% | 7% | 3.1 |
| 5 | 894 | 18% / 47% / 35% | 24% / 59% / 17% | 31% / 56% / 13% | 18% / 56% / 26% | 4% | 3.0 |
| 6 | 945 | 17% / 45% / 37% | 24% / 58% / 17% | 30% / 56% / 13% | 19% / 53% / 29% | 3% | 3.2 |
| 7 | 1006 | 16% / 43% / 41% | 25% / 60% / 15% | 31% / 58% / 11% | 20% / 54% / 26% | 2% | 2.9 |
| 8 | 1132 | 16% / 43% / 41% | 26% / 62% / 12% | 33% / 57% / 9% | 19% / 57% / 24% | 2% | 3.0 |
| 9 | 1188 | 16% / 42% / 42% | 35% / 54% / 11% | 46% / 47% / 7% | 23% / 63% / 15% | 2% | 2.1 |
| 10 | 1281 | 14% / 40% / 47% | 83% / 17% / 0% | 92% / 8% / 0% | 31% / 69% / 0% | 1% | 2.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 8% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 2% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 3% | 4% | 3% | Foundry 71%, Quench Hall 29% | Foundry 89%, Quench Hall 11% | Foundry 87%, Quench Hall 13% |
| 8 | 7% | 2% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100%, Quench Hall 0% | Foundry 99%, Quench Hall 1% |
| 10 | 14% | 0% | 0% | 0% | Foundry 56%, Quench Hall 30%, Slag Deep 14% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 67%, scout 33% | 74% | 4% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 69%, scout 19%, spitter 12% | 66% | 5% | brute 73%, scout 21%, spitter 6% | 92% / 8% / 1% / 0% |
| 3 | 27 | strike 92%, shot 8% | brute 52%, scout 26%, skulker 14%, spitter 8% | 53% | 4% | brute 61%, scout 29%, spitter 5%, skulker 5% | 90% / 9% / 1% / 0% |
| 4 | 36 | strike 93%, shot 7% | brute 44%, scout 22%, skulker 16%, relay 11%, spitter 7% | 50% | 5% | brute 46%, scout 25%, relay 18%, spitter 5% | 91% / 9% / 1% / 0% |
| 5 | 76 | strike 91%, shot 9% | brute 30%, bulwark 21%, skulker 18%, scout 18%, spitter 9% | 37% | 3% | brute 29%, scout 25%, bulwark 18%, skulker 12% | 87% / 11% / 1% / 0% |
| 6 | 96 | strike 70%, shot 16%, floor 13% | brute 27%, skulker 17%, scout 17%, spitter 16%, pod:seeder 13% | 33% | 3% | scout 30%, brute 30%, skulker 15%, spitter 12% | 85% / 13% / 2% / 0% |
| 7 | 105 | strike 85%, shot 11%, floor 4% | scout 33%, skulker 16%, bulwark 15%, brute 11%, spitter 11% | 38% | 3% | scout 44%, bulwark 13%, skulker 11%, spitter 10% | 81% / 16% / 3% / 0% |
| 8 | 127 | strike 83%, floor 9%, shot 9% | skulker 27%, brute 25%, scout 16%, bulwark 13%, pod:seeder 9% | 33% | 1% | skulker 29%, brute 27%, scout 20%, bulwark 14% | 82% / 16% / 2% / 0% |
| 9 | 137 | strike 90%, shot 8%, floor 2% | skulker 43%, scout 14%, bulwark 12%, mite 11%, brute 10% | 24% | 2% | mite 25%, skulker 22%, bulwark 20%, scout 17% | 84% / 13% / 2% / 0% |
| 10 | 123 | strike 82%, shot 18% | scout 48%, skulker 21%, spitter 18%, brute 13% | 43% | 0% | scout 75%, skulker 25% | 96% / 3% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 41% | 9% | 0.0 |
| 3 | 14% | 39% | 13% | 2.8 |
| 4 | 10% | 45% | 14% | 3.5 |
| 5 | 10% | 32% | 12% | 3.2 |
| 6 | 10% | 25% | 11% | 3.1 |
| 7 | 10% | 25% | 9% | 1.2 |
| 8 | 11% | 22% | 11% | 1.4 |
| 9 | 11% | 22% | 10% | 1.6 |
| 10 | 17% | 14% | 3% | 0.5 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.6 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.1 | rifle 95%, shotgun 5% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 4.8 | rifle 90%, shotgun 8%, lance 2% | rifle 73%, shotgun 18%, lance 6%, melee 3%, aux 0% |
| 5 | 7.0 | rifle 85%, shotgun 13%, lance 2% | rifle 58%, shotgun 25%, lance 11%, melee 5%, aux 0% |
| 6 | 8.7 | rifle 83%, shotgun 14%, lance 3%, mortar 0% | rifle 55%, shotgun 27%, lance 13%, melee 5%, aux 0% |
| 7 | 9.8 | rifle 81%, shotgun 16%, lance 4% | rifle 46%, shotgun 27%, lance 17%, melee 10%, aux 1% |
| 8 | 8.8 | rifle 77%, shotgun 19%, lance 4%, mortar 0% | rifle 41%, shotgun 32%, lance 18%, melee 9%, aux 1% |
| 9 | 8.7 | rifle 71%, shotgun 25%, lance 4% | rifle 34%, shotgun 33%, melee 18%, lance 13%, aux 2% |
| 10 | 5.0 | rifle 72%, shotgun 28% | shotgun 38%, rifle 31%, melee 31% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 53%, scout 34%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 34%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 31%, scout 27%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 27%, spitter 18%, skulker 13%, seeder 7%, bulwark 3%, relay 3% |
| 7 | scout 38%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 6%, bulwark 6%, seeder 2% |
| 8 | skulker 24%, brute 24%, scout 15%, spitter 14%, relay 9%, bulwark 9%, seeder 6% |
| 9 | mite 43%, skulker 18%, brute 10%, spitter 8%, scout 8%, bulwark 5%, relay 4%, seeder 3% |
| 10 | scout 36%, spitter 17%, skulker 12%, brute 12%, bulwark 10%, relay 7%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| shotgun | 183 | 0 | 0 |
| strideProtocol | 174 | 51 | 6 |
| aegisLattice | 172 | 42 | 8 |
| burstChamber | 170 | 43 | 12 |
| dorsalSheath | 162 | 44 | 10 |
| sunderArray | 161 | 45 | 9 |
| nanosplice | 158 | 38 | 9 |
| execution | 156 | 41 | 12 |
| ablativePlates | 156 | 48 | 11 |
| threatReader | 156 | 40 | 6 |
| magClamp | 154 | 35 | 7 |
| counterCircuit | 154 | 44 | 6 |
| anchorCradle | 152 | 42 | 7 |
| barbMesh | 151 | 41 | 12 |
| kitingProtocol | 150 | 27 | 7 |
| chokeChamber | 149 | 42 | 9 |
| deflectorMantle | 149 | 47 | 7 |
| scavenger | 148 | 32 | 7 |
| fractureRail | 148 | 39 | 5 |
| wakeLattice | 146 | 35 | 6 |
| glassChamber | 142 | 36 | 9 |
| reverbChamber | 142 | 39 | 3 |
| reservoirMesh | 141 | 31 | 6 |
| reaperLoop | 140 | 37 | 7 |
| disruptor | 140 | 28 | 2 |
| slipstreamBaffles | 138 | 26 | 4 |
| piercing | 137 | 46 | 13 |
| shockWeave | 135 | 31 | 8 |
| lance | 92 | 0 | 0 |
| mortar | 38 | 0 | 0 |
| katana | 8 | 0 | 0 |
