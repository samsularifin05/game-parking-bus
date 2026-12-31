import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORS } from './config.js';
import { asetTex } from './aset.js';
import { std, basic, add } from './scene.js';
import { mysteryTex, arrowTex } from './tekstur.js';

const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 14).rotateZ(Math.PI / 2);
const wheelMat = std(0x22262e, 0.7);
const glassMat = new THREE.MeshStandardMaterial({ color: 0x1b2b44, roughness: 0.15, metalness: 0.4 });
const lightMat = basic(0xfff8b8);
const bodyGeo = new RoundedBoxGeometry(0.84, 0.56, 1.56, 3, 0.14);
const windGeo = new RoundedBoxGeometry(0.68, 0.24, 0.1, 2, 0.04);
const winGeo = new THREE.BoxGeometry(0.04, 0.2, 0.28);
const headlightGeo = new THREE.SphereGeometry(0.06, 8, 8);
const roofGeo = new THREE.PlaneGeometry(0.56, 0.66);

const ASET_ASLI = new Set(['merah', 'biru', 'kuning', 'hijau', 'ungu', 'pink', 'krem']);
const busTex = new Map(COLORS.map(c => [c.name, ASET_ASLI.has(c.name) ? asetTex(`bus-${c.name}-sedang`) : arrowTex]));
export function pakaiAset(roof, col) {
  const punyaAset = ASET_ASLI.has(col.name);
  roof.material.map = busTex.get(col.name);
  roof.material.toneMapped = false;
  roof.material.alphaTest = punyaAset ? 0.5 : 0.1;
  roof.material.needsUpdate = true;
  if (punyaAset) {
    roof.scale.set(1.02 / 0.56, 1.68 / 0.66, 1);
    roof.position.y = 0.67;
  } else {
    roof.scale.set(1, 1, 1);
    roof.position.y = 0.65;
  }
}

export function createBus3D(col, isMystery, angle) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: isMystery ? 0x6b7280 : col.hex, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 });
  add(bodyGeo, bodyMat, 0, 0.36, 0, g).castShadow = true;
  add(windGeo, glassMat, 0, 0.46, -0.75, g);
  for (const s of [-0.42, 0.42]) for (const z of [-0.36, 0.02, 0.4]) add(winGeo, glassMat, s, 0.44, z, g);
  for (const x of [-0.26, 0.26]) add(headlightGeo, lightMat, x, 0.24, -0.78, g);
  for (const x of [-0.42, 0.42]) for (const z of [-0.44, 0.44]) add(wheelGeo, wheelMat, x, 0.18, z, g);
  const roof = add(roofGeo, new THREE.MeshBasicMaterial({ map: isMystery ? mysteryTex : arrowTex, transparent: true }), 0, 0.65, 0, g);
  roof.rotation.x = -Math.PI / 2;
  if (!isMystery) pakaiAset(roof, col);
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true }));
  badge.position.set(0, 0.95, 0.85);
  badge.visible = false;
  g.add(badge);
  Object.assign(g.userData, { bodyMat, roof, badge });
  g.rotation.y = angle;
  return g;
}
