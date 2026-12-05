[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starfall Frontier — Chart the Veil Sector

A complete, original 2D space exploration game for the Make.fun
"Make the best space exploration game" competition. It runs offline in a
desktop browser from its own static files: no network, no libraries, no
assets — every star, planet, ship and sound is drawn or synthesised by
`game/index.html`.

## The game

You are the surveyor of the skiff *Lanternlight*, alone in a sector no
chart has ever finished. Fly a 3400×2400 star map, scan seven original
planets, mine asteroids for ore, salvage derelict wrecks, dodge comets
and void drones, and trade at frontier stations.

**Win:** survey all 7 planets, deliver 100 ore to Meridian Gate, and dock
there — all before the 10-minute expedition window closes.

**Lose:** hull reaches 0%, the timer runs out, or you drift out of fuel
far from any station for 6 seconds.

Fuel is the real decision: thrust burns it, stations sell it, and ore
(3 credits each) pays for it. Repairs cost 2 credits per 1% hull.
Surveys pay chart bonuses; drones drop 15 credits of salvage.

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Thrust (burns fuel) |
| A / D or ← / → | Steer |
| S / ↓ | Brake |
| E | Scan a planet in range |
| M | Mine a nearby asteroid (+8 ore) |
| Space | Fire bolts at void drones |
| F | Dock / undock at a station |
| P | Pause |
| H | Help |
| R | Restart |
| Enter / click | Launch / play again |

The HUD shows fuel, hull, credits, ore carried, survey progress, ore
delivered, score and the mission clock. The sector map (top right)
tracks planets, stations, wrecks, drones and your ship. The ship's log
(bottom left) records everything found.

## How to run

```sh
# Play it (any static server; e.g. from the repo root):
node serve.ts            # if present, serves game/ on http://localhost:8080
# or:
python3 -m http.server --directory game 8080
```

Then open `http://localhost:8080` in desktop Chrome and click to launch.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` via
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the whole game: world, physics, trading, HUD,
  minimap, log, title/help/pause/win/lose screens, WebAudio bleeps.
- `main.ts` — the Make.fun entrypoint.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — renders of the game's own code.
