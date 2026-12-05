// scan.js — the deep scan: a pulse that answers, and a discovery that lands.
// One file, one job: finding things and naming them.

import { SHIP, ECONOMY } from './config.js';
import { upgradeLevel } from './ship.js';

export function scanRange(state) {
  return SHIP.scanRange + 90 * upgradeLevel(state, 'scanner');
}

export function createScan() {
  return { active: false, radius: 0, maxRadius: 0, cooldown: 0, hits: [] };
}

export function startScan(state) {
  const scan = state.scan;
  if (scan.active || scan.cooldown > 0) return false;
  scan.active = true;
  scan.radius = 0;
  scan.maxRadius = scanRange(state);
  scan.cooldown = SHIP.scanCooldown;
  scan.hits = [];
  return true;
}

export function updateScan(state, dt, onDiscover) {
  const scan = state.scan;
  if (scan.cooldown > 0) scan.cooldown -= dt;
  if (!scan.active) return;
  scan.radius += 620 * dt;   // the ring expands fast enough to feel alive
  const ship = state.ship;
  for (const p of state.world.planets) {
    if (p.charted || scan.hits.includes(p.id)) continue;
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d <= scan.radius + p.r && d <= scan.maxRadius + p.r) {
      scan.hits.push(p.id);
      chartPlanet(state, p, onDiscover);
    }
  }
  if (scan.radius >= scan.maxRadius) {
    if (state.holdScan) scan.radius = 0;   // screenshot staging: the ring keeps sweeping
    else scan.active = false;
  }
}

function chartPlanet(state, planet, onDiscover) {
  planet.charted = true;
  state.data += ECONOMY.dataPerPlanet;
  state.chartedCount = state.world.planets.filter((p) => p.charted).length;
  onDiscover({
    kind: 'planet',
    title: `${planet.name} discovered! +${ECONOMY.dataPerPlanet} data`,
    log: `Discovered <b>${planet.name}</b> — ${planet.kind}. +${ECONOMY.dataPerPlanet} survey data.`,
    planet,
  });
}

export function checkRelics(state, onDiscover) {
  const ship = state.ship;
  for (const r of state.world.relics) {
    if (r.found) continue;
    if (Math.hypot(r.x - ship.x, r.y - ship.y) < 70) {
      r.found = true;
      state.data += ECONOMY.dataPerRelic;
      state.relicCount = state.world.relics.filter((x) => x.found).length;
      onDiscover({
        kind: 'relic',
        title: `🏺 ${r.name} recovered! +${ECONOMY.dataPerRelic} data`,
        log: `Recovered <b>${r.name}</b>. +${ECONOMY.dataPerRelic} survey data.`,
      });
    }
  }
}

export function checkDerelicts(state, onDiscover) {
  const ship = state.ship;
  for (const d of state.world.derelicts) {
    if (d.salvaged) continue;
    if (Math.hypot(d.x - ship.x, d.y - ship.y) < 110) {
      d.salvaged = true;
      state.credits += ECONOMY.creditsPerDerelict;
      state.data += ECONOMY.dataPerDerelict;
      onDiscover({
        kind: 'derelict',
        title: `🛰️ Salvaged ${d.name} — +${ECONOMY.creditsPerDerelict} cr, +${ECONOMY.dataPerDerelict} data`,
        log: `Salvaged ${d.name} — +${ECONOMY.creditsPerDerelict} cr, +${ECONOMY.dataPerDerelict} data.`,
      });
    }
  }
}
