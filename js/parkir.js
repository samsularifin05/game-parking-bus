import * as THREE from 'three';
import { scene, std, add } from './scene.js';
import { lockTex } from './tekstur.js';

export const slotPositions = [], slotState = [], lockMeshes = [];
export const slotLocked = [false, false, false, false, true, true, true];
slotLocked.forEach((locked, i) => {
  const x = -3.9 + i * 1.3, z = -2.65;
  slotPositions.push(new THREE.Vector3(x, 0, z));
  slotState.push(null);
  add(new THREE.BoxGeometry(1.06, 0.04, 1.55), std(locked ? 0x3b4e73 : 0x4b638c), x, -0.06, z);
  const lock = new THREE.Sprite(new THREE.SpriteMaterial({ map: lockTex }));
  lock.position.set(x, 0.25, z);
  lock.scale.set(0.95, 0.95, 1);
  lock.visible = locked;
  lock.userData.slotIdx = i;
  scene.add(lock);
  lockMeshes.push(lock);
});
