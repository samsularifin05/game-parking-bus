import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, std, basic, add } from './scene.js';

export const LANE_Z = -1.6;
add(new RoundedBoxGeometry(11.15, 0.24, 9.35, 4, 0.4), basic(0xffffff), 0, -0.26, 3.9);
add(new RoundedBoxGeometry(10.8, 0.3, 9, 4, 0.35), std(0xa2daf4), 0, -0.22, 3.9);
add(new THREE.BoxGeometry(60, 0.25, 3.4), std(0x33476b, 0.85), 0, -0.2, -2.5);
for (let x = -29; x <= 29; x += 1.05) add(new THREE.BoxGeometry(0.55, 0.03, 0.1), basic(0xffffff), x, -0.06, -1.3);
add(new RoundedBoxGeometry(7.8, 0.2, 6.6, 4, 0.1), std(0x7c8aa3, 0.8), 0, -0.13, -7.15);

add(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), std(0x9fd17a, 0.95), 0, -0.45, 0);
const trunkGeo = new THREE.CylinderGeometry(0.08, 0.15, 0.75, 8);
const puffGeo = new THREE.IcosahedronGeometry(0.45, 1);
const trunkMat = std(0x7c4d2b, 0.9);
const leafMats = [std(0x3f9b38, 0.82), std(0x52b748, 0.8), std(0x72cc50, 0.78)];

function buatPohon(x, z, i) {
  const p = new THREE.Group();
  p.position.set(x, -0.05, z);
  p.rotation.y = (i * 1.7) % (Math.PI * 2);
  p.scale.setScalar(0.92 + (i % 3) * 0.1);
  add(trunkGeo, trunkMat, 0, 0.05, 0, p).castShadow = true;
  const puffs = [
    [0, 0.62, 0, 1.05],
    [0.24, 0.52, 0.16, 0.72],
    [-0.22, 0.5, -0.14, 0.68],
    [0, 0.88, 0, 0.75],
  ];
  puffs.forEach(([px, py, pz, s], j) => {
    const m = add(puffGeo, leafMats[(i + j) % leafMats.length], px, py, pz, p);
    m.scale.setScalar(s);
    m.castShadow = true;
  });
  return p;
}

[-1, 1].forEach((side, sIdx) => [-9, -6.5, -4.2, 0.8, 3.2, 5.6, 7.8].forEach((z, i) => {
  const x = side * (5.9 + (i % 2) * 0.5);
  scene.add(buatPohon(x, z, i + sIdx * 3));
}));
const poleGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.5, 8), lampGeo = new THREE.SphereGeometry(0.14, 12, 12);
const poleMat = std(0x52607a, 0.5);
const glowMat = new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffd76a, emissiveIntensity: 1.5 });
for (const x of [-4.9, 4.9]) {
  add(poleGeo, poleMat, x, 0.45, -3.9).castShadow = true;
  add(lampGeo, glowMat, x, 1.25, -3.9);
}
