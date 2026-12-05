// main.js — the game loop: state, collisions, mining, docking, winning.
// One file, one job: running Starfall Frontier from launch to sector charted.

import { SHIP, ECONOMY, WORLD } from './config.js';
import { buildWorld, nearestPlanet, nearestAsteroid, planetsCharted, relicsFound } from './world.js';
import { createShip, updateShip, damageShip, maxFuel, maxHull, outOfFuel } from './ship.js';
import { createScan, startScan, updateScan, checkRelics, checkDerelicts } from './scan.js';
import { render, drawMinimap } from './render.js';
import { createInput, bindInput, consumeScanPress, autopilotSteer } from './input.js';
import { createAudio, ensureAudio, playScan, playDiscover, playMine, playDock, playBuy, playThud, playWin, toggleMute } from './audio.js';
import { updateHud, addLog, showToast, showPlanetCard, openStation, closeStation, showVictory, hideOverlays } from './hud.js';
import { stageShot, spawnBurst } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap');
const params = new URLSearchParams(location.search);

function newState() {
  const world = buildWorld();
  return {
    world,
    ship: createShip(),
    scan: createScan(),
    input: createInput(),
    audio: createAudio(),
    particles: [],
    laser: null,
    camera: { x: 0, y: 0 },
    viewW: canvas.width, viewH: canvas.height,
    credits: ECONOMY.startCredits,
    ore: 0, crystal: 0, data: 0,
    upgrades: {},
    elapsed: 0,
    chartedCount: 0, relicCount: 0,
    mode: 'title',        // title | play | docked | won | lost
    paused: false,
    startedAt: 0,
    rescueOffered: false,
  };
}

let state = newState();
let lastTime = performance.now();

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  state.viewW = canvas.width;
  state.viewH = canvas.height;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

bindInput(state.input, canvas, (sx, sy) => ({
  x: sx + state.camera.x,
  y: sy + state.camera.y,
}));

document.getElementById('btnLaunch').addEventListener('click', launch);
document.getElementById('btnAgain').addEventListener('click', () => location.reload());
document.getElementById('btnUndock').addEventListener('click', undock);
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyP') state.paused = !state.paused;
  if (e.code === 'KeyM') toggleMute(state.audio);
});

function launch() {
  ensureAudio(state.audio);
  hideOverlays();
  state.mode = 'play';
  state.startedAt = performance.now();
  addLog(state, 'Launched from <b>Helios Gate</b>. Chart 7 planets, recover 3 relics.');
  showToast('🛰️ Survey launched — scan planets with E', 4000);
}

// ---- the discovery callback: one place where good news lands ----
function onDiscover(ev) {
  playDiscover(state.audio);
  showToast(ev.title);
  addLog(state, ev.log);
  if (ev.kind === 'planet') showPlanetCard(ev.planet);
  if (state.chartedCount >= 7 && state.relicCount >= 3) winGame();
}

function winGame() {
  if (state.mode === 'won') return;
  state.mode = 'won';
  playWin(state.audio);
  showVictory(state);
  addLog(state, '<b>★ SECTOR CHARTED ★</b> — all 7 planets and 3 relics. The Veil is ours.');
}

function offerRescue() {
  if (state.rescueOffered) return;
  state.rescueOffered = true;
  if (state.credits >= ECONOMY.rescueCost) {
    state.credits -= ECONOMY.rescueCost;
    state.ship.x = state.world.station.x + 120;
    state.ship.y = state.world.station.y;
    state.ship.vx = 0; state.ship.vy = 0;
    state.ship.fuel = 30;
    state.rescueOffered = false;
    showToast(`🆘 Rescue tow to Helios Gate — ${ECONOMY.rescueCost} cr`, 5000);
    addLog(state, `Out of fuel — rescue tow to Helios Gate, −${ECONOMY.rescueCost} cr.`);
  } else {
    showToast('🆘 OUT OF FUEL — drift home or restart (R)', 6000);
    addLog(state, 'Out of fuel and too broke for a tow. Drift, pilot.');
  }
}

