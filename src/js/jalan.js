import * as THREE from 'three';
import { S } from './state.js';
import { level } from './config.js';
import { $, showToast } from './ui.js';
import { playTone } from './audio.js';
import { scene } from './scene.js';
import { LANE_Z } from './lingkungan.js';
import { slotPositions, slotState, slotLocked } from './parkir.js';
import { pakaiAset } from './bus.js';
import { updateBusBadge, isPathBlocked, gapAhead, jarakBaris } from './level.js';
import { buatHeli, buatMagnet } from './alat.js';
import { pelintas } from './pelintas.js';

const BATAS_JALAN = -0.35;
const TEPI = -0.05;
// pejalan berhenti kalau ada bus yang sedang menyeberang (atau pejalan lain) tepat di depannya
export function adaDiDepan(o) {
  return S.buses.some(b => {
    const dx = b.mesh.position.x - o.position.x, z = b.mesh.position.z;
    return (b.state === 'driving' || b.state === 'leaving') && z > -1.35 && z < TEPI && dx > 0 && dx < 1.5;
  }) || pelintas.some(l => l !== o && l.visible && Math.abs(l.position.z - o.position.z) < 0.3
    && l.position.x > o.position.x && l.position.x - o.position.x < (o.userData.laju < 1.5 && l.userData.laju < 1.5 ? 1 : 1.6));
}
// jarak sebuah titik ke sisa jalur bus lain
function jarakJalur(t, o) {
  const p = o.mesh.position;
  const jalur = o.state === 'leaving'
    ? [p, new THREE.Vector3(p.x, 0, LANE_Z), new THREE.Vector3(22, 0, LANE_Z)]
    : [p, ...o.waypoints];
  let terdekat = t.distanceTo(p);
  for (let i = 1; i < jalur.length; i++)
    terdekat = Math.min(terdekat, new THREE.Line3(jalur[i - 1], jalur[i]).closestPointToPoint(t, true, new THREE.Vector3()).distanceTo(t));
  return terdekat;
}
export function bolehJalan(b, arah, langkah) {
  const p = b.mesh.position, nz = p.z + arah.z * langkah;
  if (arah.z < -0.1 && p.z >= TEPI && nz < TEPI && pelintas.some(o => {
    if (!o.visible) return false;
    const dx = o.position.x - p.x;
    return dx > -2.2 && dx < 1.5;
  })) return false;
  // boleh jalan terus, kecuali akan mendekati jalur bus yang diklik lebih dulu
  const nanti = p.clone().addScaledVector(arah, langkah).setY(0), kini = p.clone().setY(0);
  return !S.buses.some(o => {
    if (o === b || o.tiket > b.tiket || (o.state !== 'driving' && o.state !== 'leaving')) return false;
    const d = jarakJalur(nanti, o);
    return d < 1.75 && d < jarakJalur(kini, o) - 0.001;
  });
}

export function sendBusToSlot(bus, forceAir = false) {
  if (bus.state !== 'board' || (bus.home && !forceAir)) return;
  const slot = slotState.findIndex((s, i) => s === null && !slotLocked[i]);
  if (slot === -1) {
    showToast('Parkiran penuh! Buka slot gembok atau tunggu.');
    return playTone(180, 0.12, 'sawtooth', 0.06);
  }
  if (!forceAir && isPathBlocked(bus)) {
    bus.home = bus.mesh.position.clone();
    bus.bump = { time: 0, dist: Math.max(0.08, gapAhead(bus)), hit: false };
    showToast('Terhalang! Keluarkan bus di depan panahnya.');
    return playTone(210, 0.12, 'square', 0.06);
  }
  if (bus.isMystery) {
    bus.isMystery = false;
    bus.mesh.userData.bodyMat.color.setHex(bus.color.hex);
    pakaiAset(bus.mesh.userData.roof, bus.color);
    bus.mesh.userData.roof.rotation.z = 0;
  }
  if (bus.home) { bus.mesh.position.copy(bus.home); bus.home = bus.bump = null; }
  slotState[slot] = bus;
  bus.tiket = ++S.nomorTiket;
  S.diam = 0; S.pembicara = null; $('balon').classList.remove('show');
  $('hint').style.display = 'none';
  bus.slotIdx = slot;
  bus.state = 'driving';
  updateBusBadge(bus);
  bus.mesh.rotation.z = 0;
  if (forceAir) {
    const alat = forceAir === 'magnet' ? buatMagnet() : buatHeli();
    scene.add(alat);
    bus.state = 'flying';
    bus.fly = { t: 0, from: bus.mesh.position.clone(), to: slotPositions[slot], sudut: bus.mesh.rotation.y, alat };
    return playTone(forceAir === 'magnet' ? 600 : 140, 0.6, 'sawtooth', 0.05);
  }
  const at = bus.mesh.position, p = slotPositions[slot];
  const pt = (x, z) => new THREE.Vector3(x, 0, z);
  const side = (bus.dir.x || Math.sign(at.x) || 1) * 4.7;
  const route = [];
  if (bus.dir.z > 0) {                     // turun: memutar lewat bawah
    const r = level(S.currentLevelIdx).rows;
    const bottom = 0.7 + (r - 1) * jarakBaris(r) + S.cell;
    route.push(pt(at.x, bottom), pt(side, bottom), pt(side, LANE_Z));
  } else if (bus.dir.x) route.push(pt(side, at.z), pt(side, LANE_Z));
  else route.push(pt(at.x, LANE_Z));
  bus.waypoints = [...route, pt(p.x, LANE_Z), p.clone()];
  playTone(320, 0.1, 'triangle', 0.08);
}
