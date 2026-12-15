# Measurement: without-relay

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without relay, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.26 (standard error 0.09), median 5, middle half 5 to 6, range 1 to 8.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 75%, 6: 48%, 7: 19%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 147 s, middle half 107 to 185 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 42%, scout 25%, spitter 12%, bulwark 9%, skulker 8%, pod:seeder 3%.
- Where the last blow came from: in view 59%, out of view, marked 36%, underfoot 3%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 83%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 257 | 32 | 11 | 4 | 0.0 | 33.5 | 100% | 100% (88% to 100%) | 2.9 / 7.0 | 0.0 |
| 5 | 225 | 81 | 12 | 5 | 1.0 | 41.9 | 100% | 83% (57% to 100%) | 9.0 / 14.5 | 0.0 |
| 6 | 144 | 86 | 13 | 6 | 1.0 | 45.0 | 93% | 79% (54% to 100%) | 8.4 / 14.5 | 0.0 |
| 7 | 58 | 44 | 16 | 6 | 2.0 | 50.6 | 92% | 99% (49% to 100%) | 9.6 / 14.3 | 0.0 |
| 8 | 14 | 14 | 18 | 6 | 2.0 | - | 99% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 17% / 59% / 24% | 21% / 58% / 21% | 12% / 55% / 33% | 4% | 3.3 |
| 5 | 884 | 18% / 47% / 35% | 22% / 59% / 19% | 28% / 57% / 15% | 14% / 55% / 31% | 3% | 3.0 |
| 6 | 948 | 17% / 45% / 38% | 25% / 57% / 19% | 29% / 55% / 16% | 15% / 51% / 34% | 3% | 3.0 |
| 7 | 1002 | 16% / 43% / 41% | 26% / 55% / 19% | 30% / 55% / 15% | 16% / 47% / 36% | 2% | 3.2 |
| 8 | 1200 | 16% / 43% / 41% | 19% / 58% / 23% | 17% / 64% / 19% | 9% / 42% / 49% | 2% | 3.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 1% | 2% | 2% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 6 | 6% | 2% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 8% | 11% | 9% | Foundry 71%, Quench Hall 29% | Foundry 77%, Quench Hall 23% | Foundry 73%, Quench Hall 27% |
| 8 | 6% | 2% | 4% | 4% | Foundry 71%, Quench Hall 29% | Foundry 54%, Quench Hall 46% | Foundry 49%, Quench Hall 51% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 26 | strike 92%, shot 8% | brute 47%, scout 30%, skulker 15%, spitter 8% | 48% | 4% | brute 50%, scout 39%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 5 | 79 | strike 90%, shot 10% | brute 30%, bulwark 25%, skulker 17%, scout 17%, spitter 10% | 31% | 2% | scout 27%, bulwark 27%, brute 27%, skulker 11% | 87% / 11% / 1% / 0% |
| 6 | 94 | strike 76%, shot 16%, floor 9% | brute 28%, skulker 18%, spitter 16%, bulwark 15%, scout 15% | 33% | 1% | brute 32%, scout 23%, bulwark 17%, skulker 15% | 84% / 14% / 2% / 0% |
| 7 | 102 | strike 83%, shot 12%, floor 5% | brute 26%, skulker 24%, scout 19%, bulwark 14%, spitter 12% | 38% | 2% | skulker 28%, brute 23%, scout 21%, bulwark 17% | 78% / 18% / 4% / 0% |
| 8 | 104 | strike 69%, shot 17%, floor 14% | brute 24%, skulker 23%, spitter 17%, scout 16%, pod:seeder 14% | 34% | 4% | scout 28%, skulker 26%, brute 26%, spitter 13% | 79% / 18% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 10% | 1.7 |
| 4 | 13% | 32% | 8% | 1.5 |
| 5 | 11% | 24% | 7% | 1.7 |
| 6 | 11% | 20% | 8% | 1.9 |
| 7 | 12% | 14% | 6% | 0.8 |
| 8 | 14% | 10% | 6% | 0.4 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 12%, melee 3%, aux 0% |
| 4 | 3.5 | rifle 92%, shotgun 8% | rifle 79%, shotgun 18%, melee 3%, aux 0% |
| 5 | 5.4 | rifle 88%, shotgun 12% | rifle 68%, shotgun 26%, melee 6%, aux 1% |
| 6 | 5.6 | rifle 88%, shotgun 12% | rifle 64%, shotgun 28%, melee 7%, aux 1% |
| 7 | 4.4 | rifle 87%, shotgun 13% | rifle 64%, shotgun 27%, melee 9%, aux 0% |
| 8 | 3.9 | rifle 88%, shotgun 12% | rifle 66%, shotgun 29%, melee 6% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 45%, scout 37%, skulker 11%, spitter 7% |
| 5 | brute 33%, scout 29%, skulker 15%, spitter 15%, bulwark 9% |
| 6 | brute 28%, scout 24%, spitter 19%, skulker 14%, seeder 8%, bulwark 7% |
| 7 | brute 27%, scout 23%, spitter 19%, skulker 16%, bulwark 10%, seeder 5% |
| 8 | brute 25%, scout 21%, spitter 19%, skulker 17%, bulwark 10%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 426 | 113 | 13 |
| ablativePlates | 423 | 95 | 15 |
| kitingProtocol | 422 | 105 | 11 |
| slipstreamBaffles | 418 | 98 | 18 |
| glassChamber | 410 | 102 | 19 |
| reservoirMesh | 404 | 108 | 8 |
| reverbChamber | 396 | 126 | 12 |
| disruptor | 391 | 79 | 5 |
| nanosplice | 382 | 110 | 14 |
| shotgun | 159 | 0 | 0 |
