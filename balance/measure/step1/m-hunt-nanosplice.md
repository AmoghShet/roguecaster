# Measurement: m-hunt-nanosplice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat nanosplice, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 9.97 (standard error 0.02), median 10, middle half 10 to 10, range 9 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 98%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 248 s, middle half 242 to 262 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: bulwark 100%.
- Where the last blow came from: in view 100%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 55.6 | 100% | 100% (100% to 100%) | 9.8 / 19.9 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 57.8 | 100% | 100% (100% to 100%) | 8.2 / 16.0 | 0.0 |
| 9 | 40 | 1 | 20 | 6 | 3.0 | 62.9 | 100% | 100% (100% to 100%) | 11.6 / 16.5 | 0.0 |
| 10 | 39 | 0 | 22 | 6 | 3.0 | 73.6 | 100% | 100% (100% to 100%) | 11.5 / 20.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 54% / 16% | 41% / 52% / 8% | 24% / 59% / 17% | 5% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 36% / 53% / 12% | 43% / 49% / 8% | 23% / 59% / 18% | 4% | 2.2 |
| 9 | 1213 | 16% / 42% / 42% | 41% / 48% / 11% | 52% / 42% / 6% | 24% / 62% / 14% | 5% | 2.0 |
| 10 | 1397 | 13% / 41% / 46% | 46% / 45% / 9% | 60% / 36% / 4% | 24% / 66% / 9% | 5% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 90%, Quench Hall 10% | Foundry 92%, Quench Hall 8% |
| 10 | 13% | 2% | 2% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 95%, Quench Hall 2%, Slag Deep 2% | Foundry 96%, Quench Hall 2%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 272 | strike 87%, shot 8%, floor 5% | skulker 37%, brute 22%, bulwark 17%, scout 9%, spitter 8% | 36% | 1% | skulker 38%, brute 22%, bulwark 17%, scout 10% | 81% / 16% / 3% / 1% |
| 8 | 456 | strike 78%, shot 12%, floor 10% | skulker 30%, brute 19%, bulwark 17%, spitter 12%, scout 11% | 30% | 2% | skulker 35%, bulwark 18%, spitter 15%, scout 15% | 78% / 18% / 4% / 1% |
| 9 | 932 | strike 77%, shot 12%, floor 11% | brute 34%, skulker 24%, spitter 12%, pod:seeder 11%, bulwark 11% | 30% | 1% | brute 45%, skulker 27%, scout 10%, spitter 7% | 77% / 17% / 5% / 1% |
| 10 | 1542 | strike 69%, floor 16%, shot 15% | brute 29%, skulker 18%, pod:seeder 16%, spitter 15%, bulwark 11% | 31% | 1% | brute 38%, skulker 26%, scout 15%, spitter 10% | 77% / 16% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 28% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 20% | 0% | 0.0 |
| 10 | 6% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 8 | 0.0 | rifle 100% | rifle 81%, melee 19% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 78%, melee 22% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 14%, scout 13%, spitter 12%, bulwark 7%, relay 6%, seeder 5% |
| 9 | skulker 44%, brute 15%, scout 13%, spitter 11%, relay 6%, bulwark 6%, seeder 5% |
| 10 | skulker 42%, brute 15%, scout 14%, spitter 12%, relay 6%, bulwark 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 41 | 0 | 0 |
| disruptor | 40 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| ablativePlates | 38 | 0 | 0 |
| kitingProtocol | 37 | 0 | 0 |
| burstChamber | 37 | 0 | 0 |
| shotgun | 36 | 0 | 0 |
| nanosplice | 33 | 0 | 0 |
| glassChamber | 32 | 0 | 0 |
| slipstreamBaffles | 25 | 0 | 0 |
