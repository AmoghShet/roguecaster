# Measurement: depth/base

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.39 (standard error 0.09), median 6, middle half 5 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 87%, 5: 77%, 6: 50%, 7: 22%, 8: 9%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 164 s, middle half 119 to 207 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 39%, scout 28%, bulwark 10%, skulker 10%, spitter 7%, pod:seeder 6%, relay 0%, ram 0%.
- Where the last blow came from: in view 54%, out of view, marked 39%, underfoot 6%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 84%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 20 | 10 | 4 | 0.0 | 30.2 | 100% | 100% (87% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 262 | 32 | 11 | 5 | 0.0 | 40.4 | 100% | 100% (83% to 100%) | 7.8 / 17.0 | 0.0 |
| 5 | 230 | 80 | 12 | 6 | 1.0 | 46.0 | 100% | 98% (75% to 100%) | 10.3 / 16.6 | 0.0 |
| 6 | 150 | 85 | 14 | 6 | 1.0 | 43.4 | 100% | 100% (72% to 100%) | 5.4 / 15.7 | 0.0 |
| 7 | 65 | 38 | 16 | 6 | 2.0 | 52.1 | 94% | 81% (66% to 100%) | 8.0 / 15.2 | 0.0 |
| 8 | 27 | 22 | 16 | 7 | 2.0 | 74.5 | 86% | 100% (73% to 100%) | 15.8 / 19.3 | 0.0 |
| 9 | 5 | 5 | 28 | 8 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 722 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 26% / 57% / 17% | 35% / 53% / 12% | 21% / 54% / 25% | 4% | 3.1 |
| 6 | 935 | 17% / 45% / 38% | 26% / 56% / 18% | 30% / 55% / 15% | 21% / 49% / 30% | 3% | 3.3 |
| 7 | 991 | 16% / 43% / 41% | 24% / 58% / 19% | 27% / 60% / 13% | 13% / 51% / 36% | 2% | 2.8 |
| 8 | 1126 | 16% / 43% / 42% | 19% / 56% / 24% | 23% / 55% / 23% | 11% / 52% / 36% | 2% | 3.2 |
| 9 | 1178 | 16% / 43% / 42% | 16% / 66% / 17% | 24% / 53% / 23% | 8% / 43% / 49% | 2% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 7% | 7% | 6% | Foundry 71%, Quench Hall 29% | Foundry 82%, Quench Hall 18% | Foundry 81%, Quench Hall 19% |
| 8 | 7% | 1% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 63%, Quench Hall 37% | Foundry 57%, Quench Hall 43% |
| 9 | 3% | 18% | 14% | 11% | Foundry 67%, Quench Hall 33% | Foundry 58%, Quench Hall 42% | Foundry 55%, Quench Hall 45% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 43%, scout 25%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 47%, scout 27%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 79 | strike 89%, shot 11% | brute 27%, bulwark 24%, skulker 17%, scout 17%, spitter 11% | 34% | 2% | brute 26%, scout 24%, bulwark 22%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 98 | strike 73%, shot 16%, floor 12% | brute 27%, scout 21%, spitter 16%, skulker 15%, pod:seeder 12% | 31% | 3% | scout 35%, brute 27%, spitter 13%, skulker 12% | 85% / 13% / 2% / 0% |
| 7 | 100 | strike 87%, floor 7%, shot 7% | scout 33%, bulwark 16%, skulker 14%, brute 14%, ram 7% | 31% | 3% | scout 40%, skulker 14%, brute 11%, ram 10% | 80% / 17% / 3% / 0% |
| 8 | 113 | strike 78%, shot 11%, floor 11% | brute 32%, skulker 20%, bulwark 12%, scout 12%, spitter 11% | 42% | 4% | brute 39%, bulwark 16%, skulker 14%, spitter 13% | 80% / 16% / 3% / 0% |
| 9 | 136 | strike 95%, shot 3%, floor 2% | skulker 35%, scout 24%, bulwark 19%, brute 13%, mite 3% | 49% | 6% | brute 27%, scout 22%, skulker 22%, bulwark 20% | 68% / 27% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 9% | 1.6 |
| 4 | 10% | 43% | 9% | 2.1 |
| 5 | 10% | 29% | 8% | 1.7 |
| 6 | 11% | 23% | 7% | 1.3 |
| 7 | 10% | 18% | 7% | 1.1 |
| 8 | 10% | 21% | 6% | 0.8 |
| 9 | 11% | 13% | 6% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 11%, melee 3%, aux 0% |
| 4 | 3.5 | rifle 91%, shotgun 9% | rifle 77%, shotgun 19%, melee 3%, aux 0% |
| 5 | 5.5 | rifle 87%, shotgun 13% | rifle 66%, shotgun 28%, melee 6%, aux 0% |
| 6 | 5.4 | rifle 86%, shotgun 14% | rifle 68%, shotgun 26%, melee 4%, aux 1% |
| 7 | 6.8 | rifle 85%, shotgun 15% | rifle 58%, shotgun 33%, melee 8%, aux 0% |
| 8 | 5.7 | rifle 86%, shotgun 14% | rifle 61%, shotgun 33%, melee 5% |
| 9 | 8.4 | rifle 65%, shotgun 35% | rifle 42%, shotgun 38%, melee 18%, aux 2% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 40%, ram 16%, brute 12%, skulker 9%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 23%, spitter 19%, scout 16%, skulker 16%, bulwark 9%, relay 8%, seeder 8% |
| 9 | mite 43%, skulker 18%, scout 11%, brute 9%, seeder 5%, relay 5%, bulwark 4%, spitter 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 446 | 103 | 19 |
| burstChamber | 432 | 117 | 18 |
| ablativePlates | 425 | 95 | 13 |
| nanosplice | 424 | 110 | 13 |
| reverbChamber | 423 | 120 | 16 |
| glassChamber | 415 | 107 | 13 |
| kitingProtocol | 412 | 108 | 10 |
| reservoirMesh | 406 | 109 | 12 |
| disruptor | 403 | 80 | 10 |
| shotgun | 169 | 0 | 0 |
