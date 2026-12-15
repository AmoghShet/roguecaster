# Measurement: m-breach-disruptor

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat disruptor, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 272 s, middle half 263 to 290 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 57.9 | 100% | 100% (100% to 100%) | 12.6 / 19.2 | 0.0 |
| 8 | 40 | 0 | 21 | 5 | 2.0 | 61.1 | 100% | 100% (100% to 100%) | 11.8 / 17.2 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 72.1 | 100% | 100% (100% to 100%) | 11.4 / 19.7 | 0.0 |
| 10 | 40 | 0 | 26 | 7 | 3.0 | 79.9 | 100% | 100% (100% to 100%) | 8.6 / 22.9 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 56% / 14% | 45% / 49% / 6% | 22% / 61% / 17% | 5% | 1.9 |
| 8 | 1175 | 16% / 43% / 41% | 34% / 54% / 12% | 44% / 50% / 6% | 21% / 62% / 17% | 4% | 1.8 |
| 9 | 1213 | 15% / 42% / 42% | 45% / 47% / 8% | 57% / 38% / 4% | 27% / 60% / 13% | 4% | 1.7 |
| 10 | 1393 | 13% / 41% / 46% | 47% / 44% / 9% | 61% / 35% / 4% | 32% / 57% / 11% | 4% | 1.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 2% | 2% | 1% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 3% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 10 | 13% | 1% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 93%, Quench Hall 5%, Slag Deep 1% | Foundry 94%, Quench Hall 5%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 702 | strike 92%, shot 5%, floor 4% | scout 62%, brute 16%, skulker 7%, bulwark 5%, spitter 5% | 45% | 2% | scout 69%, brute 14%, skulker 7%, spitter 5% | 78% / 16% / 5% / 1% |
| 8 | 1205 | strike 90%, shot 7%, floor 3% | scout 61%, brute 16%, spitter 7%, skulker 7%, bulwark 6% | 42% | 1% | scout 67%, brute 16%, skulker 8%, spitter 5% | 76% / 17% / 6% / 1% |
| 9 | 2245 | strike 83%, shot 9%, floor 8% | scout 53%, brute 21%, spitter 9%, pod:seeder 8%, bulwark 5% | 42% | 0% | scout 69%, brute 19%, spitter 5%, skulker 4% | 74% / 18% / 7% / 1% |
| 10 | 2702 | strike 82%, floor 10%, shot 8% | scout 47%, brute 21%, pod:seeder 10%, bulwark 9%, spitter 8% | 42% | 1% | scout 61%, brute 22%, spitter 7%, bulwark 5% | 73% / 19% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 24% | 0% | 0.0 |
| 8 | 7% | 18% | 0% | 0.0 |
| 9 | 6% | 18% | 0% | 0.0 |
| 10 | 5% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 75%, melee 25% |
| 8 | 0.0 | rifle 100% | rifle 69%, melee 31% |
| 9 | 0.0 | rifle 100% | rifle 68%, melee 32% |
| 10 | 0.0 | rifle 100% | rifle 71%, melee 29% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 9%, skulker 9%, spitter 9%, bulwark 5%, relay 4%, seeder 3% |
| 9 | scout 56%, brute 12%, spitter 9%, skulker 9%, relay 6%, bulwark 4%, seeder 4% |
| 10 | scout 54%, brute 13%, skulker 9%, spitter 8%, relay 6%, bulwark 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 43 | 0 | 0 |
| ablativePlates | 41 | 0 | 0 |
| slipstreamBaffles | 41 | 0 | 0 |
| glassChamber | 41 | 0 | 0 |
| kitingProtocol | 38 | 0 | 0 |
| burstChamber | 35 | 0 | 0 |
| reverbChamber | 35 | 0 | 0 |
| disruptor | 34 | 0 | 0 |
| nanosplice | 30 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
