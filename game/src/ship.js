// ship.js — the SS Meridian: thrust, steering, drift, fuel and hull.
// One file, one job: how the ship moves and what it costs.

import { SHIP } from './config.js';

export function createShip() {
  return {
    x: SHIP.startX, y: SHIP.startY,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,   // nose up at launch
    fuel: SHIP.fuelMax, fuelMax: SHIP.fuelMax,
    hull: SHIP.hullMax, hullMax: SHIP.hullMax,
    thrusting: false,
    trail: [],             // exhaust trail points, newest last
    invulnerable: 0,       // seconds of grace after a collision
  };
}

export function upgradeLevel(state, id) {
  return state.upgrades[id] || 0;
}

export function thrustPower(state) {
  return SHIP.thrust * (1 + 0.25 * upgradeLevel(state, 'engine'));
}

export function maxFuel(state) {
  return SHIP.fuelMax + 50 * upgradeLevel(state, 'tank');
}

export function maxHull(state) {
  return SHIP.hullMax + 40 * upgradeLevel(state, 'shield');
}

export function updateShip(ship, input, dt, state) {
  const power = thrustPower(state);
  ship.thrusting = false;
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * power * dt;
    ship.vy += Math.sin(ship.angle) * power * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
    ship.thrusting = true;
  }
  if (input.left) ship.angle -= SHIP.turn * dt;
  if (input.right) ship.angle += SHIP.turn * dt;
  if (input.brake) {
    const damp = Math.max(0, 1 - SHIP.brake * dt);
    ship.vx *= damp; ship.vy *= damp;
  }
  // Drift: velocity decays slowly, so the ship keeps gliding after a burn.
  const drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag; ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The sector has edges: bounce softly off the void.
  const m = 60;
  if (ship.x < m) { ship.x = m; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.y < m) { ship.y = m; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.x > state.world.size - m) { ship.x = state.world.size - m; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y > state.world.size - m) { ship.y = state.world.size - m; ship.vy = -Math.abs(ship.vy) * 0.5; }
  if (ship.invulnerable > 0) ship.invulnerable -= dt;

  // Exhaust trail: keep the last 26 points, one per frame-ish.
  if (ship.thrusting) {
    const tx = ship.x - Math.cos(ship.angle) * 16;
    const ty = ship.y - Math.sin(ship.angle) * 16;
    ship.trail.push({ x: tx, y: ty, life: 0.6 });
  }
  for (const t of ship.trail) t.life -= dt;
  ship.trail = ship.trail.filter((t) => t.life > 0).slice(-26);
}

export function damageShip(ship, amount) {
  if (ship.invulnerable > 0) return false;
  ship.hull = Math.max(0, ship.hull - amount);
  ship.invulnerable = 1.2;
  return true;
}

export function outOfFuel(ship) {
  return ship.fuel <= 0;
}
