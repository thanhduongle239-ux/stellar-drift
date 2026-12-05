// world.js — builds the Veil Sector: planets, asteroid belts, derelicts, relics.
// One file, one job: the map and everything in it.

import { WORLD, PLANETS, DERELICTS, RELICS } from './config.js';
import { mulberry32, range, randomPoint } from './random.js';

export function buildWorld() {
  const rng = mulberry32(20261204);
  const planets = PLANETS.map((p) => ({
    ...p,
    charted: false,
    // deterministic surface detail, so each planet reads as a place
    craters: Array.from({ length: 7 }, () => ({ a: rng() * Math.PI * 2, d: range(rng, 0.25, 0.8), r: range(rng, 0.08, 0.2) })),
    clouds: Array.from({ length: 5 }, () => ({ a: rng() * Math.PI * 2, d: range(rng, 0.2, 0.85), r: range(rng, 0.12, 0.3) })),
    bandSeed: rng(),
  }));

  // Two asteroid belts: a dense inner ring and a scattered outer field.
  const asteroids = [];
  for (let i = 0; i < 46; i++) {
    const a = rng() * Math.PI * 2;
    const d = range(rng, 900, 1500);
    asteroids.push(makeAsteroid(rng, WORLD.sunX + Math.cos(a) * d, WORLD.sunY + Math.sin(a) * d, false));
  }
  for (let i = 0; i < 34; i++) {
    const p = randomPoint(rng, WORLD.size, 500);
    asteroids.push(makeAsteroid(rng, p.x, p.y, rng() < 0.22));
  }

  const derelicts = DERELICTS.map((d) => ({ ...d, salvaged: false }));
  const relics = RELICS.map((r) => ({ ...r, found: false }));

  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({ x: rng() * WORLD.size, y: rng() * WORLD.size, s: range(rng, 0.5, 2.1), tw: rng() * Math.PI * 2, layer: i % 3 });
  }

  return {
    planets, asteroids, derelicts, relics, stars,
    station: { x: 3200, y: 3950, name: 'Helios Gate' },
    sun: { x: WORLD.sunX, y: WORLD.sunY, r: WORLD.sunRadius },
    size: WORLD.size,
  };
}

function makeAsteroid(rng, x, y, crystal) {
  return {
    x, y,
    r: range(rng, 16, 34),
    rot: rng() * Math.PI * 2,
    spin: range(rng, -0.25, 0.25),
    verts: Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2, d: range(rng, 0.72, 1.05) })),
    crystal,
    ore: crystal ? 0 : Math.floor(range(rng, 8, 16)),
    amount: crystal ? 3 : Math.floor(range(rng, 8, 16)),
  };
}

export function planetsCharted(world) {
  return world.planets.filter((p) => p.charted).length;
}

export function relicsFound(world) {
  return world.relics.filter((r) => r.found).length;
}

export function nearestPlanet(world, x, y, maxDist) {
  let best = null; let bestD = maxDist;
  for (const p of world.planets) {
    const d = Math.hypot(p.x - x, p.y - y) - p.r;
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function nearestAsteroid(world, x, y, maxDist) {
  let best = null; let bestD = maxDist;
  for (const a of world.asteroids) {
    if (a.amount <= 0) continue;
    const d = Math.hypot(a.x - x, a.y - y) - a.r;
    if (d < bestD) { bestD = d; best = a; }
  }
  return best;
}
