# Measurement: seat-nanosplice

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat nanosplice. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.00 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 8.
- Share of runs entering wave: 2: 98%, 3: 92%, 4: 82%, 5: 67%, 6: 42%, 7: 15%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 151 s, middle half 93 to 187 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 46%, scout 22%, skulker 9%, bulwark 8%, spitter 8%, pod:seeder 6%, relay 1%.
- Where the last blow came from: in view 53%, out of view, marked 39%, underfoot 6%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 7 | 7 | 2 | 0.0 | 20.5 | 100% | 86% (68% to 86%) | 2.8 / 7.4 | 0.0 |
| 2 | 293 | 18 | 8 | 3 | 0.0 | 25.9 | 100% | 100% (84% to 100%) | 2.8 / 7.3 | 0.0 |
| 3 | 275 | 30 | 10 | 4 | 0.0 | 30.9 | 100% | 100% (83% to 100%) | 2.9 / 7.7 | 0.0 |
| 4 | 245 | 45 | 11 | 5 | 0.0 | 41.0 | 100% | 100% (81% to 100%) | 7.8 / 15.9 | 0.0 |
| 5 | 200 | 75 | 12 | 6 | 1.0 | 46.9 | 100% | 87% (66% to 100%) | 8.9 / 15.4 | 0.0 |
| 6 | 125 | 79 | 14 | 6 | 1.0 | 46.0 | 95% | 88% (64% to 100%) | 7.8 / 17.7 | 0.0 |
| 7 | 46 | 31 | 16 | 6 | 2.0 | 63.1 | 100% | 100% (66% to 100%) | 11.3 / 16.2 | 0.0 |
| 8 | 15 | 15 | 18 | 7 | 2.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 59% / 25% | 12% / 52% / 36% | 5% | 3.4 |
| 3 | 724 | 23% / 50% / 27% | 15% / 59% / 26% | 20% / 59% / 21% | 12% / 53% / 35% | 4% | 3.3 |
| 4 | 719 | 23% / 50% / 27% | 16% / 60% / 24% | 20% / 59% / 21% | 13% / 52% / 35% | 6% | 3.2 |
| 5 | 882 | 18% / 47% / 35% | 23% / 58% / 19% | 33% / 55% / 13% | 18% / 53% / 29% | 4% | 3.0 |
| 6 | 936 | 17% / 45% / 38% | 26% / 56% / 18% | 32% / 55% / 13% | 18% / 49% / 33% | 2% | 3.0 |
| 7 | 996 | 16% / 43% / 41% | 26% / 55% / 19% | 31% / 52% / 16% | 19% / 48% / 33% | 2% | 3.0 |
| 8 | 1122 | 16% / 43% / 41% | 31% / 55% / 14% | 38% / 51% / 10% | 28% / 44% / 28% | 2% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 8% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 3% | 5% | 3% | Foundry 77%, Quench Hall 23% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 7 | 7% | 5% | 7% | 5% | Foundry 71%, Quench Hall 29% | Foundry 84%, Quench Hall 16% | Foundry 82%, Quench Hall 18% |
| 8 | 7% | 2% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 81%, Quench Hall 19% | Foundry 72%, Quench Hall 28% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 72%, scout 28% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 84%, shot 16% | brute 58%, scout 27%, spitter 16% | 60% | 4% | brute 60%, scout 33%, spitter 7% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 53%, scout 24%, skulker 13%, spitter 10% | 54% | 3% | brute 61%, scout 29%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 35 | strike 92%, shot 8% | brute 45%, scout 23%, skulker 13%, relay 11%, spitter 8% | 54% | 5% | brute 46%, scout 28%, relay 17%, spitter 5% | 90% / 9% / 1% / 0% |
| 5 | 83 | strike 88%, shot 12% | brute 27%, bulwark 23%, skulker 16%, scout 16%, spitter 12% | 38% | 3% | brute 25%, scout 23%, bulwark 21%, relay 13% | 88% / 11% / 1% / 0% |
| 6 | 88 | strike 71%, shot 15%, floor 13% | brute 32%, skulker 17%, scout 16%, spitter 15%, pod:seeder 13% | 27% | 2% | brute 39%, scout 22%, spitter 17%, skulker 15% | 85% / 13% / 2% / 0% |
| 7 | 99 | strike 85%, shot 11%, floor 4% | skulker 28%, brute 27%, bulwark 15%, scout 12%, spitter 11% | 28% | 0% | skulker 38%, brute 32%, scout 12%, relay 8% | 85% / 13% / 2% / 0% |
| 8 | 92 | strike 86%, shot 11%, floor 3% | brute 30%, skulker 29%, scout 21%, spitter 11%, bulwark 5% | 27% | 5% | scout 38%, skulker 31%, brute 23%, bulwark 9% | 78% / 17% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 39% | 5% | 0.0 |
| 3 | 14% | 37% | 7% | 0.8 |
| 4 | 11% | 42% | 8% | 2.1 |
| 5 | 10% | 30% | 8% | 2.0 |
| 6 | 11% | 23% | 8% | 1.2 |
| 7 | 10% | 19% | 6% | 0.6 |
| 8 | 16% | 15% | 3% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 7 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 8 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 12%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 25%, scout 22%, spitter 18%, skulker 16%, relay 8%, bulwark 7%, seeder 4% |
| 8 | brute 28%, scout 22%, spitter 14%, skulker 13%, relay 9%, seeder 8%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 390 | 0 | 0 |
| reverbChamber | 384 | 0 | 0 |
| burstChamber | 383 | 0 | 0 |
| disruptor | 382 | 0 | 0 |
| kitingProtocol | 376 | 0 | 0 |
| glassChamber | 373 | 0 | 0 |
| slipstreamBaffles | 369 | 0 | 0 |
| nanosplice | 366 | 0 | 0 |
| reservoirMesh | 348 | 0 | 0 |
| shotgun | 226 | 0 | 0 |
