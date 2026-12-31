import * as THREE from 'three';
import { S } from './state.js';
import { playTone } from './audio.js';
import { scene, std, add, hitam } from './scene.js';
import { textTex } from './tekstur.js';
import { adaDiDepan } from './jalan.js';

export const bakso = new THREE.Group(), rodaBakso = [], kakiBakso = [];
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
bag(new THREE.CapsuleGeometry(0.15, 0.3, 6, 12), std(0x2f6fd6, 0.6), -0.62, 0.72);
bag(new THREE.SphereGeometry(0.16, 16, 12), std(0xe8b48a, 0.6), -0.62, 1.13);
bag(new THREE.ConeGeometry(0.29, 0.17, 18), std(0xd9a441, 0.8), -0.62, 1.31); // caping
bag(balok(0.34, 0.06, 0.06), std(0xffffff, 0.8), -0.45, 0.78, 0.2);  // lengan dan handuk
for (const z of [-0.09, 0.09])
  kakiBakso.push(bag(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8).translate(0, -0.18, 0), hitam, -0.62, 0.48, z));
const uap = [0, 1, 2].map(i => bag(new THREE.SphereGeometry(0.08, 8, 8),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), 0.1, 1.05));
const papanBakso = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('BAKSO', 28, '#e5383b') }));
papanBakso.position.set(0.35, 1.82, 0);
papanBakso.scale.set(0.95, 0.95, 1);
bakso.add(papanBakso);
bakso.position.set(-12, 0, -0.8);
scene.add(bakso);
let ting = 0;
export function gerakBakso(dt, t) {
  if (S.jedaBakso > 0) { S.jedaBakso -= dt; return; }
  if (!dt) return;
  const p = bakso.position;
  if (adaDiDepan(bakso)) return;
  p.x += 2 * dt;
  rodaBakso.forEach(r => r.rotation.z -= dt * 10);
  kakiBakso.forEach((k, i) => k.rotation.z = Math.sin(t * 9 + i * Math.PI) * 0.5);
  uap.forEach((u, i) => {
    const k = (t * 0.7 + i / 3) % 1;
    u.position.set(0.1 - k * 0.2, 1.05 + k * 0.6, 0);
    u.material.opacity = 0.6 * (1 - k);
  });
  if (p.x > -6 && p.x < 6 && (ting -= dt) <= 0) {   // bunyi mangkuk "ting-ting"
    ting = 1.4;
    playTone(1500, 0.09, 'triangle', 0.05);
    setTimeout(() => playTone(1500, 0.12, 'triangle', 0.05), 160);
  }
  if (p.x > 12) { p.x = -12; S.jedaBakso = 40 + Math.random() * 20; }
}
