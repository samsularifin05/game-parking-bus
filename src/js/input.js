import { bangunkan } from './penumpang.js';
import * as THREE from 'three';
import { S, harga, updatePoin } from './state.js';
import { level } from './config.js';
import { icon } from './aset.js';
import { $, showToast } from './ui.js';
import { playTone } from './audio.js';
import { camera } from './scene.js';
import { slotState, slotLocked, lockMeshes } from './parkir.js';
import { makePuzzle, buildQueue } from './puzzle.js';
import { loadLevel } from './level.js';
import { sendBusToSlot } from './jalan.js';
import { bakso, bunyiBakso } from './bakso.js';
import { motor } from './motor.js';
import { hewanPeliharaan } from './kota.js';
import { catatMisi, upgradeTerminal } from './fitur.js';

const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
// area ketuk dibuat lega: cukup dekat dengan orangnya di layar
function bangunkanDiTitik(x, y) {
  let dekat = null, jarak = 34;
  for (const p of S.passengers) {
    if (p.state !== 'waiting' || !p.mesh.visible || !p.mesh.userData.tidur) continue;
    for (const tinggi of [0.4, 1.1]) {          // badan dan tanda Zz
      const v = p.mesh.position.clone().setY(tinggi).project(camera);
      const j = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * (innerHeight - 104) - y);
      if (j < jarak) { jarak = j; dekat = p; }
    }
  }
  if (!dekat) return false;
  bangunkan(dekat.mesh);
  dekat.diingatkan = false;
  S.simpan.poin += 5;
  updatePoin();
  showToast('Bangun! +5 ⭐');
  catatMisi('bangun');
  playTone(700, 0.12, 'triangle', 0.09);
  return true;
}
addEventListener('pointerdown', e => {
  if (e.target.closest('.hud-top, .booster, .speed-wrap, .modal-backdrop, #splash-screen') || S.isPaused) return;
  if (bangunkanDiTitik(e.clientX, e.clientY)) return;
  pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / (innerHeight - 104)) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const lock = raycaster.intersectObjects(lockMeshes.filter(l => l.visible))[0];
  if (lock) {
    if (S.simpan.poin < harga()) return showToast(`Terminal baru butuh ${harga()} poin. Poinmu ${S.simpan.poin}.`);
    S.simpan.poin -= harga();
    const i = 4 + S.simpan.extra++;
    updatePoin();
    slotLocked[i] = false;
    lockMeshes[i].visible = false;
    showToast(`Slot parkir #${i + 1} terbuka!`);
    return playTone(620, 0.15, 'triangle', 0.09);
  }
  const hit = raycaster.intersectObjects(S.buses.filter(b => b.state === 'board').map(b => b.mesh), true)[0];
  const bus = hit && S.buses.find(b => b.mesh === hit.object.parent);
  if (bus) return sendBusToSlot(bus);

  if (bakso.visible && raycaster.intersectObject(bakso, true).length) {
    S.simpan.poin += 5;
    updatePoin();
    showToast('Jajan Bakso! +5 ⭐');
    catatMisi('jajan');
    return bunyiBakso();
  }
  if (motor.visible && raycaster.intersectObject(motor, true).length) {
    S.simpan.poin += 5;
    updatePoin();
    showToast('Tin tin! +5 ⭐');
    catatMisi('jajan');
    playTone(520, 0.1, 'sawtooth', 0.06);
    setTimeout(() => playTone(660, 0.12, 'sawtooth', 0.06), 110);
    return;
  }
  const hitPet = raycaster.intersectObjects(hewanPeliharaan.filter(h => h.visible), true)[0];
  if (hitPet) {
    S.simpan.poin += 5;
    updatePoin();
    showToast('Guk guk! +5 ⭐');
    catatMisi('jajan');
    playTone(620, 0.07, 'triangle', 0.08);
    setTimeout(() => playTone(780, 0.08, 'triangle', 0.08), 90);
  }
});

