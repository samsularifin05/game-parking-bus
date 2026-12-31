import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, std, add } from './scene.js';
import { textTex } from './tekstur.js';
import { TAMPIL, LOKET } from './penumpang.js';

// pagar antrean (celah di ujung tempat berbelok)
const tiangGeo = new THREE.CylinderGeometry(0.05, 0.07, 0.45, 8);
const tiangMat = std(0xe8edf5, 0.3), taliMat = std(0xe5383b, 0.4);
[[-4.55, -0.35], [-5.5, 0.35]].forEach(([z, x]) => {
  add(new THREE.BoxGeometry(5.7, 0.02, 0.09), taliMat, x, -0.02, z);         // garis rata di lantai
  for (const ujung of [-3.45, 3.45])                                         // tiang hanya di luar antrean
    if (Math.sign(ujung) === Math.sign(x)) add(tiangGeo, tiangMat, ujung, 0.22, z).castShadow = true;
});

// loket tiket
add(new RoundedBoxGeometry(2, 1, 1, 3, 0.1), std(0x2f7de1, 0.4), LOKET.x, 0.5, -7.2).castShadow = true;
add(new THREE.BoxGeometry(1.4, 0.45, 0.06), std(0x1b2b44, 0.2), LOKET.x, 0.62, -6.68);
add(new THREE.BoxGeometry(1.6, 0.08, 0.3), std(0xffffff, 0.4), LOKET.x, 0.38, -6.59);
add(new RoundedBoxGeometry(2.3, 0.2, 1.3, 3, 0.08), std(0xffc21f, 0.4), LOKET.x, 1.12, -7.2).castShadow = true;
const papan = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('TIKET', 30, '#e5383b') }));
papan.position.set(LOKET.x, 1.7, -7.05);
papan.scale.set(1.3, 1.3, 1);
const sisa = new THREE.Sprite(new THREE.SpriteMaterial());
sisa.position.set(0.25, 1.35, -6.9);
sisa.scale.set(1.1, 1.1, 1);
scene.add(papan, sisa);
let sisaLama = -1;
export function updateLoket(menunggu) {
  const n = Math.max(0, menunggu - TAMPIL);
  if (n === sisaLama) return;
  sisaLama = n;
  sisa.visible = n > 0;
  sisa.material.map?.dispose();
  sisa.material.map = textTex('+' + n, 34, '#26314a');
  sisa.material.needsUpdate = true;
}
