[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/thanhduongle239-ux/stellar-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# STELLAR DRIFT — Deep Space Expedition

A complete, original 2D space-exploration game built for the Make.fun bounty
**"Make the best space exploration game"** (`best-space-exploration-game-20261204-1200`,
$175, 50 paid places, entries close 2026-12-07 12:00 UTC).

You are the pilot of the survey ship **SS Vagabond**, dropped at the edge of the
uncharted **Halcyon Sector**. Seven worlds orbit a restless star. Scan them all
to chart the sector — mine asteroids, sell ore at Helios Gate station, upgrade
your ship, and mind your fuel and hull.

## How to run

No build step, no dependencies, no network requests. The whole game is one
self-contained file.

```bash
# Option 1 — just open it
open game/index.html            # or double-click it in any desktop browser

# Option 2 — serve it (any static server)
python3 -m http.server 8000     # then open http://localhost:8000/game/
npx serve game                  # or any other static host
```

Desktop Chrome (or any modern desktop browser) at 1280×800 or larger.
Keyboard + mouse.

## How to play

| Input | Action |
|---|---|
| **W** | Thrust (burns fuel) |
| **A / D** | Steer left / right |
| **S** | Brake |
| **Space** | Fire pulse laser (mine asteroids) |
| **E** | Scan a nearby planet / derelict — or dock at Helios Gate |
| **Click** | Set a waypoint marker |
| **T** | Autopilot to the waypoint |
| **P** | Pause |
| **M** | Mute / unmute sound |

### The loop

1. **Explore** — fly the sector; the minimap (bottom right) shows planets,
   the station, asteroids and your ship.
2. **Scan** — fly close to a planet and press **E**. A scan ring fills; when
   it completes the world is charted: +survey data, and its name, type and
   resource are revealed in the planet card.
3. **Mine** — shoot asteroids with the laser. Ore and xenocrystal pickups
   drift out; fly through them to collect.
4. **Trade & upgrade** — dock at **Helios Gate** (press **E** near the
   station): sell cargo for credits, refuel, repair, and buy 5 upgrade lines
   (Ion Engine, Ablative Shield, Deep Scanner, Pulse Laser, Fuel Tank),
   3 levels each.
5. **Salvage** — 3 derelict ships drift in the sector; scan one to salvage
   credits + data.
6. **Win** — discover all **7 planets** to complete the mission.
   Hull at 0 = rescue respawn at the station (you lose 25% of your cargo).
   Fuel at 0 = you drift until the solar scoop near the star refuels you —
   don't stray far from the star on empty tanks.

### The sector

| World | Type | Resource |
|---|---|---|
| Aurelia | Ocean World | Helium-3 |
| Rustvale | Desert World | Titanium |
| Verdant | Jungle World | Bio-crystals |
| Glaciem | Ice World | Water ice |
| Zephyrus | Gas Giant (ringed) | Helium-3 |
| Obsidia | Volcanic World | Xenocrystals |
| Lumen | Crystal World | Xenocrystals |

Hazards: the star's radiation zone (hull damage + free solar refuel inside
the scoop range), asteroid collisions, and running dry far from home.

## Presentation

- Canvas rendering: parallax starfield + nebula, a glowing star with a
  radiation zone, planets lit from the star's direction, orbiting worlds,
  asteroid belts, particles, screen shake, damage flash, floating pickup text.
- HUD: hull + fuel bars, credits / ore / xenocrystals / survey-data counters,
  mission objective + clock, live mission log, sector minimap, planet card
  with scan progress, contextual prompts ("Press E to SCAN this world").
- Sound: synthesized WebAudio effects (laser, pickup, coin, scan, damage,
  dock) + a quiet ambient pad — no audio files, mutable with **M**.

## File layout

```
space-game/
├── main.ts            # Make.fun harness entry (harness program/v1):
│                      # copies game/ + screenshots/ to /output and writes
│                      # /output/dossier.json via vendor/makefun-game.ts
├── vendor/
│   └── makefun-game.ts   # ← copied UNCHANGED from the Make.fun kit
│                         #    (not included here; the parent adds it)
├── game/
│   └── index.html     # the whole game: HTML + CSS + JS, zero external
│                      #    requests, zero dependencies
├── screenshots/
│   ├── 01-explore.png   # 1280×800 renders of the game's own code
│   ├── 02-scan.png
│   ├── 03-mine.png
│   └── 04-station.png
├── LICENSE            # MIT
└── README.md          # this file
```

## Screenshots

The four screenshots are real renders of the game's own code, taken in
headless Chromium at 1280×800. Each uses a `?scene=` parameter that
auto-starts the game in a mid-game state (a lived-in save: 4 planets
discovered, cargo, log entries) so the shots show the game, not the title
screen:

| Shot | URL | What it shows |
|---|---|---|
| `01-explore.jpg` | `game/index.html?scene=explore` | Ship near Helios Gate + Rustvale, HUD, log, minimap |
| `02-scan.jpg` | `game/index.html?scene=scan` | Scanning Aurelia (scan ring in progress) |
| `03-mine.jpg` | `game/index.html?scene=mine` | Mining in a dense belt (auto-fire attract mode) |
| `04-station.jpg` | `game/index.html?scene=station` | Docked: sell / refuel / repair + 5 upgrade lines |

Re-take them with Playwright (headless Chromium), e.g.:

```js
await page.goto('file:///…/game/index.html?scene=explore');
await page.waitForTimeout(3000);
await page.screenshot({ path: 'screenshots/01-explore.png' });
```

(Without `?scene=` the game opens on the title screen — press
**LAUNCH MISSION** to play.)

## Originality

All art, names, text and sound in this game are original and drawn /
synthesized in code. No assets, sprites, music or code are copied from any
commercial game. The game makes no network requests at all.

## License

MIT — see `LICENSE`. Copyright 2026 thanhduongle239-ux.
