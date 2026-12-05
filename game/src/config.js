// config.js — every tunable number and every named place in the Veil Sector.
// One file, one job: the fiction and the balance live here, nowhere else.

export const WORLD = {
  size: 6400,            // the sector is a 6400 x 6400 square of space
  sunX: 3200, sunY: 3200,
  sunRadius: 260,
};

export const SHIP = {
  startX: 3200, startY: 4300,
  thrust: 260,           // px/s^2 of acceleration
  turn: 3.4,             // rad/s
  drag: 0.35,            // gentle drift: velocity decays slowly, so thrust shows
  brake: 2.2,            // velocity damping per second while braking
  maxSpeed: 420,
  fuelBurn: 2.6,         // fuel per second of full thrust
  fuelMax: 100,
  hullMax: 100,
  laserRange: 320,
  laserRate: 5,          // ore per second of mining
  scanRange: 520,        // base scan reach in px
  scanCooldown: 6,       // seconds between scans
};

export const ECONOMY = {
  startCredits: 340,
  orePrice: 6,           // credits per unit of titanium
  crystalPrice: 25,      // credits per xenocrystal
  refuelCost: 20,
  repairCost: 15,
  rescueCost: 80,        // tow back to Helios Gate when fuel hits zero far out
  dataPerPlanet: 10,
  dataPerRelic: 15,
  dataPerDerelict: 5,
  creditsPerDerelict: 60,
};

// Seven worlds, each a distinct kind of place with its own palette and story.
export const PLANETS = [
  { id: 'thalassa', name: 'Thalassa', kind: 'Ocean World', x: 2350, y: 2500, r: 92,
    base: '#1d7fb8', deep: '#0b3d66', accent: '#7fe3ff',
    desc: 'Endless teal oceans under a thin sky. Helium-3 shimmers in the upper atmosphere — a fuel goldmine.' },
  { id: 'emberfall', name: 'Emberfall', kind: 'Volcanic World', x: 4300, y: 2100, r: 78,
    base: '#c94b2a', deep: '#5e1a08', accent: '#ffb347',
    desc: 'Rivers of lava crack a black basalt crust. The ground itself glows — and something old sleeps under the ash.' },
  { id: 'verdantis', name: 'Verdantis', kind: 'Jungle World', x: 1900, y: 3900, r: 84,
    base: '#2fae6e', deep: '#0d4d2e', accent: '#a8ff7a',
    desc: 'A single green canopy covers the whole planet. Spore clouds rise like weather, and the forests sing at dusk.' },
  { id: 'rustvale', name: 'Rustvale', kind: 'Desert World', x: 4800, y: 3600, r: 70,
    base: '#d08a4a', deep: '#7a4a1e', accent: '#ffe1a8',
    desc: 'Dune seas the colour of old copper. Buried cities show on the long-range scan — someone lived here once.' },
  { id: 'zephyra', name: 'Zephyra', kind: 'Gas Giant', x: 3900, y: 4700, r: 128,
    base: '#e8b06a', deep: '#8a5a2e', accent: '#fff3d6', ringed: true,
    desc: 'A banded giant with a ring of captured ice. Its storms are wider than whole continents.' },
  { id: 'glaciem', name: 'Glaciem', kind: 'Ice World', x: 1500, y: 1900, r: 66,
    base: '#bfe6f5', deep: '#4a7d9e', accent: '#ffffff',
    desc: 'Frozen seas under a pale aurora. Beneath the ice, the sonar hears hollow spaces — and movement.' },
  { id: 'umbra', name: 'Umbra', kind: 'Dark World', x: 5200, y: 1500, r: 74,
    base: '#5a4a8a', deep: '#1c1440', accent: '#c9a8ff',
    desc: 'A tidally locked world of permanent twilight. The dark side has lights that answer your scan.' },
];

// Five upgrades sold at Helios Gate, three levels each.
export const UPGRADES = [
  { id: 'engine', name: 'Ion Engine', desc: '+25% thrust per level', cost: 60 },
  { id: 'shield', name: 'Ablative Shield', desc: '+40 max hull per level', cost: 50 },
  { id: 'scanner', name: 'Deep Scanner', desc: '+90 scan range per level', cost: 50 },
  { id: 'laser', name: 'Pulse Laser', desc: '+40% mining rate per level', cost: 70 },
  { id: 'tank', name: 'Fuel Tank', desc: '+50 max fuel per level', cost: 40 },
];

export const DERELICTS = [
  { id: 'kestrel', name: 'Derelict "Kestrel"', x: 2900, y: 3100 },
  { id: 'meridian2', name: 'Derelict "Wayfarer"', x: 4600, y: 2700 },
  { id: 'halcyon', name: 'Derelict "Halcyon"', x: 2200, y: 4800 },
];

export const RELICS = [
  { id: 'relic1', name: 'Relic of the First Cartographers', x: 1100, y: 3000 },
  { id: 'relic2', name: 'Relic of the Silent Choir', x: 5600, y: 4200 },
  { id: 'relic3', name: 'Relic of the Long Night', x: 3300, y: 900 },
];

// Palette for the nebula wash and the starfield.
export const SKY = {
  nebulae: [
    { x: 0.18, y: 0.22, r: 0.42, color: 'rgba(64, 40, 120, 0.55)' },
    { x: 0.82, y: 0.30, r: 0.38, color: 'rgba(16, 90, 110, 0.5)' },
    { x: 0.55, y: 0.85, r: 0.46, color: 'rgba(120, 40, 70, 0.45)' },
    { x: 0.30, y: 0.70, r: 0.30, color: 'rgba(30, 60, 140, 0.4)' },
  ],
};
