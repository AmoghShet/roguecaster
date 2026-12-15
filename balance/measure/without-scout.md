# Measurement: without-scout

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without scout, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.38 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 87%, 5: 73%, 6: 49%, 7: 25%, 8: 9%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 111 to 212 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 60%, bulwark 12%, skulker 11%, spitter 11%, pod:seeder 6%.
- Where the last blow came from: in view 61%, out of view, marked 31%, underfoot 6%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 80%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 2 | 5 | 1 | 0.0 | 21.6 | 100% | 100% (82% to 100%) | 2.9 / 6.9 | 0.0 |
| 2 | 298 | 13 | 6 | 2 | 0.0 | 26.2 | 100% | 100% (74% to 100%) | 2.5 / 7.2 | 0.0 |
| 3 | 285 | 25 | 8 | 3 | 0.0 | 31.7 | 100% | 100% (76% to 100%) | 2.6 / 6.7 | 0.0 |
| 4 | 260 | 42 | 9 | 4 | 0.0 | 42.2 | 100% | 100% (78% to 100%) | 8.2 / 18.1 | 0.0 |
| 5 | 218 | 72 | 10 | 5 | 1.0 | 45.3 | 100% | 89% (68% to 100%) | 8.1 / 15.5 | 0.0 |
| 6 | 146 | 71 | 11 | 5 | 1.0 | 44.2 | 95% | 79% (54% to 100%) | 7.9 / 15.2 | 0.0 |
| 7 | 75 | 49 | 14 | 5 | 2.0 | 55.2 | 87% | 100% (88% to 100%) | 10.5 / 15.9 | 0.0 |
| 8 | 26 | 21 | 16 | 6 | 2.0 | 60.1 | 100% | 100% (72% to 100%) | 10.3 / 15.0 | 0.0 |
| 9 | 5 | 5 | 17 | 6 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 27% | 16% / 61% / 23% | 12% / 54% / 34% | 6% | 3.4 |
| 2 | 562 | 18% / 49% / 33% | 13% / 60% / 27% | 17% / 59% / 24% | 13% / 52% / 35% | 5% | 3.5 |
| 3 | 736 | 23% / 50% / 27% | 16% / 59% / 25% | 21% / 60% / 18% | 15% / 55% / 30% | 5% | 3.3 |
| 4 | 729 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 57% / 19% | 17% / 53% / 31% | 7% | 3.3 |
| 5 | 903 | 18% / 47% / 35% | 25% / 59% / 16% | 33% / 55% / 12% | 20% / 57% / 22% | 4% | 3.1 |
| 6 | 968 | 17% / 45% / 37% | 26% / 58% / 17% | 33% / 53% / 14% | 19% / 53% / 28% | 3% | 3.5 |
| 7 | 1002 | 16% / 43% / 41% | 27% / 55% / 18% | 32% / 51% / 17% | 21% / 51% / 29% | 2% | 3.3 |
| 8 | 1124 | 15% / 43% / 41% | 19% / 58% / 23% | 20% / 58% / 22% | 13% / 41% / 45% | 2% | 3.8 |
| 9 | 1272 | 14% / 41% / 44% | 6% / 66% / 28% | 4% / 85% / 12% | 0% / 35% / 65% | 1% | 2.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 5% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 7% | 10% | 9% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 6 | 5% | 1% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 5% | 7% | 5% | Foundry 72%, Quench Hall 28% | Foundry 82%, Quench Hall 18% | Foundry 80%, Quench Hall 20% |
| 8 | 7% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 56%, Quench Hall 44% | Foundry 49%, Quench Hall 51% |
| 9 | 3% | 7% | 19% | 12% | Foundry 70%, Quench Hall 30% | Foundry 67%, Quench Hall 33% | Foundry 62%, Quench Hall 38% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 16 | strike 100% | brute 100% | 74% | 1% | brute 100% | 93% / 6% / 1% / 0% |
| 2 | 24 | strike 88%, shot 12% | brute 88%, spitter 12% | 72% | 3% | brute 95%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 39 | strike 91%, shot 9% | brute 79%, skulker 12%, spitter 9% | 57% | 3% | brute 93%, spitter 4%, skulker 3% | 91% / 8% / 1% / 0% |
| 4 | 43 | strike 94%, shot 6% | brute 70%, skulker 14%, relay 10%, spitter 6% | 58% | 3% | brute 79%, relay 14%, skulker 5%, spitter 2% | 91% / 8% / 1% / 0% |
| 5 | 78 | strike 87%, shot 13% | brute 39%, bulwark 23%, skulker 19%, spitter 13%, relay 5% | 33% | 2% | brute 48%, bulwark 21%, relay 13%, skulker 10% | 89% / 10% / 1% / 0% |
| 6 | 98 | strike 66%, shot 21%, floor 13% | brute 38%, spitter 21%, skulker 15%, pod:seeder 13%, bulwark 11% | 30% | 2% | brute 53%, spitter 15%, bulwark 15%, skulker 11% | 87% / 12% / 1% / 0% |
| 7 | 108 | strike 71%, shot 21%, floor 8% | brute 32%, skulker 24%, spitter 21%, bulwark 13%, pod:seeder 8% | 23% | 3% | brute 32%, skulker 23%, spitter 22%, bulwark 17% | 85% / 12% / 2% / 0% |
| 8 | 95 | strike 80%, floor 12%, shot 8% | brute 32%, bulwark 24%, skulker 22%, pod:seeder 12%, spitter 8% | 23% | 1% | brute 48%, spitter 25%, skulker 14%, bulwark 13% | 83% / 15% / 2% / 0% |
| 9 | 115 | strike 89%, shot 8%, floor 4% | brute 60%, skulker 22%, spitter 8%, bulwark 6%, pod:seeder 4% | 9% | 5% | skulker 100% | 71% / 29% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 43% | 8% | 0.0 |
| 2 | 16% | 42% | 11% | 1.6 |
| 3 | 13% | 40% | 13% | 3.5 |
| 4 | 10% | 46% | 13% | 4.1 |
| 5 | 10% | 30% | 10% | 2.7 |
| 6 | 10% | 24% | 10% | 2.4 |
| 7 | 9% | 23% | 10% | 2.0 |
| 8 | 10% | 19% | 4% | 0.0 |
| 9 | 15% | 14% | 2% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 100%, melee 0% |
| 2 | 0.5 | rifle 98%, shotgun 2% | rifle 96%, shotgun 3%, melee 1%, aux 0% |
| 3 | 1.5 | rifle 96%, shotgun 4% | rifle 89%, shotgun 9%, melee 2%, aux 0% |
| 4 | 2.9 | rifle 92%, shotgun 8% | rifle 81%, shotgun 17%, melee 2%, aux 0% |
| 5 | 5.3 | rifle 88%, shotgun 12% | rifle 68%, shotgun 26%, melee 4%, aux 1% |
| 6 | 5.6 | rifle 87%, shotgun 13% | rifle 71%, shotgun 24%, melee 4%, aux 1% |
| 7 | 6.2 | rifle 88%, shotgun 12% | rifle 68%, shotgun 26%, melee 6%, aux 0% |
| 8 | 3.9 | rifle 91%, shotgun 9% | rifle 77%, shotgun 20%, melee 3% |
| 9 | 1.4 | rifle 93%, shotgun 7% | rifle 65%, shotgun 19%, melee 15% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 100% |
| 2 | brute 83%, spitter 17% |
| 3 | brute 76%, skulker 13%, spitter 12% |
| 4 | brute 67%, skulker 14%, relay 11%, spitter 8% |
| 5 | brute 46%, spitter 18%, skulker 18%, bulwark 10%, relay 9% |
| 6 | brute 41%, spitter 25%, skulker 16%, seeder 9%, bulwark 5%, relay 4% |
| 7 | brute 36%, spitter 23%, skulker 19%, relay 9%, bulwark 8%, seeder 5% |
| 8 | brute 30%, spitter 22%, skulker 17%, relay 12%, bulwark 11%, seeder 8% |
| 9 | brute 36%, spitter 20%, skulker 16%, bulwark 9%, seeder 9%, relay 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 440 | 111 | 18 |
| kitingProtocol | 433 | 86 | 11 |
| reverbChamber | 428 | 124 | 12 |
| burstChamber | 426 | 103 | 13 |
| nanosplice | 422 | 115 | 15 |
| glassChamber | 414 | 114 | 18 |
| disruptor | 413 | 100 | 10 |
| slipstreamBaffles | 405 | 91 | 17 |
| reservoirMesh | 387 | 101 | 14 |
| shotgun | 171 | 0 | 0 |
