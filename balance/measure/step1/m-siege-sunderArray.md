# Measurement: m-siege-sunderArray

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat sunderArray, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 290 s, middle half 278 to 307 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: spitter 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 65.7 | 100% | 100% (100% to 100%) | 11.4 / 18.6 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 67.9 | 100% | 100% (100% to 100%) | 10.8 / 19.3 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 82.1 | 100% | 100% (100% to 100%) | 12.5 / 20.2 | 0.0 |
| 10 | 40 | 1 | 21 | 7 | 3.0 | 80.5 | 100% | 100% (100% to 100%) | 8.1 / 20.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 57% / 19% | 31% / 57% / 12% | 18% / 58% / 24% | 7% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 53% / 14% | 43% / 49% / 9% | 21% / 61% / 18% | 5% | 2.5 |
| 9 | 1213 | 15% / 42% / 42% | 38% / 53% / 9% | 50% / 44% / 6% | 22% / 61% / 17% | 6% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 37% / 51% / 12% | 48% / 44% / 7% | 17% / 60% / 23% | 5% | 2.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 2% | 1% | 2% | Foundry 70%, Quench Hall 30% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 1% | 0% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 84%, Quench Hall 15%, Slag Deep 1% | Foundry 85%, Quench Hall 14%, Slag Deep 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 264 | strike 91%, shot 9% | bulwark 36%, brute 32%, spitter 9%, skulker 9%, scout 9% | 37% | 2% | bulwark 35%, brute 31%, relay 13%, spitter 8% | 84% / 14% / 2% / 0% |
| 8 | 409 | strike 75%, floor 15%, shot 10% | bulwark 31%, brute 29%, pod:seeder 15%, spitter 10%, skulker 6% | 31% | 1% | bulwark 34%, brute 32%, spitter 11%, relay 10% | 82% / 15% / 2% / 0% |
| 9 | 758 | strike 71%, floor 16%, shot 13% | brute 36%, bulwark 22%, pod:seeder 16%, spitter 13%, scout 6% | 28% | 1% | brute 50%, bulwark 21%, spitter 10%, scout 9% | 80% / 17% / 3% / 0% |
| 10 | 1028 | strike 71%, shot 21%, floor 9% | brute 34%, bulwark 21%, spitter 21%, scout 11%, pod:seeder 8% | 27% | 1% | brute 42%, scout 18%, bulwark 18%, spitter 15% | 77% / 19% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 33% | 0% | 0.0 |
| 8 | 6% | 26% | 0% | 0.0 |
| 9 | 5% | 25% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 8 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 9 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 10 | 0.0 | rifle 100% | rifle 86%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 35%, scout 14%, bulwark 13%, relay 12%, skulker 11%, spitter 10%, seeder 6% |
| 9 | brute 35%, scout 15%, bulwark 13%, spitter 11%, skulker 11%, relay 10%, seeder 6% |
| 10 | brute 34%, scout 15%, spitter 13%, skulker 12%, bulwark 12%, relay 9%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 54 | 0 | 0 |
| burstChamber | 44 | 0 | 0 |
| glassChamber | 42 | 0 | 0 |
| ablativePlates | 40 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| reservoirMesh | 36 | 0 | 0 |
| disruptor | 32 | 0 | 0 |
| kitingProtocol | 29 | 0 | 0 |
| reverbChamber | 29 | 0 | 0 |
| shotgun | 17 | 0 | 0 |
