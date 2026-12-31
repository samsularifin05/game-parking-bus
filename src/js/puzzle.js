import * as THREE from 'three';
import { S } from './state.js';
import { $ } from './ui.js';
import { scene } from './scene.js';
import { textTex } from './tekstur.js';
import { createPax3D, queuePos, TAMPIL } from './penumpang.js';

export const busesGroup = new THREE.Group(), paxGroup = new THREE.Group();
scene.add(busesGroup, paxGroup);
const DIRS = [[0, -1], [-1, 0], [1, 0], [0, 1]];
export const rand = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
export const blockedBy = (bus, d, list) => list.some(o => {
  const a = o.home || o.mesh.position, c = bus.home || bus.mesh.position;
  const dx = a.x - c.x, dz = a.z - c.z;
  return o !== bus && dx * d.x + dz * d.z > 0.1 && Math.abs(dx * d.z - dz * d.x) < S.cell * 0.5;
});

// Beri arah panah sambil "membongkar" tumpukan, jadi selalu ada urutan solusi
export function makePuzzle(list) {
  const left = [...list], order = [];
  while (left.length) {
    const options = [];
    for (const bus of left) for (const [x, z] of DIRS) {
      const d = new THREE.Vector3(x, 0, z);
      if (blockedBy(bus, d, left)) continue;
      // utamakan bus yang baru terbuka oleh langkah sebelumnya (rantai panjang)
      const chain = order.length && blockedBy(bus, d, [order.at(-1)]) ? 3 : 0;
      options.push({ bus, d, score: chain + (z === -1 ? 0 : 1) + Math.random() * 2 });
    }
    const { bus, d } = options.sort((a, b) => b.score - a.score)[0];
    bus.dir = d;
    bus.mesh.rotation.y = Math.atan2(-d.x, -d.z);
    bus.mesh.userData.roof.rotation.z = bus.isMystery ? -bus.mesh.rotation.y : 0;
    order.push(bus);
    left.splice(left.indexOf(bus), 1);
  }
  return order;
}

// Antrean mengikuti urutan solusi, dicampur per kelompok agar harus dipikirkan
let nomorRombongan = 0;
const hatiMat = new THREE.SpriteMaterial({ map: textTex('♥', 70, '#ff3d71') });
const rumahMat = new THREE.SpriteMaterial({ map: textTex('🏠', 52, '#ff9d12') });

export function buildQueue(order, mix) {
  paxGroup.clear(); S.passengers = [];
  // pecah sisa kursi tiap bus jadi rombongan: sendiri (1), pasangan (2), keluarga (3-4)
  const need = b => {
    const hasil = [];
    for (let sisa = b.targetCount - b.collected; sisa > 0;) {
      const pilihan = [1, 2, 4, 5].filter(v => v <= sisa);
      const jml = pilihan[Math.floor(Math.random() * pilihan.length)];
      const id = ++nomorRombongan;
      hasil.push(Array.from({ length: jml }, (_, ke) => ({ col: b.color, id, ke, jml })));
      sisa -= jml;
    }
    return hasil;
  };
  const antre = S.buses.filter(b => ['parked', 'driving', 'flying'].includes(b.state)).flatMap(need);
  for (let i = 0; i < order.length; i += mix) {
    const queues = order.slice(i, i + mix).map(need);
    while (queues.some(q => q.length))
      rand(queues).forEach(q => q.length && antre.push(q.shift()));
  }
  antre.flat().forEach(({ col, id, ke, jml }) => {
    const jenis = ke >= 2 ? (Math.random() < 0.5 ? 'anak' : 'anakp') : jml >= 2 ? (ke ? 'wanita' : 'pria') : Math.random() < 0.5 ? 'pria' : 'wanita';
    const mesh = createPax3D(col, jenis);
    if (jml >= 2 && ke === 0) {
      const tanda = new THREE.Sprite(jml === 2 ? hatiMat : rumahMat);
      tanda.position.set(0.2, 1.05, 0);
      tanda.scale.set(0.4, 0.4, 1);
      mesh.add(tanda);
    }
    mesh.position.copy(queuePos(S.passengers.length));
    mesh.visible = S.passengers.length < TAMPIL;
    paxGroup.add(mesh);
    S.passengers.push({ mesh, color: col, phase: Math.random() * 6.28, state: 'waiting', targetBus: null, id });
  });
  S.totalPassengers = S.passengers.length;
  $('passenger-count').textContent = S.totalPassengers;
}