// ---- docking and the station economy ----
function tryDock() {
  const d = Math.hypot(state.ship.x - state.world.station.x, state.ship.y - state.world.station.y);
  if (d > 130) return;
  state.mode = 'docked';
  playDock(state.audio);
  state.ship.vx = 0; state.ship.vy = 0;
  openStation(state, buyUpgrade, sellCargo, refuel, repair, undock);
  addLog(state, 'Docked at <b>Helios Gate</b>.');
}

function undock() {
  closeStation();
  state.mode = 'play';
  state.ship.x = state.world.station.x + 120;
  state.ship.y = state.world.station.y;
}

function buyUpgrade(u) {
  const level = state.upgrades[u.id] || 0;
  if (level >= 3 || state.credits < u.cost) return;
  state.credits -= u.cost;
  state.upgrades[u.id] = level + 1;
  if (u.id === 'shield') state.ship.hullMax = maxHull(state);
  if (u.id === 'tank') state.ship.fuelMax = maxFuel(state);
  playBuy(state.audio);
  addLog(state, `Bought <b>${u.name}</b> level ${level + 1}.`);
}

function sellCargo() {
  const gain = state.ore * ECONOMY.orePrice + state.crystal * ECONOMY.crystalPrice;
  if (gain <= 0) return;
  state.credits += gain;
  addLog(state, `Sold cargo for <b>+${gain} cr</b>.`);
  state.ore = 0; state.crystal = 0;
  playBuy(state.audio);
}

function refuel() {
  if (state.credits < ECONOMY.refuelCost) return;
  state.credits -= ECONOMY.refuelCost;
  state.ship.fuel = maxFuel(state);
  playBuy(state.audio);
  addLog(state, 'Tanks refuelled.');
}

function repair() {
  if (state.credits < ECONOMY.repairCost) return;
  state.credits -= ECONOMY.repairCost;
  state.ship.hull = maxHull(state);
  playBuy(state.audio);
  addLog(state, 'Hull repaired.');
}

// ---- mining: hold Space near a rock, the laser does the rest ----
function updateMining(dt) {
  if (state.stagedLaser) return;   // screenshot staging holds the beam still
  const input = state.input;
  const ship = state.ship;
  if (!input.laser) { state.laser = null; return; }
  const rock = nearestAsteroid(state.world, ship.x, ship.y, SHIP.laserRange);
  if (!rock) { state.laser = null; return; }
  state.laser = { x: rock.x, y: rock.y, until: performance.now() / 1000 + 0.08 };
  const rate = SHIP.laserRate * (1 + 0.4 * (state.upgrades.laser || 0));
  const gained = rate * dt;
  rock._acc = (rock._acc || 0) + gained;
  if (rock._acc >= 1 && rock.amount > 0) {
    const take = Math.min(Math.floor(rock._acc), rock.amount);
    rock._acc -= take;
    rock.amount -= take;
    if (rock.crystal) { state.crystal += take; showToast(`💎 +${take} Xenocrystal`, 1200); }
    else { state.ore += take; showToast(`⛏️ +${take} Titanium`, 1200); }
    spawnBurst(state, rock.x, rock.y, 5);
    playMine(state.audio);
  }
  if (rock.amount <= 0) {
    addLog(state, rock.crystal ? 'Crystal asteroid depleted.' : 'Titanium asteroid depleted.');
  }
}

