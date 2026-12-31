import * as THREE from 'three';
import { S } from './state.js';
import { playTone } from './audio.js';
import { scene, std, add, hitam, tepiLayar } from './scene.js';
import { textTex } from './tekstur.js';
import { buatManusia, langkah } from './manusia.js';
import { pelintas, skala, masukKosong, lajuHalus } from './pelintas.js';
import { adaDiDepan } from './jalan.js';
import { lampuHijau } from './kota.js';

export const bakso = new THREE.Group(), rodaBakso = [];
const kayu = std(0x2f8f5b, 0.6), krem = std(0xfff1cf, 0.6), panci = std(0xc9d1de, 0.2);
const bag = (geo, mat, x, y, z = 0, induk = bakso) => {
  const m = add(geo, mat, x, y, z, induk);
  m.castShadow = true;
  return m;
};
const balok = (x, y, z) => new THREE.BoxGeometry(x, y, z);
bag(balok(0.9, 0.45, 0.55), kayu, 0.35, 0.52);                       // badan gerobak
bag(balok(0.4, 0.28, 0.45), new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.6, roughness: 0.05 }), 0.6, 0.89); // etalase
for (let i = 0; i < 4; i++) bag(new THREE.SphereGeometry(0.07, 10, 8), std(0xb98b6a, 0.7), 0.52 + (i % 2) * 0.16, 0.82, i < 2 ? -0.09 : 0.09);
bag(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 16), panci, 0.1, 0.88);
for (const x of [-0.07, 0.77]) bag(balok(0.05, 0.75, 0.05), krem, x, 1.12, -0.2);
bag(balok(1.05, 0.08, 0.65), std(0xe5383b, 0.5), 0.35, 1.52);        // atap
for (const z of [-0.31, 0.31]) {
  const roda = bag(new THREE.TorusGeometry(0.2, 0.05, 8, 18), hitam, 0.55, 0.25, z);
  bag(balok(0.36, 0.04, 0.03), krem, 0, 0, 0, roda);
  rodaBakso.push(roda);
}
bag(balok(0.5, 0.05, 0.05), krem, -0.3, 0.7, 0.2);                   // pegangan
const abang = buatManusia(0x2f6fd6);
abang.position.set(-0.55, 0, 0);
abang.rotation.x = -0.45;
bakso.add(abang);
bag(new THREE.ConeGeometry(0.3, 0.18, 18), std(0xd9a441, 0.8), 0, 1.29, 0, abang.userData.tubuh);   // caping
abang.userData.lengan.forEach(bahu => bahu.rotation.z = 1.15);        // tangan mendorong gerobak
const uap = [0, 1, 2].map(i => bag(new THREE.SphereGeometry(0.08, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), 0.1, 1.05));
const papanBakso = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('BAKSO', 28, '#e5383b') }));
papanBakso.position.set(0.35, 1.82, 0);
papanBakso.scale.set(0.95, 0.95, 1);
bakso.add(papanBakso);
bakso.position.set(-12, 0, -0.8);
scene.add(bakso);
pelintas.push(bakso);
let ting = 0, jarak = 0;
export function bunyiBakso() {
  [0, 130, 260].forEach(d => setTimeout(() => {
    playTone(2350, 0.07, 'sine', 0.06);
    playTone(3520, 0.04, 'sine', 0.025);
  }, d));
}
export function gerakBakso(dt, t) {
  if (S.jedaBakso > 0) { S.jedaBakso -= dt; bakso.visible = false; bakso.position.x = -tepiLayar(); bakso.userData.laju = 0; return; }
  if (!dt || (!bakso.visible && !masukKosong(bakso, tepiLayar()))) return;
  bakso.visible = true;
  bakso.scale.setScalar(0.62 * skala());
  const p = bakso.position;
  const berhentiLampu = lampuHijau && ((p.x > -12.3 && p.x < -11.1) || (p.x > 8.7 && p.x < 9.9));
  const laju = lajuHalus(bakso, (adaDiDepan(bakso) || berhentiLampu) ? 0 : 1.4, dt, 8);
  jarak += laju * dt;
  rodaBakso.forEach(r => r.rotation.z -= laju * dt / 0.15);
  langkah(abang, jarak * 8 / skala(), Math.min(1, laju / 1.4), false);
  uap.forEach((u, i) => {
    const k = (t * 0.7 + i / 3) % 1;
    u.position.set(0.1 - k * 0.2, 1.05 + k * 0.6, 0);
    u.material.opacity = 0.6 * (1 - k);
  });
  if (p.x > -6 && p.x < 6 && (ting -= dt) <= 0) {   // bunyi mangkok "ting-ting-ting"
    ting = 1.6;
    bunyiBakso();
  }
  if (p.x > tepiLayar()) { p.x = -tepiLayar(); S.jedaBakso = 40 + Math.random() * 20; }
}
