# Measurement: m-hunt-reservoirMesh

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reservoirMesh, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 9.97 (standard error 0.02), median 10, middle half 10 to 10, range 9 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 98%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 261 s, middle half 247 to 279 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 100%.
- Where the last blow came from: out of view, marked 100%.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 58.3 | 100% | 100% (100% to 100%) | 10.5 / 18.0 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 59.9 | 100% | 100% (100% to 100%) | 9.8 / 15.6 | 0.0 |
| 9 | 40 | 1 | 20 | 6 | 3.0 | 64.2 | 100% | 100% (100% to 100%) | 9.3 / 19.6 | 0.0 |
| 10 | 39 | 0 | 22 | 7 | 3.0 | 75.2 | 100% | 100% (100% to 100%) | 8.9 / 17.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 31% / 53% / 15% | 43% / 48% / 8% | 20% / 61% / 19% | 5% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 52% / 11% | 49% / 46% / 6% | 22% / 64% / 14% | 4% | 2.1 |
| 9 | 1213 | 15% / 42% / 42% | 45% / 45% / 10% | 56% / 38% / 6% | 25% / 62% / 13% | 4% | 1.8 |
| 10 | 1397 | 13% / 41% / 46% | 46% / 45% / 9% | 59% / 37% / 4% | 28% / 58% / 13% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 90%, Quench Hall 7%, Slag Deep 3% | Foundry 91%, Quench Hall 6%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 345 | strike 84%, shot 10%, floor 6% | skulker 35%, brute 24%, bulwark 15%, spitter 10%, scout 9% | 35% | 2% | brute 34%, skulker 33%, bulwark 10%, spitter 10% | 83% / 14% / 3% / 0% |
| 8 | 556 | strike 78%, floor 12%, shot 10% | brute 30%, skulker 25%, scout 13%, pod:seeder 12%, spitter 10% | 34% | 2% | brute 35%, skulker 28%, scout 19%, bulwark 7% | 78% / 17% / 5% / 1% |
| 9 | 1038 | strike 75%, shot 13%, floor 11% | brute 34%, skulker 23%, spitter 13%, pod:seeder 11%, bulwark 11% | 32% | 2% | brute 39%, skulker 33%, spitter 11%, bulwark 8% | 75% / 18% / 6% / 1% |
| 10 | 1531 | strike 68%, shot 18%, floor 14% | brute 30%, spitter 18%, skulker 15%, pod:seeder 14%, scout 11% | 32% | 1% | brute 36%, scout 21%, skulker 20%, spitter 13% | 75% / 17% / 6% / 2% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 26% | 0% | 0.0 |
| 8 | 7% | 22% | 0% | 0.0 |
| 9 | 6% | 17% | 0% | 0.0 |
| 10 | 5% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 8 | 0.0 | rifle 100% | rifle 79%, melee 21% |
| 9 | 0.0 | rifle 100% | rifle 77%, melee 23% |
| 10 | 0.0 | rifle 100% | rifle 74%, melee 26% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 16%, scout 13%, spitter 10%, relay 7%, seeder 6%, bulwark 6% |
| 9 | skulker 45%, brute 16%, scout 12%, spitter 11%, bulwark 6%, relay 6%, seeder 5% |
| 10 | skulker 41%, scout 14%, brute 14%, spitter 11%, relay 8%, bulwark 6%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 43 | 0 | 0 |
| nanosplice | 41 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| ablativePlates | 35 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| kitingProtocol | 32 | 0 | 0 |
| reverbChamber | 28 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
