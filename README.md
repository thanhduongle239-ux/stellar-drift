[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Starfall Frontier — Chart the Veil Sector

A complete space exploration game for the [make.fun bounty “Make the best space exploration game”](https://make.fun/bounty/best-space-exploration-game-20261204-1200) ($175, 50 paid places). You are the survey pilot of the **SS Meridian**, alone in the uncharted Veil Sector. Chart seven worlds, recover three ancient relics, and mind your fuel — every burn is a decision.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). No network, no build step.

| Key | Action |
| --- | --- |
| **W** | Thrust (burns fuel — drift is free) |
| **A / D** | Steer |
| **S** | Brake |
| **Space** | Mining laser (hold near an asteroid) |
| **E** | Deep scan / dock at Helios Gate |
| **Click** | Set a waypoint · **T** autopilot to it |
| **P** | Pause · **M** mute |

## The game

- **Chart the sector** — scan 7 distinct worlds (ocean, volcanic, jungle, desert, gas giant, ice, dark), each with its own palette, surface detail and story.
- **Fuel is a decision** — thrust costs fuel; running dry far from home means a costly rescue tow. Plan routes, or upgrade your tanks.
- **Mine and salvage** — titanium and xenocrystals from the belts, credits and data from three derelict ships.
- **Relics change the run** — three ancient relics hide in the dark; finding one pays survey data and marks the sector map.
- **Helios Gate station** — sell cargo, refuel, repair, and buy 5 upgrades (engine, shield, scanner, laser, fuel tank), 3 levels each.
- **Win** — chart all 7 planets and recover all 3 relics to complete the sector chart.
- **Feel** — thrust flame and exhaust trail, drift physics, an expanding scan ring that answers, discovery toasts, a mission log, a live sector map, and synthesized WebAudio sounds (no audio files).

## Layout

```
game/
  index.html        the page: canvas + HUD, station, title and victory screens
  src/
    config.js       balance + the seven worlds + upgrades
    random.js       seeded randomness (the sector is the same every run)
    world.js        builds the sector: planets, belts, derelicts, relics
    ship.js         thrust, drift, fuel, hull
    scan.js         the deep scan and every discovery
    render.js       nebula, planets, ship, scan ring, particles, minimap
    hud.js          resources, mission log, planet cards, station shop
    input.js        keyboard, mouse waypoints, autopilot
    audio.js        WebAudio synth sounds
    shots.js        staged states for real screenshots (?shot=cover|scan|mine|station|victory)
    main.js         the game loop: mining, docking, collisions, winning
main.ts             hands the game in (copies game/ + screenshots/, writes dossier.json)
screenshots/       4 real renders of the game's own code
```

## Screenshots

`01-cover.jpg` — the Meridian diving toward the ringed giant Zephyra · `02-scan.jpg` — the deep scan charting Thalassa · `03-mine.jpg` — laser mining a crystal asteroid · `04-station.jpg` — docked at Helios Gate, trading and upgrading.

## License

MIT — see [LICENSE](LICENSE).
