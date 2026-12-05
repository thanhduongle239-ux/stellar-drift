// hud.js — the interface around the canvas: resources, log, cards, station shop.
// One file, one job: talking to the player through the DOM.

import { ECONOMY, UPGRADES } from './config.js';
import { maxFuel, maxHull } from './ship.js';

const $ = (id) => document.getElementById(id);

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function updateHud(state) {
  const ship = state.ship;
  $('hullFill').style.width = `${(ship.hull / maxHull(state)) * 100}%`;
  $('hullNum').textContent = `${Math.ceil(ship.hull)}/${maxHull(state)}`;
  $('fuelFill').style.width = `${(ship.fuel / maxFuel(state)) * 100}%`;
  $('fuelNum').textContent = `${Math.ceil(ship.fuel)}/${maxFuel(state)}`;
  $('credits').textContent = state.credits;
  $('ore').textContent = state.ore;
  $('crystal').textContent = state.crystal;
  $('data').textContent = state.data;
  $('relics').textContent = `${state.relicCount}/3`;
  $('charted').textContent = `${state.chartedCount} / 7`;
  $('relicObj').textContent = `${state.relicCount} / 3`;
  $('clock').textContent = formatClock(state.elapsed);
}

export function addLog(state, html) {
  const box = $('logEntries');
  const div = document.createElement('div');
  div.innerHTML = `<span class="t">T+${formatClock(state.elapsed)}</span>${html}`;
  box.prepend(div);
  while (box.children.length > 7) box.removeChild(box.lastChild);
}

let toastTimer = null;
export function showToast(text, ms) {
  const el = $('toast');
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, ms || 3200);
}

export function showPlanetCard(planet) {
  $('pcKind').textContent = `${planet.kind} · CHARTED ✓`;
  $('pcName').textContent = planet.name;
  $('pcDesc').textContent = planet.desc;
  $('pcSurvey').style.width = '100%';
  $('pcDone').textContent = `✓ Survey complete — +${ECONOMY.dataPerPlanet} data`;
  $('planetCard').style.display = 'block';
  clearTimeout(showPlanetCard._t);
  showPlanetCard._t = setTimeout(() => { $('planetCard').style.display = 'none'; }, 6000);
}

export function openStation(state, onBuy, onSell, onFuel, onRepair, onUndock) {
  refreshStation(state);
  $('station').style.display = 'block';
  $('btnSell').onclick = () => { onSell(); refreshStation(state); };
  $('btnFuel').onclick = () => { onFuel(); refreshStation(state); };
  $('btnRepair').onclick = () => { onRepair(); refreshStation(state); };
  $('btnUndock').onclick = onUndock;
  const box = $('upgrades');
  box.innerHTML = '';
  for (const u of UPGRADES) {
    const level = state.upgrades[u.id] || 0;
    const row = document.createElement('div');
    row.className = 'upg';
    row.innerHTML = `<div><div class="nm">${u.name} <span class="pips">${'●'.repeat(level)}${'○'.repeat(3 - level)}</span></div><div class="ds">${u.desc}</div></div>`;
    const btn = document.createElement('button');
    btn.textContent = level >= 3 ? 'MAXED' : `BUY — ${u.cost} cr`;
    btn.disabled = level >= 3 || state.credits < u.cost;
    btn.onclick = () => { onBuy(u); refreshStation(state); };
    row.appendChild(btn);
    box.appendChild(row);
  }
}

export function refreshStation(state) {
  $('stCredits').textContent = state.credits;
  $('stOre').textContent = state.ore;
  $('stCrystal').textContent = state.crystal;
  $('stData').textContent = state.data;
  const sellBtn = $('btnSell');
  sellBtn.disabled = state.ore === 0 && state.crystal === 0;
  $('btnFuel').disabled = state.credits < ECONOMY.refuelCost || state.ship.fuel >= maxFuel(state);
  $('btnRepair').disabled = state.credits < ECONOMY.repairCost || state.ship.hull >= maxHull(state);
  // Rebuild upgrade buttons so affordability stays honest.
  const box = $('upgrades');
  if (box.children.length > 0) {
    // Cheap refresh: rebuild the whole list via openStation's builder is heavier;
    // instead just update disabled state by matching order.
    UPGRADES.forEach((u, i) => {
      const row = box.children[i];
      if (!row) return;
      const btn = row.querySelector('button');
      const level = state.upgrades[u.id] || 0;
      btn.disabled = level >= 3 || state.credits < u.cost;
      btn.textContent = level >= 3 ? 'MAXED' : `BUY — ${u.cost} cr`;
      row.querySelector('.pips').textContent = '●'.repeat(level) + '○'.repeat(3 - level);
    });
  }
}

export function closeStation() {
  $('station').style.display = 'none';
}

export function showVictory(state) {
  $('vTime').textContent = formatClock(state.elapsed);
  $('vCredits').textContent = `${state.credits} cr`;
  $('vData').textContent = state.data;
  $('vRelics').textContent = `${state.relicCount} / 3`;
  $('victory').style.display = 'block';
}

export function hideOverlays() {
  $('title').style.display = 'none';
  $('victory').style.display = 'none';
  $('station').style.display = 'none';
}
