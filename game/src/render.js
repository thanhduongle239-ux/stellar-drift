// render.js — everything the eye sees: nebula, planets, ship, scan, particles.
// One file, one job: drawing the sector, frame by frame.

import { SKY } from './config.js';

let nebulaCanvas = null;

function buildNebula(w, h) {
  nebulaCanvas = document.createElement('canvas');
  nebulaCanvas.width = w; nebulaCanvas.height = h;
  const c = nebulaCanvas.getContext('2d');
  c.fillStyle = '#04060f';
  c.fillRect(0, 0, w, h);
  for (const n of SKY.nebulae) {
    const g = c.createRadialGradient(n.x * w, n.y * h, 0, n.x * w, n.y * h, n.r * Math.max(w, h));
    g.addColorStop(0, n.color);
    g.addColorStop(1, 'rgba(4, 6, 15, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}

export function cameraFor(ship, viewW, viewH, worldSize) {
  let x = ship.x - viewW / 2;
  let y = ship.y - viewH / 2;
  x = Math.max(0, Math.min(worldSize - viewW, x));
  y = Math.max(0, Math.min(worldSize - viewH, y));
  // When the view is larger than the world, centre it.
  if (worldSize < viewW) x = (worldSize - viewW) / 2;
  if (worldSize < viewH) y = (worldSize - viewH) / 2;
  return { x, y };
}

export function render(ctx, state, time) {
  const { ship, world } = state;
  const w = ctx.canvas.width, h = ctx.canvas.height;
  if (!nebulaCanvas) buildNebula(w, h);
  ctx.drawImage(nebulaCanvas, 0, 0);
  const cam = cameraFor(ship, w, h, world.size);
  state.camera = cam;
  drawStars(ctx, world, cam, w, h, time);
  drawSun(ctx, world.sun, cam);
  for (const p of world.planets) drawPlanet(ctx, p, cam, time);
  for (const d of world.derelicts) drawDerelict(ctx, d, cam, time);
  for (const r of world.relics) drawRelic(ctx, r, cam, time);
  for (const a of world.asteroids) drawAsteroid(ctx, a, cam);
  drawStation(ctx, world.station, cam, time);
  drawParticles(ctx, state, cam);
  drawScanRing(ctx, state, cam);
  drawWaypoint(ctx, state, cam);
  drawShip(ctx, ship, cam, time);
  drawEdgeHint(ctx, state, cam, w, h);
}

function drawStars(ctx, world, cam, w, h, time) {
  for (const s of world.stars) {
    const par = 0.25 + s.layer * 0.25;   // parallax: far layers move less
    let sx = (s.x - cam.x * par) % w;
    let sy = (s.y - cam.y * par) % h;
    if (sx < 0) sx += w;
    if (sy < 0) sy += h;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + s.tw);
    ctx.globalAlpha = twinkle * (0.5 + s.layer * 0.2);
    ctx.fillStyle = s.layer === 2 ? '#cfe4ff' : '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, s.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSun(ctx, sun, cam) {
  const x = sun.x - cam.x, y = sun.y - cam.y;
  const glow = ctx.createRadialGradient(x, y, sun.r * 0.2, x, y, sun.r * 2.2);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(0.4, 'rgba(255, 150, 60, 0.18)');
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, sun.r * 2.2, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(x - sun.r * 0.25, y - sun.r * 0.25, 10, x, y, sun.r);
  body.addColorStop(0, '#fff7d6');
  body.addColorStop(0.6, '#ffd166');
  body.addColorStop(1, '#ff7b2f');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(x, y, sun.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, sun.r + 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = '600 15px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VEIL STAR', x, y + sun.r + 26);
}

function drawPlanet(ctx, p, cam, time) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (x < -p.r * 3 || x > ctx.canvas.width + p.r * 3 || y < -p.r * 3 || y > ctx.canvas.height + p.r * 3) return;
  // Atmosphere glow.
  const glow = ctx.createRadialGradient(x, y, p.r * 0.8, x, y, p.r * 1.6);
  glow.addColorStop(0, hexA(p.accent, 0.28));
  glow.addColorStop(1, hexA(p.accent, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, p.r * 1.6, 0, Math.PI * 2); ctx.fill();
  // Body.
  const body = ctx.createRadialGradient(x - p.r * 0.35, y - p.r * 0.4, p.r * 0.1, x, y, p.r);
  body.addColorStop(0, p.base);
  body.addColorStop(1, p.deep);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
  // Surface detail, clipped to the disc.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.clip();
  if (p.kind === 'Gas Giant') drawGasBands(ctx, p, x, y, time);
  else drawCraters(ctx, p, x, y);
  drawClouds(ctx, p, x, y, time);
  // Terminator: the night side.
  const shade = ctx.createLinearGradient(x - p.r, y - p.r, x + p.r, y + p.r);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,10,0.42)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2);
  ctx.restore();
  if (p.ringed) drawRing(ctx, p, x, y);
  // Rim light.
  ctx.strokeStyle = hexA(p.accent, 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.stroke();
  // Label: name always, "UNCHARTED" until scanned.
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.charted ? p.name : `${p.name} ?`, x, y + p.r + 22);
  ctx.fillStyle = p.charted ? '#7dffb0' : '#ffb347';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillText(p.charted ? '✓ CHARTED' : 'UNCHARTED — scan with E', x, y + p.r + 40);
}

function drawGasBands(ctx, p, x, y, time) {
  for (let i = 0; i < 6; i++) {
    const by = y - p.r + ((i + 0.5) / 6) * p.r * 2;
    ctx.fillStyle = i % 2 === 0 ? hexA(p.accent, 0.16) : hexA(p.deep, 0.35);
    ctx.beginPath();
    ctx.ellipse(x, by, p.r * 0.98, p.r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great storm: one oval spot that slowly drifts.
  const sx = x + Math.sin(time * 0.12 + p.bandSeed * 9) * p.r * 0.3;
  ctx.fillStyle = hexA(p.accent, 0.35);
  ctx.beginPath(); ctx.ellipse(sx, y + p.r * 0.25, p.r * 0.22, p.r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
}

function drawCraters(ctx, p, x, y) {
  for (const c of p.craters) {
    const cx = x + Math.cos(c.a) * c.d * p.r;
    const cy = y + Math.sin(c.a) * c.d * p.r;
    ctx.fillStyle = hexA(p.deep, 0.5);
    ctx.beginPath(); ctx.arc(cx, cy, c.r * p.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hexA(p.accent, 0.25);
    ctx.beginPath(); ctx.arc(cx - c.r * p.r * 0.25, cy - c.r * p.r * 0.25, c.r * p.r * 0.7, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClouds(ctx, p, x, y, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (const c of p.clouds) {
    const drift = time * 0.05 * (c.a > Math.PI ? 1 : -1);
    const cx = x + Math.cos(c.a + drift * 0.2) * c.d * p.r;
    const cy = y + Math.sin(c.a) * c.d * p.r;
    ctx.beginPath(); ctx.ellipse(cx, cy, c.r * p.r, c.r * p.r * 0.45, c.a, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRing(ctx, p, x, y) {
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.55, p.r * 0.42, -0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.8, p.r * 0.5, -0.35, 0, Math.PI * 2); ctx.stroke();
}

function drawAsteroid(ctx, a, cam) {
  const x = a.x - cam.x, y = a.y - cam.y;
  if (x < -60 || x > ctx.canvas.width + 60 || y < -60 || y > ctx.canvas.height + 60) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a.rot);
  ctx.beginPath();
  a.verts.forEach((v, i) => {
    const px = Math.cos(v.a) * v.d * a.r;
    const py = Math.sin(v.a) * v.d * a.r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = a.crystal ? '#7a5fd0' : '#8a6f52';
  ctx.fill();
  ctx.strokeStyle = a.crystal ? '#c9a8ff' : '#5e4a35';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Craters or crystal glints.
  ctx.fillStyle = a.crystal ? '#e6d9ff' : '#5e4a35';
  ctx.beginPath(); ctx.arc(-a.r * 0.25, -a.r * 0.15, a.r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(a.r * 0.3, a.r * 0.25, a.r * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (a.amount <= 0) return;
  ctx.fillStyle = a.crystal ? '#c9a8ff' : '#ffd166';
  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(a.crystal ? '◆ XTAL' : '⛏ ORE', x, y + a.r + 16);
}

function drawDerelict(ctx, d, cam, time) {
  if (d.salvaged) return;
  const x = d.x - cam.x, y = d.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.3) * 0.08);
  ctx.strokeStyle = '#9fb4d8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
  ctx.fillStyle = '#5a6d8f';
  ctx.fillRect(-14, -7, 28, 14);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(16, 0, 3 + Math.sin(time * 3) * 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#a8c4e8';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(d.name, x, y + 30);
  ctx.fillStyle = '#7dffb0';
  ctx.fillText('fly close to salvage', x, y + 46);
}

function drawRelic(ctx, r, cam, time) {
  if (r.found) return;
  const x = r.x - cam.x, y = r.y - cam.y;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 46 + pulse * 14);
  glow.addColorStop(0, `rgba(255, 209, 102, ${0.5 + pulse * 0.3})`);
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 60, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.4);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-11, -11, 22, 22);
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏺 RELIC', x, y + 42);
}

function drawStation(ctx, station, cam, time) {
  const x = station.x - cam.x, y = station.y - cam.y;
  const spin = time * 0.15;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 130);
  glow.addColorStop(0, 'rgba(77, 227, 194, 0.25)');
  glow.addColorStop(1, 'rgba(77, 227, 194, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 130, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.strokeStyle = '#4de3c2';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.fillStyle = '#2a4d6e';
    ctx.fillRect(Math.cos(a) * 52 - 12, Math.sin(a) * 52 - 7, 24, 14);
  }
  ctx.restore();
  ctx.fillStyle = '#e8f6ff';
  ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff6b81';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HELIOS GATE', x, y + 78);
  ctx.fillStyle = '#4de3c2';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillText('dock with E', x, y + 96);
}

function drawShip(ctx, ship, cam, time) {
  const x = ship.x - cam.x, y = ship.y - cam.y;
  // Exhaust trail.
  for (const t of ship.trail) {
    const a = Math.max(0, t.life / 0.6);
    ctx.fillStyle = `rgba(255, 170, 60, ${a * 0.55})`;
    ctx.beginPath(); ctx.arc(t.x - cam.x, t.y - cam.y, 3 + a * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(0, 12, 0, 12 + flick + 12);
    flame.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    flame.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(0, 12 + flick + 10); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill();
  }
  // The Meridian: a dart hull with swept wings, teal canopy.
  ctx.fillStyle = '#e8f2ff';
  ctx.beginPath();
  ctx.moveTo(0, -20); ctx.lineTo(7, 8); ctx.lineTo(16, 14); ctx.lineTo(5, 12); ctx.lineTo(0, 8); ctx.lineTo(-5, 12); ctx.lineTo(-16, 14); ctx.lineTo(-7, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4de3c2';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#2dd4ff';
  ctx.beginPath(); ctx.ellipse(0, -6, 3.4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Low-fuel warning ring.
  if (ship.fuel < 25) {
    ctx.strokeStyle = `rgba(255, 90, 90, ${0.4 + 0.4 * Math.sin(time * 6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawScanRing(ctx, state, cam) {
  const scan = state.scan;
  if (!scan.active) return;
  const x = state.ship.x - cam.x, y = state.ship.y - cam.y;
  ctx.strokeStyle = `rgba(77, 227, 194, ${Math.max(0, 1 - scan.radius / scan.maxRadius)})`;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, scan.radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(77, 227, 194, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, scan.radius * 0.7, 0, Math.PI * 2); ctx.stroke();
}

function drawParticles(ctx, state, cam) {
  for (const p of state.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color.replace('A', a.toFixed(2));
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.size * a + 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWaypoint(ctx, state, cam) {
  const wp = state.input.waypoint;
  if (!wp) return;
  const x = wp.x - cam.x, y = wp.y - cam.y;
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 18); ctx.stroke();
}

function drawEdgeHint(ctx, state, cam, w, h) {
  // Off-screen arrows toward the nearest uncharted planet, so the map always rewards going further.
  const ship = state.ship;
  for (const p of state.world.planets) {
    if (p.charted) continue;
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x > -40 && x < w + 40 && y > -40 && y < h + 40) continue;
    const cx = Math.max(30, Math.min(w - 30, x));
    const cy = Math.max(30, Math.min(h - 30, y));
    const a = Math.atan2(y - cy, x - cx);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = hexA(p.accent, 0.85);
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -7); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

export function drawMinimap(canvas, state) {
  const ctx = canvas.getContext('2d');
  const s = canvas.width;
  const scale = s / state.world.size;
  ctx.clearRect(0, 0, s, s);
  ctx.fillStyle = 'rgba(4, 8, 20, 0.9)';
  ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120, 180, 255, 0.35)';
  ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2); ctx.stroke();
  // Sun.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(state.world.sun.x * scale, state.world.sun.y * scale, 5, 0, Math.PI * 2); ctx.fill();
  for (const p of state.world.planets) {
    ctx.fillStyle = p.charted ? p.base : '#5a6d8f';
    ctx.beginPath(); ctx.arc(p.x * scale, p.y * scale, p.charted ? 4 : 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4de3c2';
  ctx.fillRect(state.world.station.x * scale - 3, state.world.station.y * scale - 3, 6, 6);
  for (const r of state.world.relics) {
    if (r.found) continue;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(r.x * scale, r.y * scale, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // The ship: a white triangle that always reads.
  const sh = state.ship;
  ctx.save();
  ctx.translate(sh.x * scale, sh.y * scale);
  ctx.rotate(sh.angle + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Viewport rectangle.
  if (state.camera && state.viewW) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.strokeRect(state.camera.x * scale, state.camera.y * scale, state.viewW * scale, state.viewH * scale);
  }
}

// '#rrggbb' + alpha -> 'rgba(r,g,b,a)'.
export function hexA(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
