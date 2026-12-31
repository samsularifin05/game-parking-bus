import { S, updatePoin } from './state.js';
import { COLORS, level, SIZES } from './config.js';
import { $ } from './ui.js';
import { scene } from './scene.js';
import { textTex } from './tekstur.js';
import { slotState, slotLocked, lockMeshes } from './parkir.js';
import { createBus3D } from './bus.js';
import { busesGroup, rand, blockedBy, makePuzzle, buildQueue } from './puzzle.js';
import { motor, matikanSuara } from './motor.js';
import { bakso } from './bakso.js';
import { resetPejalan } from './pejalan.js';

export function updateBusBadge(bus) {
  const remain = Math.max(0, bus.targetCount - bus.collected);
  const badge = bus.mesh.userData.badge;
  const onBoard = bus.state === 'board' && !bus.isMystery;
  badge.visible = (onBoard || bus.state === 'parked') && remain > 0;
  const size = onBoard ? 0.5 : 0.68;
  badge.scale.set(size / bus.width, size, 1);
  badge.position.set(0, onBoard ? 0.7 : 0.95, onBoard ? 0.68 : 0.85);
  $('seat-count').textContent = S.buses.reduce((n, b) => n + b.targetCount - b.collected, 0);
  if (!badge.visible) return;
  badge.material.map?.dispose();
  badge.material.map = textTex(String(remain), 58, bus.color.css);
  badge.material.needsUpdate = true;
}

export const jarakBaris = rows => Math.max(S.cell, Math.min(S.cell * 1.35, 5.4 / (rows - 1)));

export function loadLevel(idx) {
  S.currentLevelIdx = idx;
  const cfg = level(idx), count = cfg.count;
  $('btn-level-open').textContent = `Level ${cfg.id}`;
  $('modal-win').classList.remove('open');
  S.buses.forEach(b => b.fly && scene.remove(b.fly.alat));
  busesGroup.clear(); S.buses = []; slotState.fill(null);
  S.lost = false;
  lockMeshes.forEach((l, i) => { slotLocked[i] = l.visible = i > 3 + S.simpan.extra; });
  updatePoin();
  
  bakso.position.x = -12; S.jedaBakso = 25;
  matikanSuara(); motor.position.x = -12; S.jedaMotor = 12; resetPejalan();
  S.diam = 0; S.pembicara = null; $('balon').classList.remove('show');
  $('hint').style.display = idx === 0 ? 'block' : 'none';
  S.cell = Math.min(1.75, 6 / cfg.rows, 7.2 / cfg.cols);
  const colors = rand(Array.from({ length: count }, (_, i) => COLORS[i % COLORS.length]));
  const hidden = new Set(rand([...Array(count).keys()]).slice(0, cfg.mystery));

  const ukuran = rand(Array.from({ length: count }, (_, i) => SIZES[i % SIZES.length]));
  colors.forEach((col, i) => {
    const size = ukuran[i];
    const mesh = createBus3D(col, hidden.has(i), 0);
    const k = S.cell / 1.85;
    mesh.scale.set(size.w * k, k, size.len * k);
        mesh.position.set((i % cfg.cols - (cfg.cols - 1) / 2) * S.cell, 0, 0.7 + Math.floor(i / cfg.cols) * jarakBaris(cfg.rows));
    busesGroup.add(mesh);
    S.buses.push({ mesh, color: col, isMystery: hidden.has(i), state: 'board', slotIdx: -1,
      waypoints: [], age: 0, blockedShake: 0, collected: 0, targetCount: size.pax, width: size.w });
  });
  buildQueue(makePuzzle(S.buses), cfg.mix);
  S.buses.forEach(updateBusBadge);
  S.stuck = 0;
}

export const isPathBlocked = bus => blockedBy(bus, bus.dir, S.buses.filter(b => b.state === 'board'));

export function gapAhead(bus) {
  const d = bus.dir, c = bus.mesh.position;
  return Math.min(...S.buses.filter(o => o !== bus && o.state === 'board').map(o => {
    const p = o.home || o.mesh.position;
    const forward = (p.x - c.x) * d.x + (p.z - c.z) * d.z;
    const side = Math.abs((p.x - c.x) * d.z - (p.z - c.z) * d.x);
    if (forward <= 0.1 || side >= S.cell * 0.5) return Infinity;
    const sameAxis = Math.abs(o.dir.x * d.x + o.dir.z * d.z) > 0.5;
    const other = sameAxis ? 0.78 * o.mesh.scale.z : 0.42 * o.mesh.scale.x;
    return forward - 0.78 * bus.mesh.scale.z - other;
  }));
}