if (localStorage.getItem('sudahSplash')) {
  $('splash-screen').classList.add('hidden');
  S.isPaused = false;
}
$('btn-play-splash').onclick = () => {
  localStorage.setItem('sudahSplash', '1');
  playTone(480, 0.14, 'triangle', 0.1);
  $('splash-screen').classList.add('hidden');
  S.isPaused = false;
};
$('btn-pause').onclick = () => {
  S.isPaused = !S.isPaused;
  $('btn-pause').innerHTML = icon(S.isPaused ? 'play' : 'pause');
  showToast(S.isPaused ? 'Game dijeda ⏸️' : 'Game dilanjutkan ▶️');
};
$('btn-menu').onclick = () => {
  $('m-pax').textContent = $('passenger-count').textContent;
  $('m-seat').textContent = $('seat-count').textContent;
  $('menu-panel').classList.toggle('open');
};
$('btn-speed').onclick = e => {
  S.gameSpeed = S.gameSpeed === 1 ? 2 : 1;
  e.target.textContent = `×${S.gameSpeed}`;
  e.target.classList.toggle('fast', S.gameSpeed === 2);
};
$('btn-level-open').onclick = () => {
  $('level-grid').replaceChildren(...Array.from({ length: Math.min(8, S.simpan.maks + 1) }, (_, k) => {
    const i = Math.max(0, S.simpan.maks - 7) + k, lvl = level(i);
    const b = document.createElement('button');
    b.className = 'lvl-btn' + (i === S.currentLevelIdx ? ' active' : '');
    b.textContent = `Level ${lvl.id}`;
    b.onclick = () => { $('modal-levels').classList.remove('open'); loadLevel(i); };
    return b;
  }));
  $('modal-levels').classList.add('open');
};
$('btn-close-levels').onclick = () => $('modal-levels').classList.remove('open');
$('btn-upgrade').onclick = () => $('modal-upgrade').classList.add('open');
$('btn-close-upgrade').onclick = () => $('modal-upgrade').classList.remove('open');
$('upg-kanopi').onclick = () => upgradeTerminal('kanopi');
$('upg-lampu').onclick = () => upgradeTerminal('lampu');
$('upg-vip').onclick = () => upgradeTerminal('vip');
$('upg-gapura').onclick = () => upgradeTerminal('gapura');
$('upg-bendera').onclick = () => upgradeTerminal('bendera');
$('btn-next-level').onclick = () => {
  $('modal-win').classList.remove('open');
  loadLevel(S.currentLevelIdx + 1);
};
const boardBuses = () => S.buses.filter(b => b.state === 'board');
const BIAYA = { 'boost-shuffle': 50, 'boost-air': 100, 'boost-magnet': 150 };
for (const [id, biaya] of Object.entries(BIAYA)) $(id).querySelector('.booster-label').textContent += ` ⭐${biaya}`;
const booster = (id, fn) => $(id).onclick = () => {
  if (S.isPaused || S.lost) return;
  if (!boardBuses().length) return;
  const biaya = BIAYA[id];
  if (S.simpan.poin < biaya) return showToast(`Butuh ${biaya} poin. Poinmu ${S.simpan.poin}.`);
  if (id !== 'boost-shuffle' && !slotState.some((b, i) => !b && !slotLocked[i])) return showToast('Parkiran penuh!');
  S.simpan.poin -= biaya;
  updatePoin();
  fn();
  playTone(440, 0.14);
};
booster('boost-shuffle', () => {
  buildQueue(makePuzzle(boardBuses()), level(S.currentLevelIdx).mix);
  showToast('Arah panah dan antrean diacak!');
});
const sasaran = () => {
  const front = S.passengers.find(p => p.state === 'waiting');
  return boardBuses().find(b => b.color === front?.color) || boardBuses()[0];
};
booster('boost-air', () => { const b = sasaran(); if (b) sendBusToSlot(b, 'heli'); });
booster('boost-magnet', () => { const b = sasaran(); if (b) sendBusToSlot(b, 'magnet'); });
$('btn-next-level').onclick = () => loadLevel(S.lost ? S.currentLevelIdx : S.currentLevelIdx + 1);

export function endGame(title, text, button) {
  document.querySelector('#modal-win h2').textContent = title;
  $('win-desc').textContent = text;
  $('btn-next-level').textContent = button;
  $('modal-win').classList.add('open');
}