// ---- collisions: planets and rocks hurt, the sun hurts more ----
function updateCollisions() {
  const ship = state.ship;
  for (const p of state.world.planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d < p.r + 18) {
      if (damageShip(ship, 12)) {
        playThud(state.audio);
        showToast('💥 Hull impact! Steer clear of planets.', 2500);
        ship.vx *= -0.4; ship.vy *= -0.4;
      }
    }
  }
  for (const a of state.world.asteroids) {
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    if (d < a.r + 14) {
      if (damageShip(ship, 8)) {
        playThud(state.audio);
        showToast('💥 Asteroid strike! −8 hull.', 2000);
        ship.vx *= -0.5; ship.vy *= -0.5;
      }
    }
  }
  const sun = state.world.sun;
  if (Math.hypot(sun.x - ship.x, sun.y - ship.y) < sun.r + 40) {
    if (damageShip(ship, 20)) {
      playThud(state.audio);
      showToast('☀️ Too close to the Veil Star!', 2500);
    }
  }
  if (ship.hull <= 0) {
    state.mode = 'lost';
    showToast('💥 The Meridian is lost. Press R to fly again.', 6000);
    addLog(state, '<b>Ship lost.</b> The sector keeps its secrets — for now.');
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.96; p.vy *= 0.96;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function drawLaser() {
  if (!state.laser) return;
  const cam = state.camera;
  const x1 = state.ship.x - cam.x, y1 = state.ship.y - cam.y;
  const x2 = state.laser.x - cam.x, y2 = state.laser.y - cam.y;
  ctx.strokeStyle = 'rgba(255, 90, 90, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 120, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// ---- the loop ----
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (state.mode === 'play' && !state.paused) {
    state.elapsed += dt;
    const input = state.input;
    if (input.autopilot) autopilotSteer(input, state.ship, dt);
    updateShip(state.ship, input, dt, state);
    if (consumeScanPress(input)) {
      const nearStation = Math.hypot(state.ship.x - state.world.station.x, state.ship.y - state.world.station.y) <= 130;
      if (nearStation) tryDock();
      else if (startScan(state)) playScan(state.audio);
    }
    updateScan(state, dt, onDiscover);
    checkRelics(state, onDiscover);
    checkDerelicts(state, onDiscover);
    updateMining(dt);
    updateCollisions();
    updateParticles(dt);
    if (outOfFuel(state.ship)) offerRescue();
    if (state.mode === 'play') updateHud(state);
    // Screenshot staging: hold the ship still with its engine lit.
    if (state.holdPosition) {
      const sh = state.ship;
      sh.thrusting = true;
      sh.trail.push({ x: sh.x - Math.cos(sh.angle) * 16, y: sh.y - Math.sin(sh.angle) * 16, life: 0.6 });
    }
  }

  render(ctx, state, time);
  drawLaser();
  if (state.mode === 'play' || state.mode === 'docked') drawMinimap(minimap, state);
}

// ---- screenshot staging + self-test (driven by the URL, off by default) ----
const shot = params.get('shot');
if (shot) {
  hideOverlays();
  state.mode = 'play';
  stageShot(state, shot);
  if (shot === 'station') {
    state.mode = 'docked';
    openStation(state, buyUpgrade, sellCargo, refuel, repair, undock);
  }
  if (shot === 'victory') showVictory(state);
  updateHud(state);
}

if (params.get('selftest') === '1') {
  const results = runSelfTest();
  document.getElementById('selftest').textContent = results.join(' | ');
}

function runSelfTest() {
  const out = [];
  const w = state.world;
  out.push(w.planets.length === 7 ? 'planets:7 OK' : `planets:${w.planets.length} FAIL`);
  out.push(w.asteroids.length === 80 ? 'asteroids:80 OK' : `asteroids:${w.asteroids.length} FAIL`);
  out.push(w.relics.length === 3 ? 'relics:3 OK' : 'relics FAIL');
  const before = state.ship.vx;
  state.input.thrust = true;
  state.ship.angle = 0;
  updateShip(state.ship, state.input, 0.5, state);
  state.input.thrust = false;
  out.push(state.ship.vx > before ? 'thrust OK' : 'thrust FAIL');
  out.push(state.ship.fuel < 100 ? 'fuel-burn OK' : 'fuel-burn FAIL');
  const p = w.planets[0];
  state.ship.x = p.x + 100; state.ship.y = p.y;
  startScan(state);
  updateScan(state, 2, () => {});
  out.push(p.charted ? 'scan-chart OK' : 'scan-chart FAIL');
  out.push(planetsCharted(w) >= 1 ? 'charted-count OK' : 'charted-count FAIL');
  out.push(relicsFound(w) === 0 ? 'relics-zero OK' : 'relics-zero FAIL');
  out.push(document.querySelectorAll('#topbar b').length >= 5 ? 'hud OK' : 'hud FAIL');
  return out;
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && state.mode === 'lost') location.reload();
});

requestAnimationFrame(frame);
