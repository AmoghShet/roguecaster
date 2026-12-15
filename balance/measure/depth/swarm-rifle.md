# Measurement: depth/swarm-rifle

40 seeded runs from seed 1. Options: max-wave 11, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation swarm, start-wave 9, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.00 (standard error 0.00), median 11, middle half 11 to 11, range 11 to 11.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 210 s, middle half 193 to 225 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: spitter 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 2. Different modules offered in a run: median 5. Runs ending with three sockets full: 100%. Different socket sets at the end: 23 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 9 | 40 | 0 | 28 | 7 | 3.0 | 66.4 | 100% | 100% (100% to 100%) | 11.2 / 20.0 | 0.0 |
| 10 | 40 | 0 | 29 | 7 | 3.0 | 69.4 | 100% | 100% (100% to 100%) | 8.0 / 16.2 | 0.0 |
| 11 | 40 | 1 | 31 | 8 | 4.0 | 74.3 | 100% | 100% (100% to 100%) | 12.1 / 23.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 9 | 1213 | 16% / 42% / 42% | 32% / 53% / 14% | 37% / 53% / 11% | 20% / 58% / 21% | 6% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 35% / 53% / 11% | 42% / 50% / 8% | 22% / 60% / 17% | 4% | 2.1 |
| 11 | 1552 | 12% / 40% / 48% | 40% / 50% / 10% | 47% / 44% / 8% | 19% / 61% / 20% | 4% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 99%, Quench Hall 1% |
| 10 | 13% | 1% | 0% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 91%, Quench Hall 8%, Slag Deep 1% | Foundry 93%, Quench Hall 7%, Slag Deep 0% |
| 11 | 6% | 3% | 2% | 2% | Foundry 55%, Quench Hall 28%, Slag Deep 17% | Foundry 95%, Quench Hall 4%, Slag Deep 1% | Foundry 95%, Quench Hall 5%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 9 | 596 | strike 69%, floor 17%, shot 13% | brute 25%, skulker 19%, pod:seeder 17%, spitter 13%, scout 11% | 34% | 1% | brute 30%, skulker 24%, spitter 16%, scout 16% | 78% / 17% / 5% / 1% |
| 10 | 778 | strike 73%, shot 14%, floor 13% | brute 27%, skulker 18%, spitter 14%, pod:seeder 13%, bulwark 12% | 33% | 1% | brute 30%, skulker 24%, scout 16%, spitter 13% | 77% / 16% / 5% / 1% |
| 11 | 1266 | strike 70%, shot 18%, floor 12% | brute 28%, spitter 18%, skulker 13%, scout 13%, pod:seeder 12% | 29% | 0% | brute 31%, scout 23%, skulker 20%, spitter 9% | 79% / 15% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 9 | 6% | 25% | 0% | 0.0 |
| 10 | 6% | 20% | 0% | 0.0 |
| 11 | 6% | 23% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 9 | 0.0 | rifle 100% | rifle 76%, melee 18%, aux 6% |
| 10 | 0.0 | rifle 100% | rifle 74%, melee 18%, aux 8% |
| 11 | 0.0 | rifle 100% | rifle 73%, melee 20%, aux 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 9 | mite 43%, skulker 18%, scout 10%, brute 10%, spitter 8%, relay 5%, seeder 4%, bulwark 4% |
| 10 | mite 41%, skulker 17%, brute 10%, scout 9%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 11 | mite 39%, skulker 16%, scout 11%, brute 11%, spitter 9%, relay 6%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 36 | 7 | 1 |
| kitingProtocol | 28 | 3 | 3 |
| slipstreamBaffles | 27 | 3 | 2 |
| glassChamber | 26 | 4 | 7 |
| burstChamber | 26 | 6 | 1 |
| disruptor | 24 | 5 | 3 |
| reverbChamber | 22 | 5 | 7 |
| nanosplice | 20 | 1 | 6 |
| reservoirMesh | 19 | 1 | 2 |
| shotgun | 12 | 0 | 0 |
