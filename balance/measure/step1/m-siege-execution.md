# Measurement: m-siege-execution

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat execution, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 288 s, middle half 272 to 304 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 66.0 | 100% | 100% (100% to 100%) | 11.5 / 23.1 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 62.1 | 100% | 100% (100% to 100%) | 8.2 / 15.5 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 74.7 | 100% | 100% (100% to 100%) | 10.0 / 19.7 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 77.0 | 100% | 100% (100% to 100%) | 11.5 / 17.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 23% / 60% / 18% | 31% / 59% / 11% | 16% / 57% / 27% | 7% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 53% / 9% | 46% / 48% / 6% | 23% / 59% / 18% | 4% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 41% / 50% / 9% | 54% / 41% / 5% | 26% / 60% / 14% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 44% / 48% / 8% | 56% / 39% / 5% | 25% / 60% / 15% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 95%, Quench Hall 5% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 5% | 5% | 6% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 1% | 1% | 1% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 5% | 4% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 9%, Slag Deep 5% | Foundry 87%, Quench Hall 9%, Slag Deep 4% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 293 | strike 91%, shot 9%, floor 0% | brute 41%, bulwark 29%, skulker 10%, spitter 9%, scout 7% | 36% | 2% | brute 40%, bulwark 26%, relay 11%, spitter 9% | 82% / 16% / 2% / 0% |
| 8 | 520 | strike 73%, shot 14%, floor 13% | brute 36%, bulwark 24%, spitter 14%, pod:seeder 13%, scout 6% | 24% | 1% | brute 46%, bulwark 20%, spitter 11%, scout 9% | 83% / 15% / 2% / 0% |
| 9 | 957 | strike 72%, floor 14%, shot 13% | brute 37%, bulwark 21%, pod:seeder 14%, spitter 13%, scout 7% | 27% | 1% | brute 49%, bulwark 22%, spitter 10%, scout 8% | 79% / 18% / 3% / 0% |
| 10 | 1725 | strike 70%, shot 17%, floor 13% | brute 42%, bulwark 18%, spitter 17%, pod:seeder 12%, scout 6% | 34% | 1% | brute 50%, bulwark 17%, spitter 15%, scout 12% | 75% / 20% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 31% | 0% | 0.0 |
| 8 | 6% | 23% | 0% | 0.0 |
| 9 | 5% | 22% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 78%, melee 22% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 34%, scout 15%, bulwark 13%, relay 11%, spitter 11%, skulker 9%, seeder 6% |
| 9 | brute 34%, scout 16%, bulwark 13%, skulker 12%, spitter 10%, relay 10%, seeder 6% |
| 10 | brute 33%, scout 16%, bulwark 13%, spitter 12%, skulker 11%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 47 | 0 | 0 |
| reservoirMesh | 43 | 0 | 0 |
| nanosplice | 41 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| kitingProtocol | 39 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| disruptor | 34 | 0 | 0 |
| ablativePlates | 28 | 0 | 0 |
| reverbChamber | 28 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
