# Measurement: boss2-new

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.44 (standard error 0.12), median 5, middle half 5 to 5, range 1 to 14.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 90%, 5: 80%, 6: 23%, 7: 22%, 8: 15%, 10: 5%, 12: 2%, 15: 0%, 20: 0%.
- Run length: median 140 s, middle half 118 to 167 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: riser 57%, brute 15%, scout 15%, skulker 5%, bulwark 4%, spitter 1%, ram 1%, kind,x,y,sighter 1%.
- Where the last blow came from: out of view, unmarked 44%, in view 33%, out of view, marked 22%, underfoot 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 85%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (88% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 24.7 | 100% | 100% (86% to 100%) | 2.4 / 7.0 | 0.0 |
| 3 | 286 | 16 | 10 | 4 | 0.0 | 29.6 | 100% | 100% (86% to 100%) | 2.7 / 7.5 | 0.0 |
| 4 | 270 | 31 | 11 | 5 | 0.0 | 41.6 | 100% | 100% (88% to 100%) | 8.4 / 15.9 | 0.0 |
| 5 | 239 | 171 | 0 | 0 | 0.0 | 50.8 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 68 | 3 | 14 | 6 | 1.0 | 39.1 | 100% | 100% (98% to 100%) | 4.1 / 15.1 | 0.0 |
| 7 | 65 | 21 | 16 | 6 | 2.0 | 47.2 | 100% | 100% (100% to 100%) | 6.3 / 15.6 | 0.0 |
| 8 | 44 | 18 | 16 | 6 | 2.0 | 53.1 | 100% | 100% (100% to 100%) | 8.5 / 17.2 | 0.0 |
| 9 | 26 | 12 | 27 | 7 | 3.0 | 54.2 | 100% | 100% (83% to 100%) | 11.8 / 16.1 | 0.0 |
| 10 | 14 | 0 | 0 | 0 | 0.0 | 51.9 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 14 | 7 | 20 | 8 | 4.0 | 61.2 | 100% | 100% (100% to 100%) | 2.7 / 11.5 | 0.0 |
| 12 | 7 | 6 | 24 | 8 | 4.0 | 63.9 | 100% | 100% (100% to 100%) | 3.5 / 3.5 | 0.0 |
| 13 | 1 | 0 | 28 | 8 | 5.0 | 74.4 | 100% | 100% (100% to 100%) | 2.6 / 2.6 | 0.0 |
| 14 | 1 | 1 | 26 | 8 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 58% / 27% | 16% / 57% / 27% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 57% / 22% | 13% / 55% / 32% | 4% | 3.2 |
| 4 | 733 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 57% / 18% | 17% / 55% / 28% | 6% | 3.2 |
| 5 | 1108 | 15% / 40% / 45% | 0% / 87% / 13% | - / - / - | - / - / - | 1% | - |
| 6 | 1342 | 12% / 39% / 49% | 5% / 43% / 52% | 4% / 39% / 57% | 2% / 23% / 74% | 4% | 5.0 |
| 7 | 1417 | 12% / 37% / 51% | 10% / 54% / 37% | 8% / 58% / 34% | 5% / 34% / 60% | 3% | 3.7 |
| 8 | 1550 | 12% / 38% / 50% | 11% / 53% / 36% | 13% / 53% / 35% | 4% / 37% / 59% | 3% | 3.9 |
| 9 | 1614 | 12% / 38% / 51% | 15% / 60% / 25% | 16% / 65% / 20% | 6% / 48% / 45% | 2% | 3.2 |
| 10 | 2005 | 9% / 34% / 57% | 0% / 57% / 43% | - / - / - | - / - / - | 3% | - |
| 11 | 2337 | 8% / 34% / 58% | 0% / 49% / 51% | 0% / 49% / 51% | 0% / 16% / 84% | 2% | 5.1 |
| 12 | 2464 | 8% / 33% / 60% | 0% / 59% / 41% | 0% / 63% / 37% | 0% / 30% / 70% | 1% | 3.8 |
| 13 | 2555 | 9% / 32% / 59% | 0% / 83% / 17% | 0% / 86% / 14% | 0% / 36% / 64% | 2% | 4.6 |
| 14 | 2678 | 9% / 32% / 59% | 0% / 100% / 0% | 0% / 100% / 0% | 0% / 0% / 100% | 0% | 5.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 0% | 0% | - | - | Foundry 100% | Foundry 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 84%, Quench Hall 16% | Foundry 100% | Foundry 100% |
| 7 | 5% | 0% | 0% | 0% | Foundry 79%, Quench Hall 21% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 5% | 0% | 0% | 0% | Foundry 78%, Quench Hall 22% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 9 | 2% | 0% | 1% | 0% | Foundry 76%, Quench Hall 24% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 10 | 0% | 0% | - | - | Foundry 61%, Quench Hall 39% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 54%, Quench Hall 35%, Slag Deep 11% | Quench Hall 100% | Quench Hall 100% |
| 12 | 3% | 0% | 0% | 0% | Foundry 51%, Quench Hall 36%, Slag Deep 14% | Quench Hall 100% | Quench Hall 100% |
| 13 | 3% | 0% | 0% | 0% | Foundry 54%, Quench Hall 30%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |
| 14 | 4% | 0% | 0% | 0% | Foundry 52%, Quench Hall 32%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 70%, scout 30% | 73% | 2% | brute 71%, scout 29% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 56%, scout 32%, spitter 12% | 71% | 5% | brute 60%, scout 33%, spitter 7% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 50%, scout 25%, skulker 16%, spitter 9% | 54% | 4% | brute 58%, scout 32%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 95%, shot 5% | brute 46%, scout 25%, skulker 14%, relay 10%, spitter 5% | 57% | 4% | brute 47%, scout 29%, relay 14%, skulker 5% | 91% / 8% / 1% / 0% |
| 5 | 152 | strike 100% | riser 100% | 88% | 76% | riser 100% | 90% / 10% / 0% / 0% |
| 6 | 17 | strike 73%, shot 17%, floor 10% | brute 37%, spitter 17%, skulker 14%, bulwark 12%, pod:seeder 10% | 47% | 3% | brute 51%, bulwark 17%, relay 15%, spitter 15% | 91% / 8% / 1% / 0% |
| 7 | 79 | strike 88%, floor 6%, shot 6% | scout 38%, bulwark 17%, ram 11%, skulker 10%, brute 10% | 39% | 1% | scout 48%, brute 12%, bulwark 12%, skulker 10% | 83% / 14% / 3% / 0% |
| 8 | 99 | strike 81%, shot 13%, floor 6% | skulker 23%, bulwark 21%, brute 20%, scout 16%, spitter 13% | 33% | 3% | bulwark 25%, scout 24%, skulker 23%, spitter 14% | 85% / 13% / 2% / 0% |
| 9 | 114 | strike 83%, floor 9%, shot 8% | skulker 35%, bulwark 17%, brute 14%, pod:seeder 9%, scout 8% | 37% | 5% | skulker 40%, bulwark 21%, brute 13%, relay 12% | 84% / 13% / 2% / 0% |
| 10 | 0 | strike 100% | blackheat 100% | 0% | 0% | - | 98% / 2% / 0% / 0% |
| 11 | 161 | other 67%, strike 26%, floor 4%, shot 4% | kind,x,y,sighter 67%, brute 12%, skulker 11%, pod:seeder 4%, spitter 4% | 35% | 0% | brute 51%, skulker 31%, spitter 18% | 78% / 18% / 3% / 0% |
| 12 | 124 | strike 99%, floor 1% | skulker 32%, brute 25%, bulwark 16%, scout 16%, ram 9% | 36% | 3% | skulker 41%, brute 41%, bulwark 11%, scout 6% | 71% / 23% / 5% / 1% |
| 13 | 20 | strike 100% | scout 100% | 0% | 0% | - | 95% / 5% / 0% / 0% |
| 14 | 85 | strike 100% | skulker 63%, shade 37% | 32% | 0% | skulker 100% | 82% / 7% / 11% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 41% | 8% | 0.0 |
| 3 | 14% | 40% | 11% | 1.8 |
| 4 | 10% | 45% | 9% | 2.0 |
| 5 | 58% | 0% | 0% | 0.0 |
| 6 | 10% | 18% | 1% | 0.0 |
| 7 | 10% | 17% | 2% | 0.0 |
| 8 | 8% | 17% | 2% | 0.0 |
| 9 | 9% | 19% | 3% | 0.0 |
| 10 | 9% | 10% | 1% | 0.0 |
| 11 | 9% | 4% | 1% | 0.0 |
| 12 | 11% | 2% | 0% | 0.0 |
| 13 | 6% | 1% | 0% | 0.0 |
| 14 | 32% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 1% |
| 3 | 2.2 | rifle 94%, shotgun 6% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 3.7 | rifle 90%, shotgun 10% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 3.6 | rifle 93%, shotgun 7% | - |
| 6 | 2.6 | rifle 97%, shotgun 3% | rifle 91%, shotgun 7%, melee 1%, aux 1% |
| 7 | 5.3 | rifle 92%, shotgun 8% | rifle 77%, shotgun 17%, melee 5%, aux 1% |
| 8 | 5.4 | rifle 92%, shotgun 8% | rifle 77%, shotgun 18%, melee 3%, aux 2% |
| 9 | 6.5 | rifle 87%, shotgun 13% | rifle 64%, shotgun 22%, melee 10%, aux 3% |
| 10 | 7.5 | rifle 97%, shotgun 3% | - |
| 11 | 1.9 | rifle 97%, shotgun 3% | rifle 91%, shotgun 7%, melee 2% |
| 12 | 5.6 | rifle 87%, shotgun 13% | rifle 73%, shotgun 24%, melee 3% |
| 13 | 8.0 | rifle 97%, shotgun 3% | rifle 86%, shotgun 14% |
| 14 | 1.0 | rifle 92%, shotgun 8% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | - |
| 6 | brute 29%, scout 25%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | scout 40%, ram 17%, brute 12%, skulker 9%, spitter 8%, relay 6%, bulwark 5%, seeder 3% |
| 8 | skulker 21%, brute 20%, scout 18%, spitter 16%, bulwark 9%, relay 8%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 9%, spitter 7%, relay 5%, bulwark 4%, seeder 4% |
| 10 | - |
| 11 | spitter 23%, brute 17%, scout 15%, skulker 11%, seeder 10%, sighter 9%, relay 8%, bulwark 7% |
| 12 | scout 22%, brute 16%, skulker 15%, mite 9%, spitter 9%, bulwark 8%, relay 6%, seeder 6%, ram 5% |
| 13 | scout 36%, spitter 14%, brute 14%, skulker 11%, bulwark 7%, relay 7%, seeder 7%, arrestor 4% |
| 14 | skulker 35%, spitter 15%, brute 15%, shade 8%, bulwark 8%, scout 8%, relay 8%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 445 | 129 | 6 |
| kitingProtocol | 442 | 100 | 11 |
| glassChamber | 439 | 115 | 13 |
| disruptor | 438 | 101 | 16 |
| ablativePlates | 428 | 98 | 7 |
| reverbChamber | 419 | 115 | 17 |
| burstChamber | 412 | 108 | 14 |
| nanosplice | 408 | 90 | 23 |
| slipstreamBaffles | 406 | 97 | 15 |
| shotgun | 159 | 0 | 0 |
