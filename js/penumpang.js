import * as THREE from 'three';
import { COLORS } from './config.js';
import { asetTex } from './aset.js';

const paxMat = new Map(COLORS.flatMap(c => ['pria', 'wanita', 'anak', 'anakp'].map(j =>
  [`${j}-${c.name}`, new THREE.SpriteMaterial({ map: asetTex(`${j}-${c.name}`), alphaTest: 0.1, toneMapped: false })])));
export function createPax3D(col, jenis) {
  const g = new THREE.Group();
  const sprite = new THREE.Sprite(paxMat.get(`${jenis}-${col.name}`));
  sprite.center.set(0.5, 0.08);
  sprite.scale.set(0.57, 0.76, 1);
  g.add(sprite);
  g.userData.limbs = [];
  return g;
}

// Antrean satu-satu: 3 lajur isi 10, sisanya menunggu di dalam loket
export const TAMPIL = 30;
export const LOKET = new THREE.Vector3(2.8, 0, -6.55);
export function queuePos(i) {
  if (i >= TAMPIL) return LOKET.clone();
  const row = Math.floor(i / 10);
  const col = row % 2 ? 9 - (i % 10) : i % 10;
  return new THREE.Vector3((col - 4.5) * 0.62, 0, -4.1 - row * 0.95);
}
