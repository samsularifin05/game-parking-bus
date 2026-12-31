import * as THREE from 'three';
import { std, add } from './scene.js';

export function buatHeli() {
  const g = new THREE.Group(), badan = new THREE.Group();
  g.add(badan);
  const cat = new THREE.MeshPhysicalMaterial({ color: 0xff8a1f, roughness: 0.3, clearcoat: 1 });
  const kuning = std(0xffd21f, 0.35), gelap = std(0x26314a, 0.45), logam = std(0x9aa5bd, 0.3);
  const kaca = new THREE.MeshPhysicalMaterial({ color: 0x6fd0ff, roughness: 0.05, clearcoat: 1, metalness: 0.3 });
  const bagian = (geo, mat, x, y, z, induk = badan) => {
    const m = add(geo, mat, x, y, z, induk);
    m.castShadow = true;
    return m;
  };
  const bola = new THREE.SphereGeometry(1, 24, 18), kotak = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  bagian(bola, cat, 0, 0, 0).scale.set(0.42, 0.4, 0.6);              // kabin
  bagian(bola, kaca, 0, 0.07, -0.29).scale.set(0.34, 0.29, 0.37);    // kaca depan
  bagian(new THREE.CylinderGeometry(0.06, 0.14, 0.95, 12).rotateX(Math.PI / 2), cat, 0, 0.08, 0.95); // ekor
  bagian(kotak(0.05, 0.42, 0.2), kuning, 0, 0.24, 1.38);             // sirip
  bagian(kotak(0.55, 0.04, 0.14), kuning, 0, 0.08, 1.18);
  bagian(kotak(0.84, 0.07, 0.14), kuning, 0, -0.04, 0.1);            // garis badan
  for (const x of [-0.34, 0.34]) {                                   // kaki pendarat
    bagian(new THREE.CapsuleGeometry(0.045, 1, 4, 8).rotateX(Math.PI / 2), logam, x, -0.52, 0);
    for (const z of [-0.24, 0.24]) bagian(kotak(0.05, 0.3, 0.05), logam, x * 0.85, -0.38, z);
  }
  bagian(new THREE.CylinderGeometry(0.06, 0.09, 0.26, 10), gelap, 0, 0.47, 0);
  const baling = new THREE.Group();
  baling.position.y = 0.62;
  badan.add(baling);
  bagian(kotak(2.2, 0.03, 0.14), gelap, 0, 0, 0, baling);
  bagian(kotak(0.14, 0.03, 2.2), gelap, 0, 0, 0, baling);
  bagian(bola, logam, 0, 0.02, 0, baling).scale.setScalar(0.09);
  const ekor = new THREE.Group();
  ekor.position.set(0.09, 0.16, 1.4);
  badan.add(ekor);
  const bilah = bagian(kotak(0.03, 0.5, 0.07), gelap, 0, 0, 0, ekor);
  bagian(kotak(0.03, 0.07, 0.5), gelap, 0, 0, 0, ekor);
  bilah.onBeforeRender = () => { ekor.rotation.x = performance.now() * 0.03; };
  badan.rotation.set(0, -0.7, 0.22);   // agak miring supaya bentuk 3D-nya terlihat
  bagian(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), gelap, 0, -0.75, 0, g);
  g.userData.baling = baling;
  return g;
}
export function buatMagnet() {
  const g = new THREE.Group(), merah = std(0xe5383b, 0.3), perak = std(0xd9dee8, 0.25);
  add(new THREE.TorusGeometry(0.34, 0.14, 12, 24, Math.PI), merah, 0, 0, 0, g).rotation.x = -Math.PI / 2;
  for (const x of [-0.34, 0.34]) add(new THREE.BoxGeometry(0.28, 0.28, 0.3), perak, x, 0, 0.15, g);
  return g;
}
