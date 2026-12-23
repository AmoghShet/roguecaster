# Measurement: boss/modules

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health 0, slope off. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.55 (standard error 0.10), median 6, middle half 5 to 7, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 87%, 5: 75%, 6: 53%, 7: 28%, 8: 14%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 168 s, middle half 114 to 215 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: brute 34%, scout 32%, skulker 10%, spitter 9%, bulwark 8%, pod:seeder 6%, relay 0%, ram 0%.
- Where the last blow came from: in view 55%, out of view, marked 38%, underfoot 6%, out of view, unmarked 0%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (87% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 16 | 8 | 3 | 0.0 | 24.7 | 100% | 100% (86% to 100%) | 2.4 / 7.0 | 0.0 |
| 3 | 281 | 20 | 10 | 4 | 0.0 | 29.5 | 100% | 100% (86% to 100%) | 2.7 / 7.6 | 0.0 |
| 4 | 261 | 36 | 11 | 5 | 0.0 | 41.3 | 100% | 100% (86% to 100%) | 8.4 / 15.8 | 0.0 |
| 5 | 225 | 65 | 12 | 6 | 1.0 | 45.5 | 100% | 100% (83% to 100%) | 9.7 / 15.4 | 0.0 |
| 6 | 160 | 75 | 14 | 6 | 1.0 | 42.9 | 100% | 95% (70% to 100%) | 7.4 / 15.5 | 0.0 |
| 7 | 85 | 43 | 15 | 6 | 2.0 | 50.9 | 100% | 100% (65% to 100%) | 7.2 / 16.8 | 0.0 |
| 8 | 42 | 29 | 16 | 6 | 2.0 | 58.3 | 100% | 93% (85% to 100%) | 10.5 / 13.9 | 0.0 |
| 9 | 13 | 13 | 28 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 16% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 58% / 27% | 16% / 57% / 27% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 730 | 23% / 50% / 27% | 16% / 58% / 26% | 22% / 57% / 22% | 13% / 55% / 32% | 4% | 3.2 |
| 4 | 730 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 58% / 18% | 17% / 55% / 28% | 6% | 3.2 |
| 5 | 893 | 18% / 47% / 35% | 26% / 58% / 16% | 34% / 54% / 13% | 19% / 58% / 23% | 4% | 3.0 |
| 6 | 948 | 17% / 45% / 38% | 28% / 56% / 16% | 34% / 54% / 12% | 21% / 52% / 27% | 3% | 3.2 |
| 7 | 1021 | 16% / 43% / 41% | 29% / 56% / 15% | 34% / 52% / 14% | 19% / 51% / 30% | 3% | 3.0 |
| 8 | 1153 | 15% / 43% / 42% | 23% / 56% / 21% | 27% / 56% / 17% | 15% / 50% / 35% | 2% | 3.4 |
| 9 | 1160 | 15% / 42% / 43% | 21% / 66% / 12% | 26% / 68% / 6% | 8% / 66% / 26% | 1% | 2.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 1% | 1% | 1% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 7 | 7% | 3% | 5% | 3% | Foundry 72%, Quench Hall 28% | Foundry 89%, Quench Hall 11% | Foundry 86%, Quench Hall 14% |
| 8 | 6% | 4% | 6% | 6% | Foundry 70%, Quench Hall 30% | Foundry 79%, Quench Hall 21% | Foundry 76%, Quench Hall 24% |
| 9 | 3% | 6% | 12% | 9% | Foundry 67%, Quench Hall 33% | Foundry 82%, Quench Hall 18% | Foundry 75%, Quench Hall 25% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 73% | 2% | brute 72%, scout 28% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 56%, scout 32%, spitter 12% | 71% | 5% | brute 61%, scout 33%, spitter 7% | 92% / 7% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 49%, scout 25%, skulker 16%, spitter 10% | 54% | 4% | brute 58%, scout 33%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 95%, shot 5% | brute 45%, scout 25%, skulker 14%, relay 10%, spitter 5% | 57% | 4% | brute 46%, scout 30%, relay 14%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 83 | strike 90%, shot 10% | brute 33%, bulwark 23%, scout 15%, skulker 15%, spitter 10% | 36% | 3% | brute 37%, bulwark 23%, scout 19%, relay 8% | 88% / 10% / 1% / 0% |
| 6 | 93 | strike 71%, shot 15%, floor 14% | brute 27%, skulker 17%, scout 16%, spitter 15%, pod:seeder 14% | 32% | 2% | brute 31%, scout 24%, skulker 18%, spitter 12% | 85% / 13% / 2% / 0% |
| 7 | 96 | strike 81%, floor 10%, shot 9% | scout 34%, skulker 16%, bulwark 12%, brute 12%, pod:seeder 10% | 40% | 2% | scout 43%, skulker 14%, bulwark 13%, brute 12% | 82% / 15% / 2% / 0% |
| 8 | 115 | strike 75%, shot 14%, floor 12% | brute 25%, skulker 25%, bulwark 16%, spitter 14%, pod:seeder 12% | 27% | 1% | skulker 36%, brute 27%, spitter 21%, scout 8% | 83% / 15% / 2% / 0% |
| 9 | 109 | strike 93%, shot 4%, floor 2% | skulker 49%, scout 18%, brute 16%, bulwark 7%, mite 4% | 42% | 0% | skulker 41%, scout 25%, brute 16%, bulwark 11% | 75% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 42% | 8% | 0.0 |
| 3 | 14% | 40% | 10% | 1.8 |
| 4 | 10% | 45% | 9% | 1.8 |
| 5 | 10% | 32% | 9% | 2.1 |
| 6 | 11% | 24% | 7% | 1.3 |
| 7 | 10% | 22% | 6% | 1.0 |
| 8 | 10% | 19% | 8% | 0.3 |
| 9 | 16% | 15% | 1% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 1% |
| 3 | 2.2 | rifle 94%, shotgun 6% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 3.7 | rifle 90%, shotgun 10% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 4.9 | rifle 89%, shotgun 11% | rifle 70%, shotgun 23%, melee 6%, aux 1% |
| 6 | 4.8 | rifle 90%, shotgun 10% | rifle 71%, shotgun 23%, melee 5%, aux 1% |
| 7 | 5.9 | rifle 88%, shotgun 12% | rifle 63%, shotgun 28%, melee 8%, aux 1% |
| 8 | 5.5 | rifle 88%, shotgun 12% | rifle 67%, shotgun 27%, melee 5%, aux 0% |
| 9 | 3.9 | rifle 76%, shotgun 24% | rifle 50%, shotgun 32%, melee 13%, aux 4% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 34%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 27%, spitter 14%, skulker 13%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 36%, ram 18%, brute 13%, spitter 10%, skulker 9%, bulwark 5%, relay 5%, seeder 3% |
| 8 | scout 20%, brute 19%, skulker 19%, spitter 17%, bulwark 10%, seeder 8%, relay 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 10%, spitter 8%, relay 5%, seeder 4%, bulwark 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 451 | 98 | 18 |
| kitingProtocol | 444 | 98 | 12 |
| glassChamber | 443 | 117 | 17 |
| reverbChamber | 442 | 126 | 11 |
| reservoirMesh | 440 | 122 | 15 |
| disruptor | 437 | 98 | 13 |
| slipstreamBaffles | 434 | 93 | 18 |
| burstChamber | 419 | 102 | 23 |
| nanosplice | 419 | 101 | 12 |
| shotgun | 163 | 0 | 0 |
