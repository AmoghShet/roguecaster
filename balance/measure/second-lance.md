# Measurement: second-lance

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second lance, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.00 (standard error 0.11), median 5, middle half 3 to 6, range 1 to 10.
- Share of runs entering wave: 2: 98%, 3: 90%, 4: 75%, 5: 61%, 6: 41%, 7: 22%, 8: 11%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 137 s, middle half 81 to 189 s. Share of all play time spent in waves 1 and 2: 32%.
- What dealt the last blow: brute 39%, scout 35%, skulker 11%, spitter 7%, bulwark 5%, pod:seeder 2%, relay 0%.
- Where the last blow came from: in view 53%, out of view, marked 45%, underfoot 2%, out of view, unmarked 0%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 74%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 6 | 7 | 2 | 0.0 | 20.8 | 100% | 100% (82% to 100%) | 2.5 / 6.2 | 0.0 |
| 2 | 294 | 25 | 8 | 3 | 0.0 | 25.3 | 100% | 100% (75% to 100%) | 2.5 / 7.4 | 0.0 |
| 3 | 269 | 45 | 10 | 4 | 0.0 | 30.0 | 92% | 100% (67% to 100%) | 2.9 / 7.9 | 0.0 |
| 4 | 224 | 40 | 11 | 5 | 0.0 | 39.0 | 100% | 92% (79% to 100%) | 7.3 / 15.8 | 0.0 |
| 5 | 184 | 62 | 12 | 6 | 1.0 | 38.6 | 100% | 83% (57% to 100%) | 7.2 / 15.4 | 0.0 |
| 6 | 122 | 57 | 14 | 6 | 1.0 | 35.8 | 93% | 95% (65% to 100%) | 5.1 / 11.5 | 0.0 |
| 7 | 65 | 33 | 17 | 6 | 2.0 | 43.6 | 100% | 90% (54% to 100%) | 7.2 / 14.6 | 0.0 |
| 8 | 32 | 23 | 18 | 7 | 2.0 | 49.0 | 98% | 78% (57% to 86%) | 10.5 / 19.7 | 0.0 |
| 9 | 9 | 7 | 19 | 7 | 3.0 | 45.7 | 80% | 91% (86% to 95%) | 2.5 / 3.1 | 0.0 |
| 10 | 2 | 2 | 21 | 7 | 3.0 | - | 99% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 28% | 17% / 57% / 27% | 11% / 56% / 33% | 5% | 3.1 |
| 2 | 560 | 18% / 49% / 32% | 14% / 58% / 28% | 17% / 57% / 26% | 10% / 56% / 34% | 5% | 3.4 |
| 3 | 730 | 23% / 50% / 27% | 16% / 59% / 25% | 19% / 58% / 23% | 13% / 55% / 32% | 4% | 3.1 |
| 4 | 727 | 23% / 50% / 27% | 19% / 57% / 24% | 26% / 53% / 21% | 18% / 54% / 28% | 6% | 3.3 |
| 5 | 886 | 18% / 47% / 35% | 23% / 57% / 20% | 28% / 53% / 19% | 17% / 59% / 24% | 4% | 3.5 |
| 6 | 944 | 17% / 45% / 38% | 21% / 55% / 25% | 27% / 51% / 22% | 17% / 48% / 35% | 3% | 3.9 |
| 7 | 1010 | 16% / 43% / 41% | 18% / 54% / 28% | 25% / 45% / 30% | 16% / 45% / 39% | 3% | 4.2 |
| 8 | 1138 | 16% / 42% / 42% | 23% / 48% / 29% | 23% / 53% / 25% | 21% / 48% / 31% | 2% | 4.0 |
| 9 | 1168 | 15% / 41% / 44% | 20% / 53% / 27% | 19% / 55% / 26% | 11% / 55% / 34% | 2% | 4.1 |
| 10 | 1245 | 13% / 40% / 47% | 38% / 58% / 4% | 54% / 46% / 0% | 8% / 92% / 0% | 1% | 3.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 1% | 1% | 1% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 2% | 3% | 3% | Foundry 71%, Quench Hall 29% | Foundry 89%, Quench Hall 11% | Foundry 85%, Quench Hall 15% |
| 8 | 6% | 4% | 3% | 4% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 0% | 0% | 0% | Foundry 67%, Quench Hall 33% | Foundry 87%, Quench Hall 13% | Foundry 78%, Quench Hall 22% |
| 10 | 14% | 0% | 0% | 0% | Foundry 55%, Quench Hall 30%, Slag Deep 15% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 66%, scout 34% | 72% | 4% | brute 66%, scout 34% | 92% / 7% / 1% / 0% |
| 2 | 24 | strike 88%, shot 12% | brute 56%, scout 31%, spitter 12% | 68% | 3% | brute 60%, scout 34%, spitter 6% | 90% / 9% / 1% / 0% |
| 3 | 49 | strike 92%, shot 8% | brute 48%, scout 31%, skulker 13%, spitter 8% | 59% | 4% | brute 54%, scout 35%, skulker 6%, spitter 5% | 89% / 10% / 1% / 0% |
| 4 | 59 | strike 93%, shot 7% | brute 41%, scout 31%, skulker 12%, relay 10%, spitter 7% | 56% | 3% | brute 42%, scout 36%, relay 14%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 86 | strike 89%, shot 11% | brute 28%, scout 24%, skulker 17%, bulwark 15%, spitter 11% | 46% | 4% | scout 33%, brute 30%, bulwark 14%, spitter 9% | 87% / 11% / 2% / 0% |
| 6 | 82 | strike 75%, shot 15%, floor 10% | scout 32%, brute 21%, skulker 17%, spitter 15%, pod:seeder 10% | 44% | 4% | scout 43%, brute 27%, skulker 14%, spitter 8% | 85% / 13% / 2% / 0% |
| 7 | 95 | strike 84%, shot 12%, floor 4% | scout 26%, brute 22%, bulwark 18%, skulker 15%, spitter 12% | 46% | 4% | brute 27%, scout 26%, bulwark 25%, spitter 8% | 85% / 12% / 2% / 0% |
| 8 | 100 | strike 84%, shot 11%, floor 6% | scout 28%, brute 20%, skulker 17%, bulwark 15%, spitter 11% | 41% | 2% | scout 31%, brute 23%, bulwark 20%, skulker 15% | 83% / 14% / 2% / 0% |
| 9 | 98 | strike 82%, shot 13%, floor 5% | scout 33%, skulker 28%, brute 19%, spitter 13%, pod:seeder 5% | 61% | 2% | scout 48%, brute 22%, spitter 15%, skulker 13% | 84% / 13% / 3% / 0% |
| 10 | 115 | strike 91%, shot 9% | scout 52%, brute 28%, skulker 11%, spitter 9% | 66% | 14% | brute 42%, scout 26%, skulker 17%, spitter 14% | 75% / 20% / 5% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 42% | 6% | 0.0 |
| 2 | 16% | 40% | 10% | 1.3 |
| 3 | 14% | 40% | 14% | 3.1 |
| 4 | 11% | 45% | 15% | 4.6 |
| 5 | 11% | 39% | 15% | 3.4 |
| 6 | 13% | 32% | 13% | 3.1 |
| 7 | 11% | 32% | 12% | 1.2 |
| 8 | 12% | 34% | 14% | 2.7 |
| 9 | 13% | 27% | 17% | 2.4 |
| 10 | 18% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 6.8 | rifle 77%, lance 23% | rifle 50%, lance 48%, melee 2% |
| 2 | 8.6 | rifle 75%, lance 25% | lance 51%, rifle 46%, melee 3%, aux 0% |
| 3 | 9.7 | rifle 76%, lance 24% | lance 52%, rifle 42%, melee 5%, aux 0% |
| 4 | 11.9 | rifle 76%, lance 24% | lance 57%, rifle 39%, melee 4%, aux 0% |
| 5 | 11.1 | rifle 78%, lance 22% | lance 61%, rifle 35%, melee 5%, aux 0% |
| 6 | 12.6 | rifle 71%, lance 29% | lance 69%, rifle 27%, melee 4%, aux 0% |
| 7 | 14.7 | rifle 68%, lance 32% | lance 75%, rifle 21%, melee 4% |
| 8 | 11.1 | rifle 75%, lance 25% | lance 71%, rifle 23%, melee 6% |
| 9 | 11.3 | rifle 62%, lance 38% | lance 79%, rifle 19%, aux 1% |
| 10 | 12.0 | rifle 58%, lance 42% | lance 85%, melee 8%, rifle 8% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 32%, scout 25%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 18%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 26%, scout 23%, spitter 17%, skulker 16%, relay 8%, bulwark 7%, seeder 4% |
| 8 | brute 23%, scout 22%, spitter 17%, skulker 13%, relay 9%, bulwark 8%, seeder 8% |
| 9 | scout 23%, brute 21%, spitter 14%, skulker 14%, seeder 10%, relay 10%, bulwark 9% |
| 10 | scout 24%, brute 21%, spitter 19%, skulker 12%, relay 10%, bulwark 10%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 410 | 123 | 22 |
| reservoirMesh | 400 | 117 | 18 |
| disruptor | 392 | 99 | 15 |
| slipstreamBaffles | 382 | 88 | 19 |
| ablativePlates | 379 | 112 | 18 |
| reverbChamber | 377 | 113 | 17 |
| kitingProtocol | 374 | 84 | 14 |
| nanosplice | 367 | 91 | 15 |
| glassChamber | 365 | 114 | 17 |
| shotgun | 157 | 0 | 0 |
