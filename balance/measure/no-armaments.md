# Measurement: no-armaments

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.17 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 84%, 5: 72%, 6: 43%, 7: 19%, 8: 4%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 156 s, middle half 105 to 196 s. Share of all play time spent in waves 1 and 2: 30%.
- What dealt the last blow: brute 38%, scout 27%, bulwark 12%, skulker 10%, spitter 9%, pod:seeder 5%.
- Where the last blow came from: in view 55%, out of view, marked 38%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 84%. Different socket sets at the end: 44 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.1 | 100% | 100% (82% to 100%) | 2.7 / 7.3 | 0.0 |
| 3 | 282 | 29 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (83% to 100%) | 2.7 / 7.0 | 0.0 |
| 4 | 253 | 37 | 11 | 5 | 0.0 | 41.1 | 100% | 92% (79% to 100%) | 10.1 / 17.7 | 0.0 |
| 5 | 216 | 86 | 12 | 6 | 1.0 | 45.9 | 100% | 89% (69% to 100%) | 10.5 / 16.4 | 0.0 |
| 6 | 130 | 74 | 14 | 6 | 1.0 | 42.4 | 95% | 100% (72% to 100%) | 7.5 / 15.4 | 0.0 |
| 7 | 56 | 43 | 16 | 6 | 2.0 | 62.4 | 100% | 80% (69% to 100%) | 7.7 / 18.4 | 0.0 |
| 8 | 13 | 9 | 17 | 7 | 2.0 | 71.1 | 85% | 100% (92% to 100%) | 11.3 / 15.8 | 0.0 |
| 9 | 4 | 4 | 18 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 11% / 54% / 35% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 12% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 58% / 18% | 17% / 53% / 30% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 28% / 56% / 16% | 36% / 54% / 11% | 23% / 52% / 26% | 4% | 3.1 |
| 6 | 931 | 17% / 45% / 38% | 28% / 55% / 17% | 36% / 50% / 14% | 24% / 52% / 25% | 2% | 3.2 |
| 7 | 997 | 16% / 42% / 42% | 25% / 58% / 17% | 28% / 60% / 12% | 17% / 49% / 34% | 2% | 2.9 |
| 8 | 1184 | 16% / 42% / 42% | 16% / 58% / 26% | 26% / 61% / 13% | 16% / 35% / 50% | 2% | 3.6 |
| 9 | 1201 | 15% / 40% / 45% | 2% / 45% / 53% | 7% / 33% / 60% | 0% / 27% / 73% | 2% | 3.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 2% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 2% | 3% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 6 | 6% | 1% | 1% | 0% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 7 | 7% | 5% | 7% | 5% | Foundry 71%, Quench Hall 29% | Foundry 84%, Quench Hall 16% | Foundry 83%, Quench Hall 17% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 54%, Quench Hall 46% | Foundry 50%, Quench Hall 50% |
| 9 | 3% | 6% | 7% | 0% | Foundry 68%, Quench Hall 32% | Foundry 62%, Quench Hall 38% | Foundry 53%, Quench Hall 47% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 64% | 5% | brute 62%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 53%, scout 23%, skulker 15%, spitter 8% | 51% | 4% | brute 64%, scout 28%, skulker 4%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 41 | strike 94%, shot 6% | brute 41%, scout 26%, skulker 15%, relay 13%, spitter 6% | 55% | 4% | brute 42%, scout 29%, relay 19%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 82 | strike 90%, shot 10% | brute 27%, bulwark 25%, skulker 18%, scout 16%, spitter 10% | 35% | 2% | bulwark 27%, brute 26%, scout 22%, skulker 12% | 89% / 10% / 1% / 0% |
| 6 | 93 | strike 72%, shot 17%, floor 10% | brute 30%, scout 20%, spitter 17%, skulker 16%, pod:seeder 10% | 33% | 2% | brute 33%, scout 30%, skulker 15%, spitter 13% | 85% / 13% / 2% / 0% |
| 7 | 100 | strike 82%, shot 13%, floor 5% | brute 26%, scout 23%, skulker 20%, spitter 13%, bulwark 11% | 31% | 2% | scout 32%, brute 23%, spitter 15%, skulker 14% | 81% / 16% / 3% / 0% |
| 8 | 101 | strike 81%, floor 14%, shot 5% | brute 23%, skulker 21%, bulwark 20%, scout 17%, pod:seeder 14% | 26% | 2% | skulker 42%, scout 26%, brute 21%, bulwark 12% | 84% / 13% / 2% / 0% |
| 9 | 73 | strike 87%, shot 7%, floor 6% | skulker 39%, scout 30%, brute 19%, spitter 7%, pod:seeder 6% | 21% | 0% | scout 61%, skulker 39% | 69% / 21% / 9% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 41% | 8% | 0.0 |
| 3 | 14% | 39% | 9% | 1.6 |
| 4 | 10% | 43% | 10% | 2.7 |
| 5 | 10% | 31% | 9% | 2.1 |
| 6 | 11% | 23% | 9% | 1.7 |
| 7 | 11% | 20% | 9% | 1.5 |
| 8 | 9% | 20% | 5% | 1.3 |
| 9 | 18% | 13% | 3% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2%, aux 0% |
| 3 | 0.0 | rifle 100% | rifle 96%, melee 4%, aux 0% |
| 4 | 0.0 | rifle 100% | rifle 96%, melee 4%, aux 0% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7%, aux 0% |
| 6 | 0.0 | rifle 100% | rifle 92%, melee 7%, aux 1% |
| 7 | 0.0 | rifle 100% | rifle 89%, melee 10%, aux 1% |
| 8 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 9 | 0.0 | rifle 100% | rifle 93%, melee 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 36%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 15%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 27%, scout 27%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 24%, scout 23%, spitter 18%, skulker 15%, bulwark 9%, relay 7%, seeder 3% |
| 8 | brute 23%, scout 19%, spitter 16%, skulker 15%, relay 10%, bulwark 10%, seeder 9% |
| 9 | scout 23%, brute 21%, spitter 17%, skulker 15%, seeder 9%, relay 8%, bulwark 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 424 | 123 | 10 |
| slipstreamBaffles | 412 | 108 | 18 |
| reservoirMesh | 402 | 121 | 19 |
| disruptor | 390 | 99 | 12 |
| burstChamber | 388 | 115 | 21 |
| nanosplice | 384 | 118 | 16 |
| reverbChamber | 379 | 110 | 20 |
| ablativePlates | 379 | 96 | 23 |
| kitingProtocol | 365 | 90 | 11 |
| shotgun | 230 | 0 | 0 |
