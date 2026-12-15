# Measurement: m-gunline-kitingProtocol

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 284 s, middle half 271 to 305 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 57.8 | 100% | 100% (100% to 100%) | 6.4 / 13.6 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 65.1 | 100% | 100% (100% to 100%) | 9.3 / 16.2 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 75.0 | 100% | 100% (100% to 100%) | 8.8 / 15.1 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 85.7 | 100% | 100% (100% to 100%) | 8.8 / 16.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 59% / 14% | 35% / 56% / 9% | 18% / 58% / 24% | 5% | 2.8 |
| 8 | 1175 | 16% / 43% / 41% | 34% / 54% / 12% | 42% / 50% / 8% | 23% / 56% / 21% | 5% | 2.9 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 51% / 10% | 49% / 45% / 6% | 21% / 62% / 17% | 4% | 2.8 |
| 10 | 1393 | 13% / 41% / 46% | 39% / 51% / 10% | 49% / 46% / 6% | 24% / 60% / 16% | 5% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 4% | 5% | 3% | Foundry 68%, Quench Hall 32% | Foundry 86%, Quench Hall 14% | Foundry 86%, Quench Hall 14% |
| 10 | 13% | 3% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 9%, Slag Deep 3% | Foundry 90%, Quench Hall 8%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 330 | strike 55%, shot 32%, floor 14% | spitter 32%, brute 22%, pod:seeder 14%, bulwark 14%, skulker 9% | 26% | 2% | brute 33%, spitter 30%, skulker 12%, scout 11% | 80% / 16% / 3% / 0% |
| 8 | 392 | strike 47%, shot 36%, floor 16% | spitter 36%, bulwark 19%, pod:seeder 16%, brute 14%, skulker 9% | 20% | 2% | spitter 38%, skulker 19%, bulwark 15%, brute 11% | 83% / 14% / 3% / 0% |
| 9 | 958 | shot 43%, strike 41%, floor 16% | spitter 43%, brute 16%, pod:seeder 16%, bulwark 11%, scout 8% | 18% | 1% | spitter 37%, scout 19%, brute 19%, skulker 10% | 80% / 16% / 4% / 0% |
| 10 | 1269 | strike 43%, shot 39%, floor 18% | spitter 39%, brute 22%, pod:seeder 18%, bulwark 9%, scout 7% | 22% | 1% | spitter 33%, brute 32%, scout 16%, bulwark 8% | 77% / 18% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 22% | 0% | 0.0 |
| 8 | 6% | 20% | 0% | 0.0 |
| 9 | 5% | 16% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 10 | 0.0 | rifle 100% | rifle 82%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 18%, scout 15%, skulker 12%, bulwark 9%, seeder 9%, relay 8% |
| 9 | spitter 29%, scout 18%, brute 16%, skulker 12%, seeder 10%, relay 8%, bulwark 7% |
| 10 | spitter 28%, brute 21%, scout 16%, skulker 11%, seeder 10%, relay 8%, bulwark 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 51 | 0 | 0 |
| reservoirMesh | 43 | 0 | 0 |
| glassChamber | 42 | 0 | 0 |
| reverbChamber | 38 | 0 | 0 |
| burstChamber | 35 | 0 | 0 |
| kitingProtocol | 35 | 0 | 0 |
| nanosplice | 33 | 0 | 0 |
| ablativePlates | 31 | 0 | 0 |
| slipstreamBaffles | 30 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
