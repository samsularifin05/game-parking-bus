import * as THREE from 'three';
import { S, updatePoin } from './state.js';
import { $, showToast } from './ui.js';
import { playTone, suaraGameOver } from './audio.js';
import { scene, camera, renderer } from './scene.js';
import { LANE_Z } from './lingkungan.js';
import { slotState, slotLocked } from './parkir.js';
import { queuePos, TAMPIL, animasiPax } from './penumpang.js';
import { updateLoket } from './loket.js';
import { busesGroup, paxGroup } from './puzzle.js';
import { updateBusBadge, loadLevel, isPathBlocked } from './level.js';
import { bolehJalan } from './jalan.js';
import { endGame } from './input.js';
import { gerakMotor } from './motor.js';
import { gerakBakso } from './bakso.js';
import { gerakPejalan } from './pejalan.js';
import { updateKota } from './kota.js';
import { gerakBalon } from './balon.js';
import { updateFitur, catatMisi } from './fitur.js';
import './splash3d.js';

const clock = new THREE.Clock();
let boardTimer = 0, combo = 0, comboTimer = 0, idleHint = 0;

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const dt = S.isPaused ? 0 : rawDt * S.gameSpeed;
  const t = clock.elapsedTime;
  const smooth = k => 1 - Math.exp(-k * dt);
  const turn = (m, goal) => {
    const d = Math.atan2(Math.sin(goal - m.rotation.y), Math.cos(goal - m.rotation.y));
    m.rotation.y += d * smooth(14);
  };

  S.buses.forEach(b => {
    if (b.state === 'board') {
      b.blockedShake = Math.max(0, b.blockedShake - rawDt);
      b.mesh.rotation.z = Math.sin(t * 45) * b.blockedShake * 0.25;
      if (b.bump) {
        const m = b.bump, go = 0.1 + m.dist / 7, back = go * 1.4;
        m.time += dt;
        if (!m.hit && m.time >= go) {
          m.hit = true;
          b.blockedShake = 0.25;
          playTone(120, 0.1, 'square', 0.08);
        }
        const k = m.time < go ? (m.time / go) ** 2 : Math.max(0, 1 - (m.time - go) / back) ** 2;
        b.mesh.position.copy(b.home).addScaledVector(b.dir, m.dist * k);
        if (m.time >= go + back) { b.mesh.position.copy(b.home); b.home = b.bump = null; }
      }
    } else if (b.state === 'driving') {
      const target = b.waypoints[0];
      const dir = target.clone().sub(b.mesh.position);
      const dist = dir.length();
      b.age += dt;
      let speed = Math.min(11, 3 + b.age * 22);
      if (b.waypoints.length === 1) speed = Math.min(speed, 1.5 + dist * 7);
      if (!bolehJalan(b, dir.clone().normalize(), Math.min(dist, speed * dt))) {
        b.age = 0;
      } else if (dist <= speed * dt + 0.02) {
        b.mesh.position.copy(target);
        b.waypoints.shift();
        if (!b.waypoints.length) { b.state = 'parked'; updateBusBadge(b); }
      } else {
        dir.divideScalar(dist);
        b.mesh.position.addScaledVector(dir, speed * dt);
        turn(b.mesh, Math.atan2(-dir.x, -dir.z));
      }
    } else if (b.state === 'flying') {
      const q = b.fly;
      q.t = Math.min(1, q.t + dt / 1.8);
      const halus = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
      const geser = halus((q.t - 0.3) / 0.45);
      b.mesh.position.lerpVectors(q.from, q.to, geser);
      b.mesh.position.y = 2.8 * halus(q.t / 0.3) * (1 - halus((q.t - 0.75) / 0.25));
      b.mesh.rotation.y = q.sudut * (1 - geser);
      q.alat.position.copy(b.mesh.position);
      q.alat.position.y += 1.75 + 3 * (1 - halus(q.t / 0.12));
      if (q.alat.userData.baling) q.alat.userData.baling.rotation.y += dt * 30;
      if (q.t >= 1) { scene.remove(q.alat); b.fly = null; b.state = 'parked'; updateBusBadge(b); }
    } else if (b.state === 'parked') {
      turn(b.mesh, 0);
    } else if (b.state === 'leaving') {
      b.age += dt;
      const speed = Math.min(10, 2 + b.age * 9) * dt;
      const p = b.mesh.position;
      const arah = new THREE.Vector3(p.z < LANE_Z ? 0 : 1, 0, p.z < LANE_Z ? 1 : 0);
      if (!bolehJalan(b, arah, speed)) { b.age = 0; return; }
      if (p.z < LANE_Z) {                      // mundur keluar terminal
        p.z = Math.min(LANE_Z, p.z + Math.min(speed, 4 * dt));
        if (p.z >= LANE_Z) { slotState[b.slotIdx] = null; b.age = 0.2; }
      } else {                                 // belok lalu melaju keluar layar
        turn(b.mesh, -Math.PI / 2);
        p.x += speed;
        if (p.x > 22) { b.state = 'done'; busesGroup.remove(b.mesh); }
      }
    }
  });

  let n = 0;
  const grup = new Map();
  S.passengers.filter(p => p.state === 'waiting').forEach((p, i) => {
    const g = grup.get(p.id);
    if (g) g[1] = i; else grup.set(p.id, [i, i]);
  });
  let jumlahTidur = S.passengers.filter(p => p.state === 'waiting' && p.mesh.userData.tidur).length;
  let terhalangTidur = false;
  S.passengers.forEach(p => {
    if (p.state === 'waiting') {
      if (p.mesh.userData.tidur) terhalangTidur = true;
      p.mesh.visible = n < TAMPIL;
      const goal = queuePos(n++);
      const [awal, akhir] = grup.get(p.id);
      if (akhir < TAMPIL && Math.floor(awal / 10) === Math.floor(akhir / 10))
        goal.lerp(queuePos((awal + akhir) / 2), 0.22);
      if (!p.mesh.visible) { p.mesh.position.copy(goal); return; }
      const dx = goal.x - p.mesh.position.x, dz = goal.z - p.mesh.position.z, jauh = Math.hypot(dx, dz);
      // melangkah dengan kecepatan wajar, tertahan jika ada yang tidur di depan
      const gerak = (!terhalangTidur && jauh > 0.02) ? Math.min(jauh, Math.max(0.8, jauh * 5) * dt) : 0;
      if (gerak) { p.mesh.position.x += dx / jauh * gerak; p.mesh.position.z += dz / jauh * gerak; }
      const tadinya = p.mesh.userData.tidur;
      animasiPax(p.mesh, dt, { gerak, arah: Math.atan2(-dz, dx), bicara: p === S.pembicara, jumlahTidur });
      if (!tadinya && p.mesh.userData.tidur) jumlahTidur++;
    } else if (p.state === 'boarding') {
      const bus = p.targetBus;
      animasiPax(p.mesh, dt, { gerak: 3 * dt, arah: Math.atan2(p.mesh.position.z - bus.mesh.position.z, bus.mesh.position.x - p.mesh.position.x) });
      p.mesh.position.lerp(bus.mesh.position, smooth(12));
      p.mesh.position.y = Math.abs(Math.sin(t * 15)) * 0.18;
      if (p.mesh.position.distanceTo(bus.mesh.position) < 0.45) {
        p.state = 'done';
        paxGroup.remove(p.mesh);
        bus.collected++;
        $('passenger-count').textContent = --S.totalPassengers;
        updateBusBadge(bus);
        playTone(540 + bus.collected * 20, 0.05, 'sine', 0.04);
        if (bus.collected >= bus.targetCount) {
          bus.state = 'leaving';
          bus.tiket = ++S.nomorTiket;
          bus.age = 0;
          playTone(220, 0.35, 'triangle', 0.07);
          combo = comboTimer > 0 ? combo + 1 : 1;
          comboTimer = 7;
          if (combo >= 2) {
            const bonus = combo * 5;
            S.simpan.poin += bonus;
            updatePoin();
            showToast(`Combo x${combo}! +${bonus} ⭐`);
            catatMisi('combo');
          }
        }
      }
    }
  });

  updateLoket(n);
  boardTimer += dt;
  if (boardTimer > 0.08) {
    boardTimer = 0;
    // hanya penumpang terdepan yang boleh naik
    const front = S.passengers.find(p => p.state === 'waiting');
    const room = b => b.collected + S.passengers.filter(p => p.state === 'boarding' && p.targetBus === b).length < b.targetCount;
    const bus = front && slotState.find(b => b && b.state === 'parked' && b.color === front.color && room(b));
    // penumpang terdepan yang ketiduran menahan antrean sampai dibangunkan
    if (bus && front.mesh.userData.tidur) {
      if (!front.diingatkan) { front.diingatkan = true; showToast('Ketiduran! Ketuk penumpang paling depan.'); }
    } else if (bus) { front.state = 'boarding'; front.targetBus = bus; }

    const open = $('modal-win').classList.contains('open');
    const full = slotState.every((b, i) => slotLocked[i] || b?.state === 'parked');
    const moving = S.passengers.some(p => p.state === 'boarding');
    if (!open && S.buses.length && S.totalPassengers <= 0) {
      S.simpan.poin += 50;
      S.simpan.maks = Math.max(S.simpan.maks, S.currentLevelIdx + 1); updatePoin();
      endGame('🎉 Level Selesai!', `Kamu dapat 50 poin. Total ${S.simpan.poin} poin.`,
        'Lanjut Level Berikutnya');
    }
    // parkiran penuh dan tidak ada yang bisa naik selama 1 detik = game over
    S.stuck = front && !bus && full && !moving ? S.stuck + 0.08 : 0;
    if (!open && !S.lost && S.stuck >= 1) {
      S.lost = true;
      suaraGameOver();
      endGame('💥 GAME OVER', 'Parkiran penuh dan tidak ada penumpang yang bisa naik.', 'Ulangi Level');
    }
  }
  gerakMotor(dt, t);
  gerakBakso(dt, t);
  // Jika pemain diam > 8 detik, goyangkan 1 bus yang jalannya kosong sebagai saran
  const adaDriving = S.buses.some(b => b.state === 'driving' || b.state === 'flying');
  idleHint = adaDriving ? 0 : idleHint + dt;
  const frontColor = S.passengers.find(p => p.state === 'waiting')?.color;
  const saranBus = idleHint > 8
    ? (S.buses.find(b => b.state === 'board' && !isPathBlocked(b) && b.color === frontColor)
      || S.buses.find(b => b.state === 'board' && !isPathBlocked(b)))
    : null;
  S.buses.forEach(b => {
    if (b === saranBus) b.mesh.rotation.z = Math.sin(t * 14) * 0.08;
    else if (b.state === 'board' && !b.bump) b.mesh.rotation.z = 0;
  });

  if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) combo = 0; }
  gerakPejalan(dt);
  updateKota(dt, t);
  updateFitur(dt);
  if (S.totalPassengers > 0 && !$('modal-win').classList.contains('open')) gerakBalon(dt);
  else { S.pembicara = null; $('balon').classList.remove('show'); }
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / (innerHeight - 104);
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight - 104);
});

$('btn-ulang').onclick = () => { loadLevel(S.currentLevelIdx); showToast('Level diulang'); };
loadLevel(S.simpan.maks);
animate();
