# Measurement: m-hunt-kitingProtocol

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 256 s, middle half 248 to 281 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 54.2 | 100% | 100% (100% to 100%) | 7.5 / 18.5 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 58.8 | 100% | 100% (100% to 100%) | 8.5 / 16.5 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 71.6 | 100% | 100% (100% to 100%) | 13.4 / 19.7 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 73.0 | 100% | 100% (100% to 100%) | 8.4 / 12.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 32% / 54% / 14% | 43% / 50% / 7% | 23% / 57% / 20% | 5% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 33% / 56% / 10% | 40% / 53% / 7% | 23% / 56% / 21% | 4% | 2.1 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 48% / 13% | 50% / 43% / 7% | 23% / 58% / 19% | 7% | 2.1 |
| 10 | 1393 | 13% / 41% / 46% | 43% / 49% / 8% | 57% / 39% / 4% | 24% / 62% / 14% | 4% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 1% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 2% | 3% | 3% | Foundry 68%, Quench Hall 32% | Foundry 90%, Quench Hall 10% | Foundry 90%, Quench Hall 10% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 89%, Quench Hall 11% | Foundry 91%, Quench Hall 9% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 316 | strike 82%, shot 12%, floor 6% | skulker 35%, brute 21%, scout 12%, spitter 12%, bulwark 12% | 36% | 2% | skulker 32%, brute 21%, scout 18%, spitter 13% | 80% / 16% / 4% / 0% |
| 8 | 554 | strike 84%, floor 8%, shot 8% | brute 32%, skulker 27%, bulwark 18%, pod:seeder 8%, spitter 8% | 33% | 2% | brute 40%, skulker 28%, bulwark 11%, spitter 10% | 78% / 17% / 4% / 1% |
| 9 | 950 | strike 73%, floor 18%, shot 10% | brute 28%, skulker 24%, pod:seeder 18%, bulwark 11%, spitter 10% | 28% | 1% | skulker 36%, brute 35%, scout 9%, spitter 9% | 81% / 14% / 4% / 1% |
| 10 | 1245 | strike 76%, shot 16%, floor 8% | brute 26%, skulker 21%, spitter 16%, bulwark 15%, scout 13% | 28% | 1% | brute 26%, skulker 24%, scout 20%, spitter 16% | 76% / 18% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 23% | 0% | 0.0 |
| 8 | 7% | 21% | 0% | 0.0 |
| 9 | 6% | 23% | 0% | 0.0 |
| 10 | 6% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 8 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 9 | 0.0 | rifle 100% | rifle 77%, melee 23% |
| 10 | 0.0 | rifle 100% | rifle 73%, melee 27% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 16%, spitter 11%, scout 11%, relay 9%, bulwark 7%, seeder 5% |
| 9 | skulker 44%, brute 15%, scout 13%, spitter 8%, relay 7%, seeder 6%, bulwark 6% |
| 10 | skulker 41%, scout 16%, brute 14%, spitter 11%, bulwark 7%, relay 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 48 | 0 | 0 |
| glassChamber | 43 | 0 | 0 |
| slipstreamBaffles | 40 | 0 | 0 |
| nanosplice | 38 | 0 | 0 |
| reverbChamber | 37 | 0 | 0 |
| kitingProtocol | 37 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| disruptor | 34 | 0 | 0 |
| ablativePlates | 28 | 0 | 0 |
| shotgun | 21 | 0 | 0 |
