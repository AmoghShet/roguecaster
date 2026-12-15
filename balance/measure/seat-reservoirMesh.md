# Measurement: seat-reservoirMesh

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reservoirMesh. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.93 (standard error 0.08), median 5, middle half 4 to 6, range 1 to 8.
- Share of runs entering wave: 2: 98%, 3: 94%, 4: 85%, 5: 70%, 6: 35%, 7: 10%, 8: 0%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 147 s, middle half 105 to 191 s. Share of all play time spent in waves 1 and 2: 32%.
- What dealt the last blow: brute 46%, scout 24%, spitter 9%, bulwark 9%, skulker 8%, pod:seeder 4%, relay 0%.
- Where the last blow came from: in view 60%, out of view, marked 36%, underfoot 4%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 6 | 7 | 2 | 0.0 | 21.1 | 100% | 100% (100% to 100%) | 2.9 / 5.0 | 0.0 |
| 2 | 294 | 11 | 8 | 3 | 0.0 | 26.3 | 100% | 100% (88% to 100%) | 2.6 / 6.7 | 0.0 |
| 3 | 283 | 27 | 10 | 4 | 0.0 | 31.5 | 100% | 100% (78% to 100%) | 3.0 / 7.8 | 0.0 |
| 4 | 256 | 47 | 11 | 5 | 0.0 | 43.5 | 100% | 94% (83% to 100%) | 8.5 / 18.7 | 0.0 |
| 5 | 209 | 104 | 12 | 6 | 1.0 | 49.5 | 100% | 88% (71% to 100%) | 11.1 / 15.5 | 0.0 |
| 6 | 105 | 74 | 14 | 6 | 1.0 | 50.6 | 95% | 88% (69% to 100%) | 8.7 / 16.4 | 0.0 |
| 7 | 31 | 30 | 16 | 6 | 2.0 | 63.7 | 99% | 82% (82% to 82%) | 1.7 / 1.7 | 0.0 |
| 8 | 1 | 1 | 17 | 7 | 2.0 | - | 76% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 16% / 59% / 24% | 12% / 54% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 60% / 25% | 19% / 58% / 22% | 12% / 54% / 34% | 5% | 3.3 |
| 3 | 735 | 23% / 50% / 27% | 16% / 60% / 24% | 22% / 60% / 17% | 14% / 51% / 35% | 4% | 3.1 |
| 4 | 727 | 23% / 50% / 27% | 20% / 59% / 21% | 27% / 58% / 15% | 17% / 53% / 30% | 6% | 3.0 |
| 5 | 894 | 18% / 47% / 35% | 27% / 58% / 15% | 35% / 55% / 10% | 21% / 55% / 25% | 3% | 2.8 |
| 6 | 952 | 17% / 45% / 38% | 24% / 57% / 19% | 31% / 55% / 14% | 17% / 53% / 30% | 2% | 3.0 |
| 7 | 1014 | 16% / 43% / 41% | 25% / 61% / 14% | 34% / 57% / 9% | 14% / 60% / 26% | 2% | 2.4 |
| 8 | 1137 | 14% / 42% / 43% | 0% / 37% / 63% | 0% / 67% / 33% | 0% / 50% / 50% | 2% | 3.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 7% | 10% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 6% | 7% | 7% | Foundry 81%, Quench Hall 19% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 6 | 5% | 4% | 6% | 5% | Foundry 77%, Quench Hall 23% | Foundry 89%, Quench Hall 11% | Foundry 88%, Quench Hall 12% |
| 7 | 7% | 5% | 9% | 7% | Foundry 72%, Quench Hall 28% | Foundry 79%, Quench Hall 21% | Foundry 79%, Quench Hall 21% |
| 8 | 7% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 69%, scout 31% | 70% | 3% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 63%, scout 26%, spitter 12% | 59% | 3% | brute 63%, scout 31%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 32 | strike 91%, shot 9% | brute 54%, scout 24%, skulker 13%, spitter 9% | 53% | 3% | brute 61%, scout 29%, spitter 5%, skulker 5% | 90% / 9% / 1% / 0% |
| 4 | 52 | strike 95%, shot 5% | brute 48%, scout 20%, skulker 17%, relay 10%, spitter 5% | 48% | 3% | brute 52%, scout 20%, relay 17%, skulker 7% | 90% / 9% / 1% / 0% |
| 5 | 101 | strike 91%, shot 9% | brute 34%, bulwark 20%, skulker 17%, scout 17%, spitter 9% | 35% | 2% | brute 31%, scout 26%, bulwark 14%, skulker 13% | 86% / 12% / 2% / 0% |
| 6 | 102 | strike 76%, shot 12%, floor 12% | brute 34%, skulker 18%, scout 17%, spitter 12%, pod:seeder 12% | 32% | 2% | brute 34%, scout 23%, skulker 19%, spitter 14% | 84% / 14% / 2% / 0% |
| 7 | 105 | strike 91%, shot 6%, floor 3% | brute 33%, scout 31%, skulker 25%, spitter 6%, pod:seeder 3% | 30% | 1% | scout 43%, brute 29%, skulker 24%, spitter 4% | 72% / 23% / 5% / 1% |
| 8 | 108 | strike 100% | brute 79%, skulker 21% | 0% | 0% | - | 83% / 13% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 40% | 3% | 0.0 |
| 2 | 16% | 36% | 7% | 0.0 |
| 3 | 13% | 33% | 8% | 1.6 |
| 4 | 10% | 40% | 10% | 3.1 |
| 5 | 10% | 27% | 9% | 1.8 |
| 6 | 11% | 21% | 8% | 1.6 |
| 7 | 15% | 16% | 5% | 0.0 |
| 8 | 15% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 5 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 6 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 7 | 0.0 | rifle 100% | rifle 79%, melee 21% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 25%, spitter 15%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 24%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 4% |
| 7 | brute 25%, scout 22%, spitter 18%, skulker 15%, bulwark 10%, relay 5%, seeder 4% |
| 8 | brute 24%, spitter 18%, skulker 18%, bulwark 12%, relay 12%, scout 12%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 391 | 0 | 0 |
| burstChamber | 383 | 0 | 0 |
| glassChamber | 377 | 0 | 0 |
| reservoirMesh | 370 | 0 | 0 |
| nanosplice | 367 | 0 | 0 |
| reverbChamber | 366 | 0 | 0 |
| slipstreamBaffles | 366 | 0 | 0 |
| ablativePlates | 362 | 0 | 0 |
| disruptor | 355 | 0 | 0 |
| shotgun | 200 | 0 | 0 |
