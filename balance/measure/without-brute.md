# Measurement: without-brute

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without brute, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.97 (standard error 0.10), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 96%, 3: 91%, 4: 78%, 5: 67%, 6: 41%, 7: 19%, 8: 4%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 122 s, middle half 76 to 177 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: scout 65%, skulker 11%, spitter 10%, bulwark 9%, pod:seeder 5%, relay 0%.
- Where the last blow came from: in view 49%, out of view, marked 44%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 73%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 12 | 10 | 1 | 0.0 | 17.2 | 100% | 100% (100% to 100%) | 0.8 / 1.9 | 0.0 |
| 2 | 288 | 14 | 11 | 2 | 0.0 | 21.4 | 100% | 100% (100% to 100%) | 2.3 / 6.9 | 0.0 |
| 3 | 274 | 39 | 12 | 3 | 0.0 | 24.9 | 100% | 100% (92% to 100%) | 2.3 / 7.4 | 0.0 |
| 4 | 235 | 34 | 13 | 4 | 0.0 | 35.5 | 100% | 100% (80% to 100%) | 8.6 / 18.8 | 0.0 |
| 5 | 201 | 79 | 15 | 5 | 1.0 | 45.6 | 100% | 92% (69% to 100%) | 10.6 / 16.4 | 0.0 |
| 6 | 122 | 64 | 16 | 5 | 1.0 | 41.5 | 96% | 86% (73% to 100%) | 4.9 / 14.4 | 0.0 |
| 7 | 58 | 46 | 18 | 5 | 2.0 | 55.9 | 100% | 92% (65% to 100%) | 10.4 / 15.9 | 0.0 |
| 8 | 12 | 10 | 19 | 6 | 2.0 | 95.3 | 82% | 92% (87% to 96%) | 20.6 / 23.9 | 0.0 |
| 9 | 2 | 2 | 21 | 6 | 3.0 | - | 96% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 54% / 29% | 19% / 54% / 27% | 12% / 54% / 35% | 4% | 3.3 |
| 2 | 559 | 18% / 49% / 33% | 15% / 57% / 28% | 16% / 58% / 26% | 11% / 53% / 37% | 4% | 3.3 |
| 3 | 725 | 23% / 50% / 27% | 16% / 59% / 25% | 18% / 59% / 23% | 12% / 53% / 35% | 3% | 3.2 |
| 4 | 730 | 23% / 50% / 27% | 19% / 59% / 22% | 25% / 58% / 18% | 17% / 54% / 30% | 6% | 3.0 |
| 5 | 893 | 18% / 47% / 35% | 27% / 59% / 14% | 34% / 56% / 10% | 21% / 55% / 24% | 3% | 2.8 |
| 6 | 927 | 17% / 45% / 38% | 28% / 58% / 15% | 37% / 52% / 12% | 19% / 54% / 27% | 2% | 3.1 |
| 7 | 985 | 16% / 43% / 41% | 21% / 58% / 21% | 22% / 61% / 16% | 13% / 46% / 41% | 2% | 3.0 |
| 8 | 1080 | 16% / 43% / 41% | 14% / 61% / 25% | 13% / 61% / 26% | 12% / 34% / 54% | 2% | 3.6 |
| 9 | 1129 | 16% / 43% / 41% | 22% / 60% / 18% | 0% / 100% / 0% | 0% / 100% / 0% | 2% | 0.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 2% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 6% | 4% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 6% | 7% | 8% | Foundry 81%, Quench Hall 19% | Foundry 94%, Quench Hall 6% | Foundry 92%, Quench Hall 8% |
| 6 | 6% | 4% | 5% | 3% | Foundry 77%, Quench Hall 23% | Foundry 89%, Quench Hall 11% | Foundry 89%, Quench Hall 11% |
| 7 | 7% | 9% | 13% | 11% | Foundry 71%, Quench Hall 29% | Foundry 72%, Quench Hall 28% | Foundry 71%, Quench Hall 29% |
| 8 | 6% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 60%, Quench Hall 40% | Foundry 48%, Quench Hall 52% |
| 9 | 3% | 0% | 0% | 0% | Foundry 67%, Quench Hall 33% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | scout 100% | 73% | 2% | scout 100% | 92% / 8% / 1% / 0% |
| 2 | 0 | strike 79%, shot 21% | scout 79%, spitter 21% | 61% | 6% | scout 85%, spitter 15% | 91% / 8% / 1% / 0% |
| 3 | 13 | strike 88%, shot 12% | scout 73%, skulker 15%, spitter 12% | 55% | 4% | scout 89%, spitter 6%, skulker 5% | 90% / 8% / 1% / 0% |
| 4 | 27 | strike 90%, shot 10% | scout 60%, skulker 15%, relay 15%, spitter 10% | 52% | 4% | scout 66%, relay 23%, spitter 7%, skulker 4% | 91% / 8% / 1% / 0% |
| 5 | 79 | strike 89%, shot 11% | scout 42%, bulwark 24%, skulker 19%, spitter 11%, relay 4% | 38% | 3% | scout 48%, bulwark 22%, skulker 11%, spitter 10% | 87% / 11% / 1% / 0% |
| 6 | 79 | strike 67%, shot 23%, floor 10% | scout 39%, spitter 23%, skulker 21%, pod:seeder 10%, bulwark 5% | 28% | 2% | scout 45%, spitter 21%, skulker 17%, bulwark 12% | 83% / 15% / 2% / 0% |
| 7 | 100 | strike 80%, shot 16%, floor 4% | scout 40%, skulker 24%, spitter 16%, bulwark 13%, pod:seeder 4% | 31% | 2% | scout 49%, skulker 20%, spitter 17%, bulwark 10% | 83% / 15% / 3% / 0% |
| 8 | 87 | strike 80%, shot 12%, floor 8% | scout 30%, skulker 27%, bulwark 19%, spitter 12%, pod:seeder 8% | 24% | 5% | scout 47%, skulker 26%, spitter 15%, relay 12% | 85% / 13% / 2% / 0% |
| 9 | 106 | strike 100% | scout 88%, skulker 12% | 53% | 0% | scout 100% | 85% / 10% / 5% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 24% | 35% | 1% | 0.0 |
| 2 | 19% | 37% | 3% | 0.0 |
| 3 | 17% | 37% | 6% | 0.2 |
| 4 | 12% | 45% | 8% | 0.8 |
| 5 | 10% | 30% | 10% | 2.1 |
| 6 | 11% | 22% | 9% | 1.9 |
| 7 | 11% | 18% | 7% | 0.7 |
| 8 | 10% | 26% | 7% | 0.6 |
| 9 | 26% | 46% | 1% | 0.1 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 2 | 0.6 | rifle 98%, shotgun 2% | rifle 91%, shotgun 5%, melee 4%, aux 0% |
| 3 | 1.4 | rifle 96%, shotgun 4% | rifle 85%, shotgun 9%, melee 6%, aux 0% |
| 4 | 3.5 | rifle 90%, shotgun 10% | rifle 75%, shotgun 20%, melee 5%, aux 0% |
| 5 | 5.1 | rifle 87%, shotgun 13% | rifle 64%, shotgun 27%, melee 9%, aux 0% |
| 6 | 5.9 | rifle 86%, shotgun 14% | rifle 62%, shotgun 28%, melee 9%, aux 1% |
| 7 | 6.3 | rifle 85%, shotgun 15% | rifle 57%, shotgun 33%, melee 8%, aux 1% |
| 8 | 7.3 | rifle 83%, shotgun 17% | rifle 58%, shotgun 32%, melee 10% |
| 9 | 1.0 | shotgun 67%, rifle 33% | shotgun 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | scout 100% |
| 2 | scout 91%, spitter 9% |
| 3 | scout 83%, skulker 8%, spitter 8% |
| 4 | scout 77%, skulker 10%, relay 8%, spitter 6% |
| 5 | scout 60%, skulker 13%, spitter 13%, bulwark 7%, relay 7% |
| 6 | scout 51%, spitter 25%, skulker 12%, seeder 6%, bulwark 3%, relay 3% |
| 7 | scout 45%, spitter 21%, skulker 16%, bulwark 8%, relay 7%, seeder 3% |
| 8 | scout 33%, spitter 20%, skulker 16%, relay 11%, bulwark 10%, seeder 10% |
| 9 | scout 37%, spitter 20%, skulker 15%, seeder 10%, relay 10%, bulwark 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 401 | 104 | 13 |
| reverbChamber | 394 | 105 | 9 |
| kitingProtocol | 390 | 77 | 8 |
| ablativePlates | 386 | 105 | 12 |
| disruptor | 382 | 94 | 13 |
| nanosplice | 379 | 107 | 15 |
| reservoirMesh | 373 | 89 | 15 |
| slipstreamBaffles | 369 | 83 | 13 |
| glassChamber | 346 | 113 | 14 |
| shotgun | 156 | 0 | 0 |
