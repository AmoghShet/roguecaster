# Measurement: m-gunline-glassChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 237 s, middle half 225 to 265 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 50.9 | 100% | 100% (100% to 100%) | 7.4 / 15.0 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 58.1 | 100% | 100% (100% to 100%) | 11.8 / 19.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 60.7 | 100% | 100% (100% to 100%) | 7.9 / 16.6 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 68.1 | 100% | 100% (100% to 100%) | 9.0 / 16.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 24% / 59% / 17% | 32% / 55% / 13% | 18% / 54% / 28% | 4% | 3.1 |
| 8 | 1175 | 16% / 43% / 41% | 26% / 53% / 20% | 33% / 50% / 17% | 13% / 51% / 35% | 5% | 3.5 |
| 9 | 1213 | 15% / 42% / 42% | 36% / 51% / 14% | 43% / 46% / 11% | 17% / 59% / 24% | 4% | 2.8 |
| 10 | 1393 | 13% / 41% / 46% | 28% / 58% / 14% | 32% / 56% / 12% | 18% / 56% / 26% | 4% | 3.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 3% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 86%, Quench Hall 14% | Foundry 84%, Quench Hall 16% |
| 9 | 3% | 1% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 10 | 13% | 5% | 6% | 6% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 86%, Quench Hall 8%, Slag Deep 6% | Foundry 85%, Quench Hall 9%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 138 | strike 60%, shot 22%, floor 18% | spitter 22%, pod:seeder 18%, brute 17%, scout 15%, bulwark 13% | 38% | 3% | scout 26%, brute 22%, spitter 21%, relay 13% | 82% / 15% / 2% / 0% |
| 8 | 205 | strike 53%, shot 30%, floor 17% | spitter 30%, pod:seeder 17%, bulwark 15%, brute 15%, scout 11% | 32% | 4% | spitter 25%, scout 21%, bulwark 19%, brute 16% | 85% / 13% / 2% / 0% |
| 9 | 515 | shot 44%, strike 43%, floor 14% | spitter 44%, brute 15%, pod:seeder 14%, bulwark 11%, scout 8% | 22% | 1% | spitter 37%, brute 17%, scout 16%, skulker 13% | 77% / 18% / 5% / 1% |
| 10 | 484 | strike 51%, shot 33%, floor 16% | spitter 33%, brute 23%, pod:seeder 14%, bulwark 12%, skulker 7% | 27% | 2% | brute 37%, spitter 28%, skulker 11%, scout 10% | 78% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 30% | 0% | 0.0 |
| 8 | 7% | 29% | 0% | 0.0 |
| 9 | 7% | 20% | 0% | 0.0 |
| 10 | 6% | 24% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 8 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 9 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 10 | 0.0 | rifle 100% | rifle 91%, melee 9% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 19%, scout 15%, skulker 13%, seeder 9%, relay 8%, bulwark 7% |
| 9 | spitter 29%, brute 17%, scout 17%, skulker 13%, seeder 10%, bulwark 7%, relay 7% |
| 10 | spitter 28%, brute 20%, scout 15%, skulker 11%, seeder 10%, relay 8%, bulwark 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 48 | 0 | 0 |
| reverbChamber | 43 | 0 | 0 |
| ablativePlates | 40 | 0 | 0 |
| nanosplice | 40 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| reservoirMesh | 29 | 0 | 0 |
| slipstreamBaffles | 27 | 0 | 0 |
| shotgun | 26 | 0 | 0 |
