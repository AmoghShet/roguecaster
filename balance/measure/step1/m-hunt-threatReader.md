# Measurement: m-hunt-threatReader

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat threatReader, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 251 s, middle half 238 to 275 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 51.1 | 100% | 100% (100% to 100%) | 8.2 / 20.0 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 59.3 | 100% | 100% (100% to 100%) | 10.4 / 17.5 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 65.0 | 100% | 100% (100% to 100%) | 10.4 / 17.0 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 72.7 | 100% | 100% (100% to 100%) | 11.6 / 19.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 27% / 56% / 16% | 38% / 54% / 8% | 17% / 62% / 21% | 5% | 2.2 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 52% / 11% | 50% / 45% / 5% | 26% / 58% / 16% | 4% | 2.1 |
| 9 | 1213 | 15% / 42% / 42% | 44% / 48% / 8% | 58% / 38% / 4% | 27% / 61% / 11% | 4% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 45% / 47% / 8% | 58% / 36% / 5% | 24% / 64% / 13% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 9 | 3% | 2% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 95%, Quench Hall 5% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 96%, Quench Hall 4%, Slag Deep 0% | Foundry 96%, Quench Hall 4% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 285 | strike 80%, shot 12%, floor 8% | skulker 37%, brute 18%, bulwark 14%, spitter 12%, scout 8% | 30% | 3% | skulker 40%, brute 20%, bulwark 16%, spitter 10% | 82% / 15% / 3% / 0% |
| 8 | 439 | strike 80%, shot 12%, floor 8% | skulker 29%, brute 25%, scout 13%, spitter 12%, bulwark 12% | 37% | 3% | skulker 31%, brute 28%, scout 18%, spitter 13% | 79% / 17% / 4% / 1% |
| 9 | 875 | strike 75%, shot 13%, floor 12% | brute 27%, skulker 25%, spitter 13%, pod:seeder 12%, scout 12% | 34% | 2% | skulker 31%, brute 31%, scout 18%, spitter 10% | 72% / 20% / 6% / 1% |
| 10 | 1221 | strike 68%, shot 18%, floor 14% | brute 24%, skulker 21%, spitter 18%, pod:seeder 14%, scout 11% | 33% | 1% | brute 33%, skulker 29%, spitter 17%, scout 14% | 75% / 18% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 29% | 0% | 0.0 |
| 8 | 7% | 24% | 0% | 0.0 |
| 9 | 6% | 20% | 0% | 0.0 |
| 10 | 5% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 8 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 9 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 10 | 0.0 | rifle 100% | rifle 78%, melee 22% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 15%, brute 14%, spitter 11%, relay 7%, bulwark 7%, seeder 4% |
| 9 | skulker 44%, brute 14%, scout 13%, spitter 11%, relay 7%, bulwark 6%, seeder 5% |
| 10 | skulker 41%, brute 14%, scout 14%, spitter 12%, relay 7%, bulwark 7%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 43 | 0 | 0 |
| kitingProtocol | 43 | 0 | 0 |
| nanosplice | 42 | 0 | 0 |
| burstChamber | 40 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| reverbChamber | 38 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| disruptor | 31 | 0 | 0 |
| ablativePlates | 27 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
