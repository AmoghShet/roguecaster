# Measurement: m-siege-nanosplice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat nanosplice, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 295 s, middle half 274 to 312 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 67.3 | 100% | 100% (100% to 100%) | 11.8 / 17.2 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 66.5 | 100% | 100% (100% to 100%) | 9.3 / 15.7 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 78.6 | 100% | 100% (100% to 100%) | 11.4 / 19.4 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 79.7 | 100% | 100% (100% to 100%) | 7.8 / 16.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 60% / 15% | 32% / 60% / 8% | 18% / 62% / 21% | 7% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 51% / 10% | 53% / 42% / 5% | 24% / 64% / 12% | 5% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 50% / 11% | 50% / 43% / 7% | 22% / 59% / 19% | 6% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 43% / 49% / 8% | 54% / 41% / 5% | 28% / 57% / 16% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 8 | 6% | 5% | 6% | 5% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 92%, Quench Hall 8% | Foundry 92%, Quench Hall 8% |
| 10 | 13% | 6% | 6% | 7% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 92%, Quench Hall 2%, Slag Deep 6% | Foundry 92%, Quench Hall 2%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 280 | strike 87%, shot 11%, floor 2% | brute 36%, bulwark 32%, spitter 11%, skulker 8%, scout 6% | 33% | 1% | brute 44%, bulwark 26%, relay 11%, spitter 8% | 82% / 16% / 2% / 0% |
| 8 | 630 | strike 82%, shot 10%, floor 8% | brute 43%, bulwark 23%, spitter 10%, scout 9%, pod:seeder 8% | 31% | 1% | brute 49%, bulwark 17%, scout 15%, spitter 8% | 82% / 15% / 3% / 0% |
| 9 | 1226 | strike 73%, shot 15%, floor 12% | brute 43%, bulwark 19%, spitter 15%, pod:seeder 12%, scout 6% | 30% | 1% | brute 45%, bulwark 20%, spitter 14%, scout 9% | 78% / 18% / 4% / 0% |
| 10 | 1577 | strike 66%, shot 18%, floor 16% | brute 37%, bulwark 19%, spitter 18%, pod:seeder 16%, scout 6% | 24% | 0% | brute 52%, bulwark 21%, spitter 10%, scout 10% | 78% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 30% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 22% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 79%, melee 21% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 36%, scout 14%, bulwark 13%, skulker 12%, relay 11%, spitter 10%, seeder 5% |
| 9 | brute 35%, scout 14%, bulwark 13%, skulker 12%, spitter 11%, relay 10%, seeder 6% |
| 10 | brute 33%, scout 15%, spitter 13%, bulwark 12%, skulker 11%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 43 | 0 | 0 |
| burstChamber | 40 | 0 | 0 |
| kitingProtocol | 40 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| slipstreamBaffles | 35 | 0 | 0 |
| nanosplice | 31 | 0 | 0 |
| shotgun | 28 | 0 | 0 |
| reverbChamber | 28 | 0 | 0 |
