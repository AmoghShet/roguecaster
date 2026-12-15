# Measurement: m-mixed-execution

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat execution, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 282 s, middle half 260 to 292 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 59.2 | 100% | 100% (100% to 100%) | 11.0 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 67.2 | 100% | 100% (100% to 100%) | 12.6 / 19.6 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 71.3 | 100% | 100% (100% to 100%) | 7.9 / 16.6 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 79.2 | 100% | 100% (100% to 100%) | 8.4 / 19.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 58% / 17% | 31% / 58% / 10% | 19% / 53% / 28% | 6% | 2.9 |
| 8 | 1175 | 16% / 43% / 41% | 32% / 55% / 14% | 43% / 48% / 10% | 20% / 55% / 25% | 6% | 2.5 |
| 9 | 1213 | 15% / 42% / 42% | 38% / 52% / 10% | 49% / 45% / 6% | 24% / 61% / 15% | 4% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 42% / 49% / 10% | 51% / 43% / 6% | 21% / 61% / 18% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 4% | 3% | 4% | Foundry 70%, Quench Hall 30% | Foundry 89%, Quench Hall 11% | Foundry 89%, Quench Hall 11% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 10 | 13% | 1% | 1% | 2% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 96%, Quench Hall 3%, Slag Deep 1% | Foundry 96%, Quench Hall 3%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 239 | strike 81%, shot 12%, floor 7% | brute 30%, bulwark 24%, skulker 15%, spitter 12%, scout 11% | 33% | 2% | brute 35%, bulwark 21%, scout 14%, skulker 14% | 83% / 14% / 3% / 0% |
| 8 | 456 | strike 66%, shot 22%, floor 12% | brute 28%, spitter 22%, bulwark 21%, pod:seeder 12%, scout 8% | 33% | 1% | brute 31%, spitter 22%, bulwark 21%, scout 11% | 78% / 18% / 3% / 0% |
| 9 | 856 | strike 64%, shot 18%, floor 18% | brute 31%, spitter 18%, pod:seeder 18%, bulwark 15%, scout 9% | 32% | 1% | brute 41%, spitter 22%, bulwark 14%, scout 10% | 72% / 22% / 5% / 1% |
| 10 | 1461 | strike 60%, shot 22%, floor 18% | brute 32%, spitter 22%, pod:seeder 18%, scout 11%, bulwark 11% | 25% | 1% | brute 44%, scout 17%, spitter 17%, bulwark 9% | 76% / 19% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 29% | 0% | 0.0 |
| 8 | 6% | 28% | 0% | 0.0 |
| 9 | 6% | 20% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 79%, melee 21% |
| 10 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 25%, scout 17%, spitter 17%, skulker 13%, relay 10%, bulwark 10%, seeder 8% |
| 9 | brute 25%, scout 20%, spitter 16%, skulker 13%, seeder 9%, bulwark 9%, relay 8% |
| 10 | brute 25%, scout 22%, spitter 16%, skulker 13%, relay 9%, bulwark 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 45 | 0 | 0 |
| burstChamber | 45 | 0 | 0 |
| nanosplice | 40 | 0 | 0 |
| glassChamber | 39 | 0 | 0 |
| reservoirMesh | 39 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| ablativePlates | 32 | 0 | 0 |
| reverbChamber | 30 | 0 | 0 |
| kitingProtocol | 30 | 0 | 0 |
| shotgun | 26 | 0 | 0 |
