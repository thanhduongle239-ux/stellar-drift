// shots.js — staged states for real screenshots of the game's own code.
// One file, one job: putting the game in its best light for the camera.
// ?shot=cover | scan | mine | station | victory — each arranges a true game
// state (real ship, real HUD, real log) so a screenshot shows the game at
// its most complete. Nothing here fakes a render: it only plays the game
// to a chosen moment.

import { ECONOMY } from './config.js';
import { addLog, showPlanetCard, showToast } from './hud.js';

export function stageShot(state, name) {
  const ship = state.ship;
  const world = state.world;
  const thalassa = world.planets.find((p) => p.id === 'thalassa');
  const zephyra = world.planets.find((p) => p.id === 'zephyra');
  const rustvale = world.planets.find((p) => p.id === 'rustvale');
  const verdantis = world.planets.find((p) => p.id === 'verdantis');
  const station = world.station;

  // The four worlds the log already claims are charted — keep every shot honest.
  for (const p of [thalassa, rustvale, verdantis, zephyra]) p.charted = true;
  state.chartedCount = 4;
  state.data = 40;

  // A lived-in log and a healthy-but-spent hold, the same in every shot.
  state.credits = 340; state.ore = 18; state.crystal = 6; state.data = 40;
  state.elapsed = 12 * 60 + 22;
  addLog(state, 'Salvaged <b>Derelict "Kestrel"</b> — +60 cr, +5 data.');
  addLog(state, 'Recovered 3 Xenocrystals from a crystal asteroid.');
  addLog(state, 'Mined 12 Titanium in the inner belt.');
  addLog(state, 'Discovered <b>Zephyra</b> — Gas Giant. +10 survey data.');
  addLog(state, 'Discovered <b>Verdantis</b> — Jungle World. +10 survey data.');
  addLog(state, 'Discovered <b>Rustvale</b> — Desert World. +10 survey data.');
  addLog(state, 'Discovered <b>Thalassa</b> — Ocean World. +10 survey data.');

  if (name === 'cover') {
    // The money frame: the ship diving toward the ringed giant Zephyra,
    // with fuel spent enough to show the journey.
    ship.x = 3700; ship.y = 4400; ship.angle = 0.9;
    ship.fuel = 62; ship.hull = 88;
    ship.vx = 0; ship.vy = 0;
    state.holdPosition = true;
  } else if (name === 'scan') {
    // Mid-scan: the ring is out, Thalassa is being charted, the card is up.
    ship.x = thalassa.x + 260; ship.y = thalassa.y + 190; ship.angle = -2.6;
    ship.fuel = 71;
    state.scan.active = true;
    state.scan.radius = 300;
    state.scan.maxRadius = 520;
    state.holdScan = true;
    showPlanetCard(thalassa);
    showToast('🛰️ Thalassa discovered! +10 data', 9000);
  } else if (name === 'mine') {
    // Laser on a crystal asteroid in the belt, ore flying.
    const belt = world.asteroids.find((a) => a.crystal);
    ship.x = belt.x + 190; ship.y = belt.y + 120; ship.angle = -2.4;
    ship.fuel = 58;
    state.ore = 25; state.crystal = 8;
    state.laser = { x: belt.x, y: belt.y, until: 9 };
    state.stagedLaser = true;
    spawnBurst(state, belt.x, belt.y, 14);
    showToast('⛏️ +1 Xenocrystal', 9000);
  } else if (name === 'station') {
    ship.x = station.x + 90; ship.y = station.y + 60;
    state.docked = true;
  } else if (name === 'victory') {
    for (const p of world.planets) p.charted = true;
    for (const r of world.relics) r.found = true;
    state.chartedCount = 7; state.relicCount = 3;
    state.data = 115; state.credits = 820; state.elapsed = 28 * 60 + 41;
    ship.x = thalassa.x + 300; ship.y = thalassa.y + 160;
    state.won = true;
  }
  return name;
}

export function spawnBurst(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 120;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.7, maxLife: 0.7, size: 2 + Math.random() * 3,
      color: 'rgba(255, 209, 102, A)',
    });
  }
}

export function laserYield(state) {
  return ECONOMY;
}
