# Measurement: m-hunt-disruptor

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat disruptor, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 269 s, middle half 261 to 283 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 60.8 | 100% | 100% (100% to 100%) | 10.5 / 20.2 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 63.9 | 100% | 100% (100% to 100%) | 8.4 / 19.1 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 67.9 | 100% | 100% (100% to 100%) | 9.2 / 19.4 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 77.3 | 100% | 100% (100% to 100%) | 11.8 / 19.4 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 54% / 16% | 43% / 48% / 9% | 21% / 59% / 20% | 5% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 51% / 10% | 49% / 44% / 6% | 25% / 58% / 17% | 4% | 2.0 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 51% / 10% | 50% / 44% / 6% | 20% / 64% / 16% | 4% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 48% / 11% | 56% / 38% / 6% | 26% / 59% / 15% | 5% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 87%, Quench Hall 10%, Slag Deep 3% | Foundry 90%, Quench Hall 7%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 330 | strike 86%, shot 9%, floor 5% | skulker 37%, brute 25%, bulwark 13%, scout 9%, spitter 9% | 33% | 1% | skulker 39%, brute 25%, bulwark 11%, spitter 10% | 81% / 15% / 3% / 1% |
| 8 | 742 | strike 75%, shot 15%, floor 10% | brute 28%, skulker 23%, bulwark 16%, spitter 15%, pod:seeder 10% | 34% | 2% | brute 36%, skulker 26%, bulwark 13%, spitter 13% | 77% / 17% / 5% / 1% |
| 9 | 1146 | strike 75%, shot 15%, floor 10% | brute 36%, skulker 21%, spitter 15%, pod:seeder 10%, scout 9% | 40% | 1% | brute 40%, skulker 25%, spitter 16%, scout 10% | 69% / 22% / 9% / 1% |
| 10 | 1447 | strike 71%, shot 16%, floor 13% | brute 29%, skulker 19%, spitter 16%, pod:seeder 13%, scout 11% | 32% | 1% | brute 34%, skulker 26%, spitter 16%, scout 15% | 74% / 18% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 25% | 0% | 0.0 |
| 8 | 6% | 21% | 0% | 0.0 |
| 9 | 6% | 16% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 8 | 0.0 | rifle 100% | rifle 78%, melee 22% |
| 9 | 0.0 | rifle 100% | rifle 75%, melee 25% |
| 10 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 14%, brute 13%, spitter 11%, bulwark 7%, relay 7%, seeder 5% |
| 9 | skulker 45%, brute 16%, spitter 13%, scout 10%, relay 5%, bulwark 5%, seeder 5% |
| 10 | skulker 41%, scout 15%, brute 15%, spitter 12%, bulwark 7%, relay 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 42 | 0 | 0 |
| slipstreamBaffles | 42 | 0 | 0 |
| glassChamber | 40 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| reverbChamber | 36 | 0 | 0 |
| disruptor | 33 | 0 | 0 |
| reservoirMesh | 30 | 0 | 0 |
| shotgun | 25 | 0 | 0 |
