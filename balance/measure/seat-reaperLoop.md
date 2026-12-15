# Measurement: seat-reaperLoop

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reaperLoop. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.92 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 93%, 4: 82%, 5: 65%, 6: 38%, 7: 12%, 8: 3%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 145 s, middle half 93 to 181 s. Share of all play time spent in waves 1 and 2: 32%.
- What dealt the last blow: brute 47%, scout 26%, bulwark 10%, skulker 8%, pod:seeder 5%, spitter 5%, relay 0%.
- Where the last blow came from: in view 56%, out of view, marked 37%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 4 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (87% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 296 | 18 | 8 | 3 | 0.0 | 25.9 | 100% | 100% (80% to 100%) | 2.8 / 7.3 | 0.0 |
| 3 | 278 | 31 | 10 | 4 | 0.0 | 31.0 | 100% | 97% (72% to 100%) | 2.9 / 7.7 | 0.0 |
| 4 | 247 | 51 | 11 | 5 | 0.0 | 40.7 | 100% | 93% (75% to 100%) | 8.1 / 15.9 | 0.0 |
| 5 | 196 | 81 | 12 | 6 | 1.0 | 45.8 | 100% | 66% (46% to 87%) | 8.9 / 15.4 | 0.0 |
| 6 | 115 | 80 | 14 | 6 | 1.0 | 42.3 | 72% | 68% (52% to 85%) | 6.1 / 16.4 | 0.0 |
| 7 | 35 | 27 | 16 | 6 | 2.0 | 61.8 | 75% | 53% (36% to 71%) | 8.1 / 15.9 | 0.0 |
| 8 | 8 | 7 | 18 | 7 | 2.0 | 56.5 | 60% | 100% (100% to 100%) | 14.6 / 14.6 | 0.0 |
| 9 | 1 | 1 | 19 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 561 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 59% / 25% | 12% / 52% / 36% | 5% | 3.4 |
| 3 | 724 | 23% / 50% / 27% | 15% / 59% / 26% | 19% / 59% / 22% | 12% / 53% / 35% | 4% | 3.3 |
| 4 | 719 | 23% / 50% / 27% | 16% / 59% / 24% | 21% / 58% / 21% | 13% / 52% / 35% | 6% | 3.2 |
| 5 | 883 | 18% / 47% / 35% | 23% / 58% / 19% | 32% / 55% / 13% | 18% / 51% / 30% | 3% | 3.0 |
| 6 | 936 | 17% / 45% / 38% | 26% / 55% / 19% | 32% / 55% / 13% | 17% / 49% / 34% | 2% | 3.1 |
| 7 | 995 | 16% / 43% / 41% | 28% / 57% / 15% | 34% / 53% / 13% | 22% / 46% / 32% | 2% | 3.1 |
| 8 | 1114 | 16% / 43% / 41% | 20% / 55% / 25% | 30% / 44% / 26% | 19% / 47% / 35% | 2% | 2.7 |
| 9 | 1327 | 18% / 45% / 37% | 0% / 0% / 100% | 0% / 0% / 100% | 0% / 0% / 100% | 1% | 3.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 3% | 4% | 3% | Foundry 77%, Quench Hall 23% | Foundry 90%, Quench Hall 10% | Foundry 90%, Quench Hall 10% |
| 7 | 7% | 3% | 4% | 2% | Foundry 71%, Quench Hall 29% | Foundry 87%, Quench Hall 13% | Foundry 87%, Quench Hall 13% |
| 8 | 7% | 2% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 56%, Quench Hall 44% | Foundry 42%, Quench Hall 58% |
| 9 | 3% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 56%, scout 28%, spitter 15% | 60% | 4% | brute 59%, scout 35%, spitter 7% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 53%, scout 25%, skulker 13%, spitter 10% | 55% | 3% | brute 61%, scout 30%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 35 | strike 92%, shot 8% | brute 45%, scout 24%, skulker 13%, relay 11%, spitter 8% | 55% | 5% | brute 46%, scout 28%, relay 17%, spitter 5% | 91% / 9% / 1% / 0% |
| 5 | 81 | strike 89%, shot 11% | brute 27%, bulwark 24%, scout 17%, skulker 17%, spitter 11% | 38% | 2% | brute 25%, scout 25%, bulwark 21%, relay 12% | 88% / 11% / 1% / 0% |
| 6 | 81 | strike 72%, shot 15%, floor 13% | brute 31%, scout 18%, skulker 17%, spitter 15%, pod:seeder 13% | 29% | 2% | brute 38%, scout 23%, spitter 15%, skulker 14% | 85% / 13% / 2% / 0% |
| 7 | 101 | strike 85%, shot 11%, floor 4% | brute 27%, skulker 26%, scout 16%, bulwark 13%, spitter 11% | 28% | 0% | skulker 34%, brute 29%, scout 19%, bulwark 10% | 86% / 12% / 2% / 0% |
| 8 | 58 | strike 77%, shot 17%, floor 6% | brute 34%, skulker 24%, scout 18%, spitter 17%, pod:seeder 6% | 25% | 9% | scout 66%, skulker 34% | 75% / 19% / 6% / 0% |
| 9 | 94 | strike 100% | brute 64%, bulwark 36% | 36% | 0% | bulwark 100% | 66% / 13% / 21% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 39% | 13% | 1.2 |
| 3 | 14% | 37% | 16% | 3.1 |
| 4 | 11% | 42% | 21% | 5.6 |
| 5 | 10% | 30% | 18% | 4.7 |
| 6 | 12% | 22% | 17% | 4.0 |
| 7 | 11% | 18% | 16% | 3.4 |
| 8 | 14% | 12% | 9% | 2.1 |
| 9 | 29% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 3 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 4 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 7 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 24%, spitter 19%, skulker 12%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 26%, scout 22%, spitter 17%, skulker 16%, relay 8%, bulwark 7%, seeder 3% |
| 8 | brute 29%, scout 20%, skulker 14%, spitter 14%, seeder 9%, relay 7%, bulwark 6% |
| 9 | scout 32%, spitter 16%, skulker 16%, seeder 11%, bulwark 11%, brute 11%, relay 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 383 | 0 | 0 |
| ablativePlates | 376 | 0 | 0 |
| disruptor | 372 | 0 | 0 |
| burstChamber | 371 | 0 | 0 |
| kitingProtocol | 370 | 0 | 0 |
| slipstreamBaffles | 366 | 0 | 0 |
| nanosplice | 363 | 0 | 0 |
| glassChamber | 362 | 0 | 0 |
| reservoirMesh | 343 | 0 | 0 |
| shotgun | 222 | 0 | 0 |
