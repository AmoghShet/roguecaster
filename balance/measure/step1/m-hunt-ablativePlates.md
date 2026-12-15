# Measurement: m-hunt-ablativePlates

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat ablativePlates, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 258 s, middle half 236 to 282 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 54.2 | 100% | 100% (100% to 100%) | 9.5 / 23.4 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 58.6 | 100% | 100% (100% to 100%) | 11.1 / 23.3 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 66.8 | 100% | 100% (100% to 100%) | 11.5 / 20.9 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 72.4 | 100% | 100% (100% to 100%) | 11.2 / 19.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 24% / 59% / 17% | 29% / 59% / 12% | 18% / 59% / 23% | 4% | 2.1 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 55% / 13% | 43% / 50% / 7% | 19% / 60% / 20% | 4% | 2.0 |
| 9 | 1213 | 16% / 42% / 42% | 42% / 51% / 7% | 52% / 43% / 5% | 21% / 65% / 13% | 4% | 1.8 |
| 10 | 1393 | 13% / 41% / 46% | 44% / 47% / 9% | 58% / 36% / 6% | 28% / 60% / 12% | 4% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 5% | 4% | 5% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 1% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 10 | 13% | 3% | 3% | 4% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 87%, Quench Hall 9%, Slag Deep 3% | Foundry 87%, Quench Hall 9%, Slag Deep 4% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 311 | strike 82%, shot 12%, floor 6% | skulker 40%, brute 17%, bulwark 13%, spitter 12%, scout 10% | 29% | 1% | skulker 42%, scout 15%, brute 14%, spitter 13% | 81% / 16% / 3% / 0% |
| 8 | 506 | strike 81%, shot 10%, floor 8% | skulker 27%, brute 25%, bulwark 18%, spitter 10%, scout 10% | 31% | 2% | brute 35%, skulker 30%, scout 13%, bulwark 11% | 80% / 17% / 3% / 0% |
| 9 | 934 | strike 73%, floor 14%, shot 13% | brute 27%, skulker 24%, pod:seeder 14%, bulwark 14%, spitter 13% | 31% | 1% | brute 33%, skulker 28%, spitter 14%, bulwark 13% | 77% / 17% / 5% / 1% |
| 10 | 1456 | strike 69%, shot 16%, floor 15% | brute 30%, skulker 17%, spitter 16%, pod:seeder 15%, bulwark 12% | 34% | 1% | brute 38%, skulker 21%, spitter 18%, bulwark 11% | 72% / 20% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 30% | 0% | 0.0 |
| 8 | 7% | 26% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 6% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 10 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 14%, scout 13%, spitter 11%, bulwark 8%, relay 7%, seeder 5% |
| 9 | skulker 45%, brute 13%, scout 13%, spitter 11%, bulwark 7%, relay 6%, seeder 5% |
| 10 | skulker 41%, brute 14%, scout 14%, spitter 11%, bulwark 7%, relay 7%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 40 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| reservoirMesh | 39 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| reverbChamber | 36 | 0 | 0 |
| ablativePlates | 36 | 0 | 0 |
| disruptor | 36 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| slipstreamBaffles | 32 | 0 | 0 |
| shotgun | 31 | 0 | 0 |
