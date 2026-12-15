# Measurement: seat-ablativePlates

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat ablativePlates. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.38 (standard error 0.08), median 6, middle half 5 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 96%, 4: 88%, 5: 76%, 6: 53%, 7: 22%, 8: 3%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 175 s, middle half 125 to 211 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 40%, scout 27%, spitter 12%, bulwark 9%, skulker 7%, pod:seeder 5%.
- Where the last blow came from: in view 63%, out of view, marked 32%, underfoot 5%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 21.0 | 100% | 124% (107% to 124%) | 2.7 / 6.9 | 0.0 |
| 2 | 297 | 9 | 8 | 3 | 0.0 | 25.4 | 100% | 100% (88% to 100%) | 2.5 / 7.1 | 0.0 |
| 3 | 288 | 25 | 10 | 4 | 0.0 | 31.3 | 100% | 100% (83% to 100%) | 2.6 / 7.7 | 0.0 |
| 4 | 263 | 34 | 11 | 5 | 0.0 | 43.0 | 100% | 95% (86% to 100%) | 11.2 / 19.1 | 0.0 |
| 5 | 229 | 70 | 12 | 6 | 1.0 | 47.3 | 100% | 86% (73% to 100%) | 10.8 / 16.8 | 0.0 |
| 6 | 159 | 92 | 14 | 6 | 1.0 | 45.0 | 93% | 81% (67% to 100%) | 7.7 / 15.3 | 0.0 |
| 7 | 67 | 57 | 16 | 6 | 2.0 | 67.8 | 86% | 84% (71% to 100%) | 11.5 / 24.1 | 0.0 |
| 8 | 10 | 9 | 18 | 7 | 2.0 | 65.5 | 90% | 100% (100% to 100%) | 8.1 / 8.1 | 0.0 |
| 9 | 1 | 1 | 21 | 6 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 27% | 15% / 60% / 25% | 13% / 55% / 32% | 5% | 3.2 |
| 2 | 562 | 18% / 49% / 33% | 13% / 58% / 29% | 16% / 57% / 27% | 12% / 50% / 37% | 4% | 3.4 |
| 3 | 736 | 23% / 50% / 27% | 16% / 58% / 26% | 22% / 58% / 20% | 13% / 52% / 36% | 4% | 3.0 |
| 4 | 744 | 23% / 50% / 27% | 17% / 59% / 24% | 21% / 59% / 20% | 15% / 51% / 34% | 7% | 3.1 |
| 5 | 914 | 18% / 47% / 35% | 25% / 58% / 17% | 32% / 56% / 13% | 18% / 55% / 27% | 4% | 2.8 |
| 6 | 948 | 17% / 45% / 38% | 26% / 57% / 17% | 31% / 56% / 12% | 19% / 53% / 28% | 2% | 3.0 |
| 7 | 1039 | 16% / 43% / 41% | 26% / 58% / 16% | 29% / 60% / 11% | 19% / 49% / 32% | 2% | 2.6 |
| 8 | 1202 | 16% / 42% / 42% | 23% / 56% / 20% | 23% / 63% / 14% | 22% / 40% / 39% | 1% | 2.9 |
| 9 | 1182 | 14% / 43% / 43% | 0% / 64% / 36% | 0% / 67% / 33% | 0% / 67% / 33% | 2% | 1.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 6% | 8% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 5% | 7% | 7% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 93%, Quench Hall 7% |
| 6 | 5% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 4% | 6% | 5% | Foundry 72%, Quench Hall 28% | Foundry 85%, Quench Hall 15% | Foundry 83%, Quench Hall 17% |
| 8 | 7% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 66%, scout 34% | 72% | 3% | brute 67%, scout 33% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 90%, shot 10% | brute 57%, scout 32%, spitter 10% | 62% | 3% | brute 60%, scout 35%, spitter 5% | 92% / 8% / 1% / 0% |
| 3 | 29 | strike 90%, shot 10% | brute 53%, scout 25%, skulker 13%, spitter 10% | 51% | 5% | brute 60%, scout 30%, spitter 6%, skulker 4% | 90% / 9% / 1% / 0% |
| 4 | 33 | strike 95%, shot 5% | brute 41%, scout 30%, skulker 13%, relay 10%, spitter 5% | 51% | 3% | brute 45%, scout 34%, relay 14%, skulker 4% | 91% / 8% / 1% / 0% |
| 5 | 105 | strike 89%, shot 11% | brute 27%, bulwark 24%, scout 19%, skulker 15%, spitter 11% | 35% | 3% | scout 26%, brute 25%, bulwark 20%, skulker 12% | 87% / 12% / 2% / 0% |
| 6 | 119 | strike 72%, shot 17%, floor 12% | brute 29%, scout 17%, spitter 17%, skulker 17%, pod:seeder 12% | 32% | 2% | brute 34%, spitter 21%, scout 21%, skulker 12% | 84% / 14% / 2% / 0% |
| 7 | 129 | strike 83%, shot 15%, floor 2% | brute 26%, scout 20%, skulker 19%, bulwark 16%, spitter 15% | 30% | 1% | brute 25%, scout 21%, skulker 19%, spitter 19% | 81% / 16% / 3% / 0% |
| 8 | 130 | strike 78%, shot 17%, floor 5% | brute 30%, scout 18%, spitter 17%, skulker 15%, bulwark 14% | 30% | 4% | scout 37%, brute 30%, skulker 18%, spitter 15% | 81% / 16% / 3% / 0% |
| 9 | 117 | strike 100% | skulker 42%, scout 32%, brute 26% | 26% | 0% | brute 100% | 76% / 18% / 5% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 43% | 6% | 0.0 |
| 2 | 16% | 39% | 9% | 0.2 |
| 3 | 13% | 36% | 11% | 2.3 |
| 4 | 10% | 45% | 12% | 3.6 |
| 5 | 9% | 31% | 14% | 3.8 |
| 6 | 10% | 23% | 10% | 2.4 |
| 7 | 11% | 21% | 11% | 1.6 |
| 8 | 10% | 15% | 6% | 2.2 |
| 9 | 17% | 36% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 9 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 27%, spitter 14%, skulker 13%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 24%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 25%, scout 23%, spitter 18%, skulker 16%, relay 8%, bulwark 7%, seeder 3% |
| 8 | scout 22%, brute 21%, spitter 15%, skulker 13%, relay 10%, bulwark 10%, seeder 9% |
| 9 | scout 29%, brute 29%, spitter 14%, bulwark 10%, skulker 10%, relay 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 434 | 0 | 0 |
| burstChamber | 425 | 0 | 0 |
| slipstreamBaffles | 425 | 0 | 0 |
| glassChamber | 422 | 0 | 0 |
| kitingProtocol | 419 | 0 | 0 |
| nanosplice | 405 | 0 | 0 |
| reservoirMesh | 397 | 0 | 0 |
| disruptor | 388 | 0 | 0 |
| reverbChamber | 386 | 0 | 0 |
| shotgun | 241 | 0 | 0 |
