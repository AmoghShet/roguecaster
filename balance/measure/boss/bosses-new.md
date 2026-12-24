# Measurement: boss/bosses-new

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.45 (standard error 0.11), median 5, middle half 5 to 6, range 1 to 12.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 90%, 5: 80%, 6: 26%, 7: 23%, 8: 18%, 10: 2%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 149 s, middle half 124 to 193 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: riser 54%, brute 18%, scout 14%, skulker 6%, bulwark 3%, pod:seeder 2%, spitter 2%, ram 1%.
- Where the last blow came from: out of view, unmarked 46%, in view 34%, out of view, marked 18%, underfoot 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 85%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (88% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 24.7 | 100% | 100% (86% to 100%) | 2.4 / 7.0 | 0.0 |
| 3 | 286 | 16 | 10 | 4 | 0.0 | 29.6 | 100% | 100% (86% to 100%) | 2.7 / 7.5 | 0.0 |
| 4 | 270 | 31 | 11 | 5 | 0.0 | 41.6 | 100% | 100% (88% to 100%) | 8.4 / 15.9 | 0.0 |
| 5 | 239 | 162 | 0 | 0 | 0.0 | 45.2 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 77 | 8 | 14 | 6 | 1.0 | 37.3 | 100% | 100% (100% to 100%) | 5.1 / 16.0 | 0.0 |
| 7 | 69 | 15 | 15 | 6 | 2.0 | 46.4 | 100% | 100% (84% to 100%) | 6.6 / 14.5 | 0.0 |
| 8 | 54 | 21 | 16 | 6 | 2.0 | 58.8 | 100% | 100% (91% to 100%) | 8.3 / 15.1 | 0.0 |
| 9 | 33 | 28 | 28 | 7 | 3.0 | 65.4 | 100% | 90% (86% to 97%) | 14.8 / 19.6 | 0.0 |
| 10 | 5 | 0 | 0 | 0 | 0.0 | 38.3 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 5 | 4 | 20 | 8 | 4.0 | 58.6 | 100% | 100% (100% to 100%) | 3.9 / 3.9 | 0.0 |
| 12 | 1 | 1 | 22 | 8 | 4.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 58% / 27% | 16% / 57% / 27% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 57% / 22% | 13% / 55% / 32% | 4% | 3.2 |
| 4 | 733 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 57% / 18% | 17% / 55% / 28% | 6% | 3.2 |
| 5 | 1275 | 13% / 39% / 48% | 0% / 23% / 77% | - / - / - | - / - / - | 2% | - |
| 6 | 1347 | 12% / 39% / 49% | 5% / 43% / 52% | 3% / 41% / 56% | 3% / 20% / 77% | 3% | 4.9 |
| 7 | 1417 | 11% / 37% / 51% | 13% / 51% / 36% | 12% / 54% / 34% | 9% / 35% / 56% | 3% | 3.9 |
| 8 | 1503 | 12% / 38% / 51% | 12% / 58% / 30% | 14% / 61% / 25% | 7% / 37% / 56% | 3% | 3.9 |
| 9 | 1561 | 11% / 37% / 51% | 17% / 63% / 20% | 19% / 56% / 24% | 10% / 47% / 44% | 1% | 3.4 |
| 10 | 2194 | 9% / 34% / 57% | 0% / 54% / 46% | - / - / - | - / - / - | 3% | - |
| 11 | 2388 | 8% / 34% / 58% | 0% / 52% / 48% | 0% / 54% / 46% | 0% / 20% / 80% | 1% | 4.2 |
| 12 | 2500 | 8% / 33% / 59% | 0% / 56% / 44% | 0% / 57% / 43% | 0% / 14% / 86% | 1% | 3.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 0% | 0% | - | - | Foundry 57%, Quench Hall 43% | Quench Hall 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 55%, Quench Hall 45% | Foundry 15%, Quench Hall 85% | Foundry 7%, Quench Hall 93% |
| 7 | 5% | 0% | 0% | 0% | Foundry 52%, Quench Hall 48% | Foundry 43%, Quench Hall 57% | Foundry 34%, Quench Hall 66% |
| 8 | 5% | 4% | 3% | 3% | Foundry 52%, Quench Hall 48% | Foundry 45%, Quench Hall 55% | Foundry 37%, Quench Hall 63% |
| 9 | 2% | 0% | 0% | 0% | Foundry 51%, Quench Hall 49% | Foundry 59%, Quench Hall 41% | Foundry 54%, Quench Hall 46% |
| 10 | 0% | 0% | - | - | Foundry 40%, Quench Hall 52%, Slag Deep 8% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 38%, Quench Hall 51%, Slag Deep 11% | Quench Hall 100% | Quench Hall 100% |
| 12 | 3% | 0% | 0% | 0% | Foundry 38%, Quench Hall 49%, Slag Deep 13% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 70%, scout 30% | 73% | 2% | brute 71%, scout 29% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 56%, scout 32%, spitter 12% | 71% | 5% | brute 60%, scout 33%, spitter 7% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 50%, scout 25%, skulker 16%, spitter 9% | 54% | 4% | brute 58%, scout 32%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 95%, shot 5% | brute 46%, scout 25%, skulker 14%, relay 10%, spitter 5% | 57% | 4% | brute 47%, scout 29%, relay 14%, skulker 5% | 91% / 8% / 1% / 0% |
| 5 | 172 | strike 100% | riser 100% | 91% | 80% | riser 100% | 91% / 9% / 0% / 0% |
| 6 | 15 | strike 80%, floor 12%, shot 7% | brute 33%, skulker 19%, scout 15%, pod:seeder 12%, bulwark 9% | 45% | 4% | brute 37%, scout 20%, skulker 16%, relay 13% | 92% / 7% / 1% / 0% |
| 7 | 77 | strike 84%, floor 8%, shot 7% | scout 27%, bulwark 18%, brute 14%, skulker 10%, ram 9% | 43% | 2% | scout 29%, bulwark 19%, brute 16%, relay 14% | 84% / 14% / 2% / 0% |
| 8 | 102 | strike 77%, shot 12%, floor 11% | bulwark 24%, skulker 20%, brute 19%, spitter 12%, pod:seeder 11% | 38% | 3% | bulwark 27%, skulker 20%, brute 16%, spitter 15% | 85% / 13% / 2% / 0% |
| 9 | 112 | strike 89%, floor 8%, shot 4% | skulker 45%, brute 15%, scout 14%, pod:seeder 8%, bulwark 7% | 43% | 4% | skulker 52%, brute 18%, scout 15%, mite 5% | 82% / 14% / 4% / 1% |
| 10 | 120 | strike 100% | blackheat 100% | 0% | 0% | - | 99% / 1% / 0% / 0% |
| 11 | 178 | other 56%, strike 27%, shot 14%, floor 3% | kind,x,y,sighter 56%, spitter 14%, brute 14%, bulwark 11%, pod:seeder 3% | 26% | 0% | spitter 65%, bulwark 35% | 67% / 26% / 7% / 0% |
| 12 | 87 | strike 100% | brute 71%, skulker 29% | 29% | 0% | skulker 100% | 68% / 30% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 41% | 8% | 0.0 |
| 3 | 14% | 40% | 11% | 1.8 |
| 4 | 10% | 45% | 9% | 2.0 |
| 5 | 52% | 0% | 0% | 0.0 |
| 6 | 11% | 20% | 2% | 0.0 |
| 7 | 9% | 19% | 3% | 0.0 |
| 8 | 8% | 21% | 5% | 0.6 |
| 9 | 12% | 18% | 3% | 0.0 |
| 10 | 3% | 3% | 1% | 0.8 |
| 11 | 9% | 3% | 0% | 0.0 |
| 12 | 16% | 8% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 1% |
| 3 | 2.2 | rifle 94%, shotgun 6% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 3.7 | rifle 90%, shotgun 10% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 4.8 | rifle 93%, shotgun 7% | - |
| 6 | 2.0 | rifle 97%, shotgun 3% | rifle 91%, shotgun 7%, melee 2%, aux 1% |
| 7 | 5.6 | rifle 92%, shotgun 8% | rifle 78%, shotgun 19%, melee 3%, aux 0% |
| 8 | 4.9 | rifle 93%, shotgun 7% | rifle 79%, shotgun 16%, melee 4%, aux 0% |
| 9 | 4.0 | rifle 88%, shotgun 12% | rifle 65%, shotgun 23%, melee 10%, aux 2% |
| 10 | 8.4 | rifle 95%, shotgun 5% | - |
| 11 | 4.4 | rifle 96%, shotgun 4% | rifle 86%, shotgun 14% |
| 12 | 0.0 | rifle 100% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | - |
| 6 | brute 29%, scout 26%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 39%, ram 17%, brute 14%, skulker 9%, spitter 8%, relay 5%, bulwark 4%, seeder 4% |
| 8 | brute 20%, skulker 20%, spitter 18%, scout 14%, bulwark 11%, relay 9%, seeder 8% |
| 9 | mite 43%, skulker 18%, brute 9%, scout 9%, spitter 7%, relay 5%, bulwark 4%, seeder 4% |
| 10 | - |
| 11 | spitter 24%, brute 17%, scout 12%, sighter 10%, seeder 10%, bulwark 9%, skulker 8%, relay 8% |
| 12 | brute 36%, bulwark 14%, skulker 14%, scout 14%, seeder 9%, relay 5%, spitter 5%, arrestor 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 450 | 118 | 13 |
| kitingProtocol | 441 | 97 | 13 |
| reservoirMesh | 433 | 125 | 6 |
| disruptor | 431 | 99 | 12 |
| nanosplice | 429 | 90 | 23 |
| reverbChamber | 426 | 114 | 18 |
| slipstreamBaffles | 420 | 96 | 11 |
| ablativePlates | 415 | 102 | 7 |
| burstChamber | 404 | 107 | 14 |
| shotgun | 160 | 0 | 0 |
