// input.js — keyboard and mouse: thrust, steering, waypoint clicks, autopilot.
// One file, one job: reading the player's hands.

export function createInput() {
  return {
    thrust: false, left: false, right: false, brake: false, laser: false,
    autopilot: false,
    waypoint: null,        // {x, y} in world coordinates, or null
    mouse: { x: 0, y: 0 },
    pressedScan: false,    // edge-triggered: true for one frame after E
    pressedDock: false,
  };
}

export function bindInput(input, canvas, toWorld) {
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys[e.code] = true;
    syncKeys(input, keys);
    if (e.code === 'KeyE') input.pressedScan = true;
    if (e.code === 'KeyT') input.autopilot = !input.autopilot;
    if (e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    syncKeys(input, keys);
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
    input.waypoint = toWorld(input.mouse.x, input.mouse.y);
    input.autopilot = false;
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    syncKeys(input, keys);
  });
}

function syncKeys(input, keys) {
  input.thrust = !!(keys.KeyW || keys.ArrowUp);
  input.left = !!(keys.KeyA || keys.ArrowLeft);
  input.right = !!(keys.KeyD || keys.ArrowRight);
  input.brake = !!keys.KeyS;
  input.laser = !!keys.Space;
}

export function consumeScanPress(input) {
  const p = input.pressedScan;
  input.pressedScan = false;
  return p;
}

// Autopilot: steer toward the waypoint and burn when roughly aligned.
export function autopilotSteer(input, ship, dt) {
  if (!input.waypoint) return;
  const dx = input.waypoint.x - ship.x;
  const dy = input.waypoint.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 40) { input.waypoint = null; input.autopilot = false; return; }
  const target = Math.atan2(dy, dx);
  let diff = target - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  input.left = diff < -0.12;
  input.right = diff > 0.12;
  input.thrust = Math.abs(diff) < 0.6 && dist > 120;
  input.brake = dist < 200 && Math.hypot(ship.vx, ship.vy) > 120;
}
