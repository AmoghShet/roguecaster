# Measurement: without-bulwark-no-elites

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without bulwark, elites 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.30 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 50%, 7: 22%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 160 s, middle half 109 to 201 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 46%, scout 26%, spitter 12%, skulker 9%, pod:seeder 6%.
- Where the last blow came from: in view 54%, out of view, marked 38%, underfoot 6%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 257 | 35 | 11 | 5 | 0.0 | 40.4 | 100% | 94% (79% to 100%) | 8.2 / 18.3 | 0.0 |
| 5 | 222 | 73 | 13 | 5 | 0.0 | 40.6 | 100% | 94% (78% to 100%) | 8.4 / 16.0 | 0.0 |
| 6 | 149 | 83 | 14 | 6 | 0.0 | 43.2 | 100% | 91% (72% to 100%) | 7.0 / 15.3 | 0.0 |
| 7 | 66 | 52 | 17 | 6 | 0.0 | 48.3 | 97% | 100% (64% to 100%) | 7.3 / 12.3 | 0.0 |
| 8 | 14 | 13 | 19 | 6 | 0.0 | 56.8 | 100% | 100% (100% to 100%) | 4.3 / 4.3 | 0.0 |
| 9 | 1 | 0 | 22 | 6 | 0.0 | 55.6 | 100% | 100% (100% to 100%) | 7.7 / 7.7 | 0.0 |
| 10 | 1 | 1 | 21 | 5 | 0.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 27% / 56% / 17% | 36% / 51% / 13% | 22% / 53% / 25% | 4% | 3.0 |
| 6 | 929 | 17% / 45% / 38% | 29% / 55% / 17% | 38% / 50% / 12% | 23% / 50% / 28% | 3% | 3.3 |
| 7 | 1031 | 16% / 43% / 41% | 28% / 54% / 17% | 33% / 55% / 12% | 22% / 51% / 26% | 2% | 3.2 |
| 8 | 1152 | 15% / 42% / 43% | 19% / 59% / 22% | 24% / 61% / 16% | 13% / 39% / 48% | 2% | 3.1 |
| 9 | 1211 | 17% / 43% / 40% | 2% / 77% / 21% | 0% / 82% / 18% | 0% / 23% / 77% | 6% | 4.4 |
| 10 | 1390 | 15% / 42% / 43% | 15% / 26% / 59% | 22% / 67% / 11% | 0% / 78% / 22% | 2% | 1.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 2% | 3% | 1% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 4% | 6% | 4% | Foundry 71%, Quench Hall 29% | Foundry 86%, Quench Hall 14% | Foundry 84%, Quench Hall 16% |
| 8 | 7% | 4% | 5% | 5% | Foundry 70%, Quench Hall 30% | Foundry 68%, Quench Hall 32% | Foundry 66%, Quench Hall 34% |
| 9 | 3% | 14% | 18% | 9% | Foundry 69%, Quench Hall 31% | Foundry 12%, Quench Hall 88% | Foundry 5%, Quench Hall 95% |
| 10 | 13% | 0% | 0% | 0% | Foundry 60%, Quench Hall 27%, Slag Deep 13% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 42%, scout 26%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 46%, scout 28%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 72 | strike 88%, shot 12% | brute 40%, skulker 21%, scout 21%, spitter 12%, relay 6% | 36% | 3% | brute 36%, scout 29%, relay 14%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 93 | strike 66%, shot 20%, floor 14% | brute 31%, spitter 20%, scout 18%, skulker 15%, pod:seeder 14% | 30% | 2% | brute 34%, scout 31%, spitter 14%, skulker 13% | 86% / 12% / 2% / 0% |
| 7 | 97 | strike 82%, shot 12%, floor 6% | brute 31%, skulker 28%, scout 21%, spitter 12%, pod:seeder 6% | 35% | 4% | scout 30%, skulker 28%, brute 25%, spitter 13% | 83% / 15% / 2% / 0% |
| 8 | 98 | strike 83%, shot 11%, floor 6% | brute 38%, skulker 32%, scout 13%, spitter 11%, pod:seeder 6% | 33% | 0% | brute 48%, skulker 39%, scout 9%, spitter 5% | 79% / 16% / 4% / 1% |
| 9 | 88 | strike 68%, floor 32% | brute 68%, pod:seeder 32% | 50% | 0% | brute 100% | 77% / 22% / 1% / 0% |
| 10 | 92 | strike 100% | skulker 57%, scout 43% | 28% | 0% | skulker 100% | 74% / 22% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 10% | 1.7 |
| 4 | 10% | 43% | 10% | 2.7 |
| 5 | 11% | 33% | 10% | 1.8 |
| 6 | 11% | 26% | 10% | 2.1 |
| 7 | 12% | 21% | 7% | 0.6 |
| 8 | 14% | 13% | 5% | 0.4 |
| 9 | 7% | 11% | 1% | 0.5 |
| 10 | 14% | 12% | 1% | 0.1 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 12%, melee 3%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.7 | rifle 85%, shotgun 15% | rifle 64%, shotgun 28%, melee 7%, aux 1% |
| 6 | 5.7 | rifle 86%, shotgun 14% | rifle 67%, shotgun 26%, melee 7%, aux 1% |
| 7 | 5.7 | rifle 82%, shotgun 18% | rifle 57%, shotgun 34%, melee 7%, aux 1% |
| 8 | 5.4 | rifle 81%, shotgun 19% | rifle 55%, shotgun 39%, melee 6% |
| 9 | 8.0 | rifle 95%, shotgun 5% | rifle 91%, shotgun 9% |
| 10 | 3.0 | rifle 69%, shotgun 31% | shotgun 67%, rifle 22%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 35%, scout 29%, skulker 14%, spitter 14%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 20%, skulker 13%, seeder 7%, relay 6% |
| 7 | brute 27%, scout 24%, spitter 18%, skulker 16%, relay 10%, seeder 5% |
| 8 | brute 28%, scout 24%, spitter 17%, skulker 15%, relay 10%, seeder 7% |
| 9 | scout 32%, brute 23%, skulker 14%, spitter 14%, seeder 9%, relay 9% |
| 10 | scout 29%, brute 29%, spitter 19%, skulker 14%, seeder 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 437 | 98 | 19 |
| glassChamber | 426 | 111 | 11 |
| nanosplice | 415 | 113 | 8 |
| reverbChamber | 413 | 121 | 12 |
| kitingProtocol | 410 | 107 | 6 |
| reservoirMesh | 409 | 106 | 14 |
| burstChamber | 403 | 111 | 23 |
| ablativePlates | 398 | 95 | 16 |
| disruptor | 382 | 75 | 9 |
| shotgun | 174 | 0 | 0 |
