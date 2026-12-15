# Measurement: m-siege-reservoirMesh

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reservoirMesh, without none, elites 1, formation siege, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 320 s, middle half 304 to 334 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 14 | 6 | 2.0 | 72.8 | 100% | 100% (100% to 100%) | 11.9 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 74.6 | 100% | 100% (100% to 100%) | 11.5 / 20.0 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 79.7 | 100% | 100% (100% to 100%) | 9.4 / 18.8 | 0.0 |
| 10 | 40 | 0 | 20 | 7 | 3.0 | 88.1 | 100% | 100% (100% to 100%) | 10.3 / 16.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 58% / 16% | 34% / 56% / 10% | 16% / 57% / 26% | 7% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 37% / 52% / 12% | 48% / 46% / 6% | 20% / 62% / 19% | 5% | 2.2 |
| 9 | 1213 | 16% / 42% / 42% | 41% / 50% / 9% | 54% / 41% / 5% | 24% / 60% / 16% | 5% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 37% / 54% / 9% | 47% / 48% / 5% | 27% / 53% / 20% | 6% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 1% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 88%, Quench Hall 12% | Foundry 89%, Quench Hall 11% |
| 9 | 3% | 0% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 10 | 13% | 3% | 4% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 84%, Quench Hall 12%, Slag Deep 4% | Foundry 86%, Quench Hall 10%, Slag Deep 4% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 382 | strike 87%, shot 11%, floor 2% | brute 38%, bulwark 28%, spitter 11%, scout 8%, skulker 7% | 36% | 2% | brute 43%, bulwark 22%, spitter 10%, relay 10% | 83% / 15% / 2% / 0% |
| 8 | 643 | strike 78%, shot 12%, floor 10% | brute 46%, bulwark 20%, spitter 12%, pod:seeder 10%, scout 6% | 25% | 1% | brute 57%, spitter 12%, bulwark 11%, scout 7% | 83% / 15% / 2% / 0% |
| 9 | 1175 | strike 66%, shot 17%, floor 17% | brute 39%, spitter 17%, bulwark 17%, pod:seeder 17%, scout 5% | 28% | 1% | brute 54%, bulwark 16%, spitter 15%, scout 6% | 78% / 19% / 4% / 0% |
| 10 | 1756 | strike 69%, shot 17%, floor 15% | brute 39%, bulwark 18%, spitter 17%, pod:seeder 14%, scout 7% | 28% | 0% | brute 56%, bulwark 15%, spitter 14%, scout 9% | 76% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 29% | 0% | 0.0 |
| 8 | 6% | 25% | 0% | 0.0 |
| 9 | 5% | 22% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 9 | 0.0 | rifle 100% | rifle 81%, melee 19% |
| 10 | 0.0 | rifle 100% | rifle 82%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 33%, scout 15%, spitter 14%, bulwark 14%, skulker 12%, relay 12%, seeder 0% |
| 8 | brute 35%, scout 15%, bulwark 12%, relay 11%, skulker 11%, spitter 11%, seeder 4% |
| 9 | brute 32%, scout 15%, bulwark 12%, spitter 12%, skulker 11%, relay 10%, seeder 7% |
| 10 | brute 33%, scout 16%, spitter 13%, bulwark 12%, skulker 11%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 45 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| reverbChamber | 39 | 0 | 0 |
| reservoirMesh | 39 | 0 | 0 |
| kitingProtocol | 37 | 0 | 0 |
| glassChamber | 36 | 0 | 0 |
| slipstreamBaffles | 35 | 0 | 0 |
| nanosplice | 33 | 0 | 0 |
| shotgun | 18 | 0 | 0 |
