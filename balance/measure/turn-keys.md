# Measurement: turn-keys

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 2.4, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 3.71 (standard error 0.09), median 4, middle half 3 to 5, range 1 to 8.
- Share of runs entering wave: 2: 90%, 3: 78%, 4: 51%, 5: 34%, 6: 14%, 7: 3%, 8: 1%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 89 s, middle half 58 to 153 s. Share of all play time spent in waves 1 and 2: 45%.
- What dealt the last blow: brute 45%, scout 37%, skulker 9%, spitter 5%, bulwark 2%, pod:seeder 1%, relay 0%.
- Where the last blow came from: out of view, marked 58%, in view 40%, underfoot 1%, out of view, unmarked 1%.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 45%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 29 | 7 | 2 | 0.0 | 23.5 | 100% | 100% (79% to 100%) | 2.9 / 8.3 | 0.0 |
| 2 | 271 | 36 | 8 | 3 | 0.0 | 27.2 | 100% | 100% (84% to 100%) | 2.4 / 7.8 | 0.0 |
| 3 | 235 | 83 | 9 | 4 | 0.0 | 32.5 | 100% | 100% (81% to 100%) | 2.8 / 8.5 | 0.0 |
| 4 | 152 | 49 | 11 | 5 | 0.0 | 46.1 | 100% | 100% (85% to 100%) | 11.5 / 20.7 | 0.0 |
| 5 | 103 | 61 | 12 | 6 | 1.0 | 49.2 | 100% | 99% (72% to 100%) | 9.4 / 16.6 | 0.0 |
| 6 | 42 | 34 | 13 | 6 | 1.0 | 52.0 | 96% | 84% (71% to 100%) | 12.0 / 18.7 | 0.0 |
| 7 | 8 | 6 | 16 | 6 | 2.0 | 59.7 | 86% | 68% (52% to 84%) | 11.0 / 12.0 | 0.0 |
| 8 | 2 | 2 | 17 | 7 | 2.0 | - | 78% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 57% / 27% | 20% / 59% / 21% | 11% / 52% / 37% | 5% | 3.0 |
| 2 | 558 | 18% / 49% / 33% | 16% / 58% / 26% | 21% / 59% / 20% | 11% / 52% / 37% | 5% | 3.3 |
| 3 | 710 | 23% / 50% / 27% | 17% / 57% / 26% | 22% / 60% / 18% | 14% / 50% / 36% | 4% | 3.1 |
| 4 | 712 | 23% / 50% / 27% | 19% / 56% / 24% | 26% / 56% / 18% | 14% / 50% / 36% | 6% | 3.2 |
| 5 | 909 | 18% / 47% / 35% | 30% / 56% / 14% | 40% / 50% / 10% | 22% / 56% / 22% | 3% | 2.7 |
| 6 | 921 | 17% / 45% / 38% | 30% / 56% / 14% | 42% / 50% / 8% | 23% / 51% / 26% | 2% | 2.8 |
| 7 | 984 | 15% / 43% / 42% | 37% / 53% / 10% | 47% / 45% / 8% | 19% / 58% / 23% | 2% | 3.5 |
| 8 | 1098 | 15% / 43% / 42% | 27% / 63% / 10% | 25% / 63% / 13% | 0% / 50% / 50% | 2% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 6% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 6% | 9% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 2% | 2% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 6 | 6% | 0% | 0% | 0% | Foundry 77%, Quench Hall 23% | Foundry 100% | Foundry 100% |
| 7 | 7% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 100% | Foundry 100% |
| 8 | 9% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 16 | strike 100% | brute 58%, scout 42% | 79% | 2% | brute 57%, scout 43% | 86% / 12% / 2% / 0% |
| 2 | 19 | strike 92%, shot 8% | brute 61%, scout 31%, spitter 8% | 74% | 2% | brute 66%, scout 33%, spitter 2% | 85% / 13% / 2% / 0% |
| 3 | 63 | strike 95%, shot 5% | brute 46%, scout 37%, skulker 12%, spitter 5% | 68% | 2% | brute 47%, scout 43%, skulker 8%, spitter 2% | 83% / 14% / 3% / 0% |
| 4 | 71 | strike 94%, shot 6% | brute 51%, scout 28%, skulker 10%, spitter 6%, relay 5% | 59% | 2% | brute 52%, scout 34%, relay 7%, skulker 6% | 86% / 12% / 2% / 0% |
| 5 | 91 | strike 88%, shot 12% | brute 28%, scout 26%, bulwark 17%, skulker 15%, spitter 12% | 45% | 2% | scout 36%, brute 25%, bulwark 15%, skulker 11% | 82% / 15% / 3% / 0% |
| 6 | 109 | strike 81%, shot 11%, floor 9% | brute 33%, skulker 22%, scout 19%, spitter 11%, pod:seeder 9% | 42% | 2% | brute 37%, skulker 29%, scout 23%, spitter 5% | 80% / 16% / 4% / 0% |
| 7 | 103 | strike 79%, shot 21% | brute 28%, spitter 21%, scout 19%, skulker 18%, bulwark 14% | 33% | 3% | skulker 38%, brute 38%, scout 24% | 87% / 10% / 3% / 0% |
| 8 | 104 | strike 74%, shot 19%, floor 8% | brute 41%, skulker 33%, spitter 19%, pod:seeder 8% | 12% | 0% | skulker 100% | 81% / 15% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 37% | 7% | 0.0 |
| 2 | 15% | 35% | 9% | 0.9 |
| 3 | 13% | 35% | 10% | 1.7 |
| 4 | 10% | 41% | 11% | 2.1 |
| 5 | 11% | 29% | 9% | 0.9 |
| 6 | 12% | 27% | 8% | 0.6 |
| 7 | 11% | 20% | 7% | 1.0 |
| 8 | 13% | 22% | 3% | 0.6 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 92%, shotgun 5%, melee 3%, aux 0% |
| 3 | 1.5 | rifle 95%, shotgun 5% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 2.6 | rifle 92%, shotgun 8% | rifle 79%, shotgun 17%, melee 3%, aux 0% |
| 5 | 3.7 | rifle 87%, shotgun 13% | rifle 65%, shotgun 27%, melee 7%, aux 1% |
| 6 | 4.2 | rifle 78%, shotgun 22% | rifle 55%, shotgun 34%, melee 10%, aux 1% |
| 7 | 4.1 | rifle 85%, shotgun 15% | rifle 66%, shotgun 27%, melee 7% |
| 8 | 2.0 | rifle 88%, shotgun 12% | rifle 75%, shotgun 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 32%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 25%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, spitter 22%, scout 21%, skulker 13%, seeder 7%, bulwark 4%, relay 4% |
| 7 | brute 27%, scout 21%, spitter 18%, skulker 15%, bulwark 9%, relay 7%, seeder 3% |
| 8 | brute 36%, spitter 21%, relay 12%, seeder 9%, skulker 9%, bulwark 9%, scout 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 292 | 51 | 2 |
| reservoirMesh | 268 | 78 | 8 |
| burstChamber | 260 | 83 | 8 |
| glassChamber | 259 | 120 | 8 |
| reverbChamber | 256 | 78 | 3 |
| ablativePlates | 254 | 70 | 8 |
| nanosplice | 253 | 81 | 3 |
| disruptor | 252 | 55 | 5 |
| kitingProtocol | 233 | 41 | 6 |
| shotgun | 112 | 0 | 0 |
