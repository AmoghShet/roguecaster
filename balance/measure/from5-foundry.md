# Measurement: from5-foundry

300 seeded runs from seed 1. Options: max-wave 14, mortal-from 5, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground foundry, wagers 0, temper 0, seat none. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.56 (standard error 0.04), median 5, middle half 5 to 6, range 5 to 8.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 42%, 7: 11%, 8: 3%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 179 s, middle half 156 to 217 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 39%, scout 22%, skulker 14%, spitter 13%, bulwark 10%, pod:seeder 3%.
- Where the last blow came from: in view 59%, out of view, marked 37%, underfoot 3%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 100%. Different socket sets at the end: 27 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 0 | 7 | 2 | 0.0 | 24.2 | 100% | 100% (100% to 100%) | 2.7 / 7.7 | 0.0 |
| 2 | 300 | 0 | 8 | 3 | 0.0 | 29.4 | 100% | 100% (100% to 100%) | 2.6 / 7.8 | 0.0 |
| 3 | 300 | 0 | 10 | 4 | 0.0 | 34.1 | 100% | 100% (100% to 100%) | 2.9 / 8.0 | 0.0 |
| 4 | 300 | 0 | 11 | 5 | 0.0 | 50.9 | 100% | 100% (100% to 100%) | 14.8 / 23.2 | 0.0 |
| 5 | 300 | 174 | 12 | 6 | 1.0 | 55.0 | 100% | 87% (68% to 100%) | 12.3 / 21.1 | 0.0 |
| 6 | 126 | 92 | 13 | 6 | 1.0 | 50.0 | 94% | 100% (56% to 100%) | 10.5 / 22.4 | 0.0 |
| 7 | 34 | 26 | 16 | 6 | 2.0 | 75.6 | 100% | 92% (80% to 100%) | 13.3 / 20.7 | 0.0 |
| 8 | 8 | 8 | 18 | 7 | 2.0 | - | 93% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 21% / 55% / 25% | 23% / 55% / 21% | 13% / 51% / 35% | 3% | 2.9 |
| 2 | 561 | 18% / 49% / 33% | 22% / 55% / 22% | 24% / 54% / 21% | 12% / 52% / 36% | 3% | 3.2 |
| 3 | 733 | 23% / 50% / 27% | 24% / 56% / 20% | 28% / 56% / 15% | 15% / 53% / 32% | 3% | 2.8 |
| 4 | 733 | 23% / 50% / 27% | 26% / 56% / 18% | 30% / 56% / 14% | 18% / 52% / 30% | 7% | 2.8 |
| 5 | 898 | 18% / 47% / 34% | 38% / 51% / 11% | 46% / 46% / 7% | 23% / 59% / 19% | 2% | 2.6 |
| 6 | 956 | 17% / 45% / 38% | 32% / 56% / 12% | 38% / 51% / 11% | 23% / 51% / 26% | 2% | 2.8 |
| 7 | 1015 | 16% / 43% / 41% | 36% / 55% / 9% | 36% / 58% / 6% | 21% / 51% / 28% | 2% | 3.1 |
| 8 | 1151 | 17% / 43% / 41% | 51% / 44% / 5% | 66% / 29% / 5% | 37% / 52% / 11% | 2% | 2.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 4% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 6% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 0% | 0% | 0% | Foundry 81%, Quench Hall 19% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 6 | 5% | 0% | 0% | 0% | Foundry 77%, Quench Hall 23% | Foundry 99%, Quench Hall 1% | Foundry 100%, Quench Hall 0% |
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 8 | 7% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 40 | strike 100% | scout 53%, brute 47% | 72% | 3% | scout 52%, brute 48% | 86% / 12% / 2% / 0% |
| 2 | 38 | strike 91%, shot 9% | brute 56%, scout 35%, spitter 9% | 66% | 4% | brute 59%, scout 37%, spitter 4% | 86% / 12% / 2% / 0% |
| 3 | 65 | strike 93%, shot 7% | brute 53%, scout 30%, skulker 10%, spitter 7% | 54% | 3% | brute 57%, scout 35%, skulker 5%, spitter 3% | 85% / 13% / 2% / 0% |
| 4 | 86 | strike 95%, shot 5% | brute 46%, scout 33%, skulker 10%, relay 6%, spitter 5% | 55% | 2% | brute 46%, scout 36%, relay 9%, skulker 7% | 88% / 11% / 1% / 0% |
| 5 | 102 | strike 89%, shot 11% | brute 31%, scout 25%, skulker 16%, bulwark 16%, spitter 11% | 40% | 2% | scout 34%, brute 29%, bulwark 16%, skulker 11% | 86% / 12% / 2% / 0% |
| 6 | 102 | strike 79%, shot 14%, floor 8% | brute 32%, scout 25%, skulker 17%, spitter 14%, pod:seeder 8% | 41% | 1% | scout 37%, brute 35%, skulker 15%, spitter 9% | 84% / 14% / 2% / 0% |
| 7 | 98 | strike 84%, shot 15%, floor 1% | brute 30%, skulker 23%, scout 22%, spitter 15%, bulwark 7% | 34% | 3% | scout 36%, skulker 24%, brute 23%, spitter 9% | 89% / 10% / 1% / 0% |
| 8 | 109 | strike 81%, shot 12%, floor 6% | brute 37%, skulker 27%, scout 17%, spitter 12%, pod:seeder 6% | 17% | 0% | brute 57%, skulker 31%, scout 12% | 87% / 11% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 17% | 46% | 0% | 0.0 |
| 2 | 14% | 44% | 0% | 0.0 |
| 3 | 12% | 43% | 0% | 0.0 |
| 4 | 8% | 52% | 0% | 0.0 |
| 5 | 10% | 39% | 12% | 2.2 |
| 6 | 11% | 33% | 12% | 2.3 |
| 7 | 10% | 37% | 11% | 1.7 |
| 8 | 12% | 20% | 3% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 2 | 0.7 | rifle 97%, shotgun 3% | rifle 88%, shotgun 6%, melee 5%, aux 0% |
| 3 | 1.7 | rifle 94%, shotgun 6% | rifle 80%, shotgun 12%, melee 8%, aux 0% |
| 4 | 3.8 | rifle 89%, shotgun 11% | rifle 69%, shotgun 23%, melee 6%, aux 1% |
| 5 | 4.2 | rifle 84%, shotgun 16% | rifle 57%, shotgun 32%, melee 10%, aux 1% |
| 6 | 4.9 | rifle 82%, shotgun 18% | rifle 54%, shotgun 35%, melee 9%, aux 1% |
| 7 | 3.7 | rifle 86%, shotgun 14% | rifle 66%, shotgun 26%, melee 7%, aux 1% |
| 8 | 4.5 | rifle 84%, shotgun 16% | rifle 50%, shotgun 39%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 10% |
| 4 | brute 42%, scout 32%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 24%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 27%, scout 20%, spitter 18%, skulker 15%, relay 9%, bulwark 7%, seeder 3% |
| 8 | brute 26%, scout 21%, spitter 19%, relay 10%, skulker 10%, bulwark 8%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 470 | 117 | 10 |
| reverbChamber | 456 | 123 | 14 |
| nanosplice | 444 | 112 | 14 |
| ablativePlates | 437 | 123 | 19 |
| burstChamber | 434 | 121 | 16 |
| reservoirMesh | 426 | 113 | 15 |
| slipstreamBaffles | 425 | 116 | 15 |
| glassChamber | 416 | 101 | 15 |
| disruptor | 409 | 110 | 18 |
| shotgun | 187 | 0 | 0 |
