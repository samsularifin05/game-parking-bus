import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { $ } from './ui.js';

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(40, innerWidth / (innerHeight - 104), 0.1, 100);
camera.position.set(0, 21, 8.4);
camera.lookAt(0, 0, -0.6);
export const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight - 104);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('canvas-container').appendChild(renderer.domElement);

export const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x8fae6a, 0.8);
scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff0d0, 2.2);
sun.position.set(-9, 18, 8);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 3;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 4, far: 42 });
scene.add(sun);

// batas luar layar di jalur motor/bakso, mengikuti lebar browser
export const tepiLayar = () => { camera.updateMatrixWorld(); return 1 / new THREE.Vector3(1, 0, -0.8).project(camera).x + 1.5; };
export const std = (color, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness });
export const basic = color => new THREE.MeshBasicMaterial({ color });
export function add(geo, mat, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const hitam = std(0x1d2129, 0.6);
