# Measurement: m-gunline-threatReader

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat threatReader, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 273 s, middle half 259 to 301 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 59.7 | 100% | 100% (100% to 100%) | 8.4 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 63.8 | 100% | 100% (100% to 100%) | 12.0 / 19.6 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 74.6 | 100% | 100% (100% to 100%) | 11.5 / 21.1 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 77.2 | 100% | 100% (100% to 100%) | 7.5 / 20.4 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 57% / 15% | 39% / 51% / 10% | 20% / 59% / 21% | 4% | 2.8 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 55% / 11% | 42% / 50% / 8% | 27% / 54% / 20% | 4% | 2.7 |
| 9 | 1214 | 15% / 42% / 42% | 42% / 50% / 8% | 52% / 44% / 5% | 24% / 63% / 13% | 4% | 2.7 |
| 10 | 1394 | 13% / 41% / 46% | 39% / 50% / 11% | 47% / 46% / 7% | 21% / 61% / 18% | 4% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 9 | 3% | 1% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 10 | 13% | 3% | 2% | 4% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 90%, Quench Hall 7%, Slag Deep 4% | Foundry 91%, Quench Hall 6%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 248 | strike 60%, shot 24%, floor 16% | brute 24%, spitter 24%, pod:seeder 16%, bulwark 14%, skulker 12% | 35% | 3% | brute 29%, spitter 27%, bulwark 15%, scout 10% | 80% / 16% / 4% / 0% |
| 8 | 422 | strike 55%, shot 31%, floor 14% | spitter 31%, brute 18%, bulwark 16%, pod:seeder 14%, scout 11% | 34% | 2% | spitter 37%, brute 21%, bulwark 14%, scout 13% | 75% / 20% / 5% / 0% |
| 9 | 741 | strike 45%, shot 41%, floor 14% | spitter 41%, brute 19%, pod:seeder 14%, bulwark 11%, skulker 7% | 27% | 1% | spitter 43%, brute 24%, skulker 12%, scout 10% | 78% / 18% / 4% / 0% |
| 10 | 1042 | strike 47%, shot 39%, floor 14% | spitter 39%, brute 24%, pod:seeder 14%, bulwark 10%, scout 7% | 25% | 1% | brute 39%, spitter 32%, scout 14%, skulker 9% | 75% / 17% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 27% | 0% | 0.0 |
| 8 | 6% | 24% | 0% | 0.0 |
| 9 | 5% | 19% | 0% | 0.0 |
| 10 | 5% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 10 | 0.0 | rifle 100% | rifle 84%, melee 16% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 18%, scout 17%, skulker 11%, seeder 9%, relay 8%, bulwark 8% |
| 9 | spitter 29%, brute 17%, scout 15%, skulker 13%, seeder 10%, bulwark 8%, relay 8% |
| 10 | spitter 28%, brute 21%, scout 16%, skulker 11%, seeder 10%, bulwark 7%, relay 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 45 | 0 | 0 |
| ablativePlates | 43 | 0 | 0 |
| kitingProtocol | 40 | 0 | 0 |
| disruptor | 38 | 0 | 0 |
| glassChamber | 37 | 0 | 0 |
| nanosplice | 36 | 0 | 0 |
| slipstreamBaffles | 33 | 0 | 0 |
| reservoirMesh | 32 | 0 | 0 |
| reverbChamber | 31 | 0 | 0 |
| shotgun | 25 | 0 | 0 |
