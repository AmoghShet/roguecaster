# Measurement: m-hunt-piercing

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat piercing, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 232 s, middle half 207 to 254 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 53.3 | 100% | 100% (100% to 100%) | 10.9 / 19.5 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 55.8 | 100% | 100% (100% to 100%) | 11.5 / 19.0 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 59.3 | 100% | 100% (100% to 100%) | 11.5 / 16.1 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 58.8 | 100% | 100% (100% to 100%) | 10.7 / 19.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 24% / 57% / 19% | 35% / 55% / 10% | 17% / 56% / 27% | 4% | 2.6 |
| 8 | 1175 | 16% / 43% / 41% | 31% / 55% / 14% | 40% / 53% / 7% | 23% / 60% / 17% | 5% | 2.3 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 50% / 11% | 50% / 42% / 7% | 22% / 65% / 14% | 4% | 2.4 |
| 10 | 1393 | 13% / 41% / 46% | 30% / 59% / 10% | 41% / 52% / 7% | 14% / 65% / 20% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 9 | 3% | 1% | 2% | 0% | Foundry 68%, Quench Hall 32% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 0% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 94%, Quench Hall 5%, Slag Deep 1% | Foundry 95%, Quench Hall 4%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 185 | strike 87%, shot 8%, floor 5% | skulker 42%, brute 19%, bulwark 15%, spitter 8%, scout 7% | 34% | 2% | skulker 33%, brute 23%, bulwark 14%, spitter 12% | 82% / 16% / 2% / 0% |
| 8 | 331 | strike 87%, shot 7%, floor 6% | skulker 36%, brute 20%, bulwark 17%, scout 11%, spitter 7% | 35% | 2% | skulker 42%, brute 20%, scout 13%, bulwark 11% | 82% / 14% / 4% / 1% |
| 9 | 558 | strike 80%, shot 12%, floor 8% | skulker 31%, brute 22%, bulwark 16%, spitter 12%, scout 9% | 27% | 1% | skulker 34%, brute 23%, spitter 15%, scout 12% | 79% / 16% / 4% / 0% |
| 10 | 987 | strike 78%, shot 11%, floor 11% | brute 30%, skulker 23%, bulwark 13%, scout 12%, spitter 11% | 34% | 1% | brute 35%, skulker 28%, scout 17%, spitter 12% | 75% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 30% | 0% | 0.0 |
| 8 | 7% | 30% | 0% | 0.0 |
| 9 | 7% | 23% | 0% | 0.0 |
| 10 | 7% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 9 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 10 | 0.0 | rifle 100% | rifle 82%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 14%, brute 14%, spitter 10%, relay 7%, bulwark 7%, seeder 5% |
| 9 | skulker 45%, scout 14%, spitter 12%, brute 11%, bulwark 7%, relay 6%, seeder 6% |
| 10 | skulker 42%, brute 15%, scout 13%, spitter 11%, bulwark 7%, seeder 6%, relay 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 48 | 0 | 0 |
| reservoirMesh | 46 | 0 | 0 |
| disruptor | 40 | 0 | 0 |
| ablativePlates | 36 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| nanosplice | 30 | 0 | 0 |
| reverbChamber | 29 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
