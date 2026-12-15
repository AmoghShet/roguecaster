# Measurement: m-breach-sunderArray

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat sunderArray, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 248 s, middle half 230 to 272 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 100%.
- Where the last blow came from: out of view, marked 100%.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 50.8 | 100% | 100% (100% to 100%) | 9.7 / 19.4 | 0.0 |
| 8 | 40 | 0 | 21 | 5 | 2.0 | 58.2 | 100% | 100% (100% to 100%) | 11.2 / 19.4 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 63.6 | 100% | 100% (100% to 100%) | 10.8 / 18.4 | 0.0 |
| 10 | 40 | 1 | 26 | 7 | 3.0 | 70.8 | 100% | 100% (100% to 100%) | 8.9 / 19.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 31% / 55% / 15% | 42% / 49% / 9% | 20% / 59% / 21% | 4% | 2.0 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 55% / 13% | 43% / 50% / 7% | 17% / 62% / 20% | 4% | 1.9 |
| 9 | 1213 | 16% / 42% / 42% | 44% / 44% / 12% | 58% / 36% / 6% | 30% / 57% / 13% | 4% | 1.7 |
| 10 | 1393 | 13% / 41% / 46% | 43% / 47% / 11% | 55% / 39% / 6% | 31% / 57% / 13% | 4% | 1.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 3% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 9 | 3% | 1% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 94%, Quench Hall 4%, Slag Deep 2% | Foundry 95%, Quench Hall 3%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 538 | strike 91%, shot 6%, floor 3% | scout 62%, brute 12%, bulwark 8%, skulker 7%, spitter 6% | 42% | 1% | scout 70%, brute 13%, skulker 6%, bulwark 5% | 80% / 16% / 4% / 0% |
| 8 | 919 | strike 89%, shot 6%, floor 4% | scout 60%, brute 15%, bulwark 8%, spitter 6%, skulker 5% | 44% | 1% | scout 67%, brute 16%, spitter 6%, skulker 5% | 76% / 18% / 5% / 0% |
| 9 | 1677 | strike 84%, shot 8%, floor 8% | scout 55%, brute 18%, spitter 8%, pod:seeder 8%, bulwark 7% | 41% | 1% | scout 65%, brute 19%, spitter 7%, skulker 4% | 74% / 20% / 6% / 1% |
| 10 | 2192 | strike 81%, shot 9%, floor 9% | scout 53%, brute 16%, spitter 9%, pod:seeder 9%, bulwark 7% | 43% | 0% | scout 69%, brute 16%, spitter 6%, skulker 5% | 73% / 19% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 27% | 0% | 0.0 |
| 8 | 7% | 25% | 0% | 0.0 |
| 9 | 6% | 21% | 0% | 0.0 |
| 10 | 6% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 81%, melee 19% |
| 8 | 0.0 | rifle 100% | rifle 77%, melee 23% |
| 9 | 0.0 | rifle 100% | rifle 72%, melee 28% |
| 10 | 0.0 | rifle 100% | rifle 72%, melee 28% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 9%, spitter 8%, skulker 7%, relay 6%, bulwark 6%, seeder 3% |
| 9 | scout 57%, brute 12%, spitter 8%, skulker 8%, bulwark 5%, relay 5%, seeder 4% |
| 10 | scout 54%, brute 12%, spitter 10%, skulker 9%, bulwark 6%, relay 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 46 | 0 | 0 |
| reservoirMesh | 42 | 0 | 0 |
| burstChamber | 42 | 0 | 0 |
| slipstreamBaffles | 38 | 0 | 0 |
| glassChamber | 38 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| reverbChamber | 33 | 0 | 0 |
| disruptor | 32 | 0 | 0 |
| ablativePlates | 30 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
