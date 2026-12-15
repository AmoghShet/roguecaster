# Measurement: m-breach-reverbChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 238 s, middle half 223 to 261 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 54.4 | 100% | 100% (100% to 100%) | 12.2 / 18.1 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 54.5 | 100% | 100% (100% to 100%) | 9.7 / 16.6 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 65.9 | 100% | 100% (100% to 100%) | 10.6 / 19.1 | 0.0 |
| 10 | 40 | 0 | 26 | 6 | 3.0 | 65.6 | 100% | 100% (100% to 100%) | 7.9 / 17.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 58% / 14% | 38% / 55% / 7% | 18% / 62% / 20% | 5% | 1.9 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 52% / 10% | 50% / 44% / 6% | 25% / 60% / 15% | 5% | 1.8 |
| 9 | 1213 | 15% / 42% / 42% | 36% / 53% / 11% | 48% / 45% / 7% | 19% / 65% / 16% | 4% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 52% / 11% | 50% / 45% / 5% | 18% / 68% / 15% | 4% | 1.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 1% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 10 | 13% | 1% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 96%, Quench Hall 3%, Slag Deep 1% | Foundry 97%, Quench Hall 3%, Slag Deep 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 461 | strike 89%, shot 7%, floor 4% | scout 54%, brute 17%, bulwark 10%, spitter 7%, skulker 7% | 43% | 2% | scout 63%, brute 17%, bulwark 6%, skulker 6% | 81% / 15% / 4% / 0% |
| 8 | 731 | strike 89%, shot 6%, floor 5% | scout 56%, brute 14%, skulker 9%, bulwark 8%, spitter 6% | 45% | 1% | scout 67%, brute 13%, skulker 8%, bulwark 6% | 76% / 18% / 5% / 1% |
| 9 | 1015 | strike 86%, shot 8%, floor 6% | scout 51%, brute 17%, bulwark 12%, spitter 8%, pod:seeder 6% | 42% | 1% | scout 63%, brute 17%, bulwark 6%, spitter 6% | 75% / 19% / 5% / 1% |
| 10 | 1651 | strike 81%, shot 10%, floor 8% | scout 47%, brute 19%, spitter 10%, bulwark 10%, pod:seeder 8% | 34% | 1% | scout 64%, brute 18%, spitter 8%, bulwark 4% | 70% / 23% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 27% | 0% | 0.0 |
| 8 | 7% | 22% | 0% | 0.0 |
| 9 | 6% | 19% | 0% | 0.0 |
| 10 | 6% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 75%, melee 20%, aux 5% |
| 8 | 0.0 | rifle 100% | rifle 69%, melee 25%, aux 7% |
| 9 | 0.0 | rifle 100% | rifle 67%, melee 24%, aux 8% |
| 10 | 0.0 | rifle 100% | rifle 63%, melee 28%, aux 10% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 10%, skulker 10%, spitter 7%, relay 6%, bulwark 4%, seeder 3% |
| 9 | scout 57%, brute 11%, spitter 9%, skulker 8%, bulwark 6%, relay 5%, seeder 4% |
| 10 | scout 54%, brute 12%, skulker 9%, spitter 9%, relay 6%, bulwark 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 45 | 0 | 0 |
| nanosplice | 44 | 0 | 0 |
| glassChamber | 42 | 0 | 0 |
| reservoirMesh | 40 | 0 | 0 |
| reverbChamber | 37 | 0 | 0 |
| disruptor | 36 | 0 | 0 |
| burstChamber | 33 | 0 | 0 |
| slipstreamBaffles | 31 | 0 | 0 |
| ablativePlates | 26 | 0 | 0 |
| shotgun | 26 | 0 | 0 |
