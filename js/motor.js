import * as THREE from 'three';
import { S } from './state.js';
import { COLORS } from './config.js';
import { audioCtx } from './audio.js';
import { scene, std, add, hitam } from './scene.js';
import { adaDiDepan } from './jalan.js';

export const motor = new THREE.Group(), rodaMotor = [];
export const catMotor = std(0xe5383b, 0.3), jaket = std(0x2f9e68, 0.5), helm = std(0xffd21f, 0.25);
const bagianMotor = (geo, mat, x, y, z = 0, rz = 0) => {
  const m = add(geo, mat, x, y, z, motor);
  m.rotation.z = rz;
  m.castShadow = true;
  return m;
};
for (const x of [-0.42, 0.42]) {
  const roda = bagianMotor(new THREE.TorusGeometry(0.19, 0.07, 10, 20), hitam, x, 0.22);
  bagianMotor(new THREE.BoxGeometry(0.3, 0.04, 0.04), helm, x, 0.22);
  rodaMotor.push(roda, motor.children.at(-1));
}
bagianMotor(new THREE.CapsuleGeometry(0.15, 0.45, 6, 12), catMotor, 0, 0.42, 0, Math.PI / 2);
bagianMotor(new THREE.BoxGeometry(0.08, 0.4, 0.1), catMotor, 0.4, 0.5, 0, 0.35);       // garpu depan
bagianMotor(new THREE.BoxGeometry(0.07, 0.07, 0.5), hitam, 0.33, 0.73);                // setang
bagianMotor(new THREE.CapsuleGeometry(0.15, 0.28, 6, 12), jaket, -0.08, 0.82, 0, -0.35); // badan
bagianMotor(new THREE.SphereGeometry(0.19, 18, 14), helm, 0.05, 1.19);
bagianMotor(new THREE.BoxGeometry(0.08, 0.09, 0.24), hitam, 0.21, 1.19);               // kaca helm
for (const z of [-0.17, 0.17]) {
  bagianMotor(new THREE.CapsuleGeometry(0.055, 0.28, 4, 8), jaket, 0.14, 0.86, z, 1.15); // tangan
  bagianMotor(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), hitam, 0.1, 0.5, z, 0.7);     // kaki
}
motor.position.set(-12, 0, -0.8);
motor.scale.setScalar(1.05);
scene.add(motor);
let suara = null;
function mulaiSuara() {
  const mesin = audioCtx.createOscillator(), getar = audioCtx.createOscillator();
  const kuatGetar = audioCtx.createGain(), saring = audioCtx.createBiquadFilter(), volume = audioCtx.createGain();
  mesin.type = 'sawtooth'; mesin.frequency.value = 85;
  getar.type = 'square'; getar.frequency.value = 28;     // efek "brrm" knalpot
  kuatGetar.gain.value = 30;
  saring.type = 'lowpass'; saring.frequency.value = 650;
  volume.gain.value = 0;
  getar.connect(kuatGetar); kuatGetar.connect(mesin.frequency);
  mesin.connect(saring); saring.connect(volume); volume.connect(audioCtx.destination);
  mesin.start(); getar.start();
  return { mesin, getar, volume };
}
function aturSuara(x, jeda) {
  if (!suara) return;
  const dekat = Math.max(0, 1 - Math.abs(x) / 12);       // paling keras saat di tengah
  suara.volume.gain.setTargetAtTime(jeda ? 0 : 0.09 * dekat, audioCtx.currentTime, 0.05);
  suara.mesin.frequency.setTargetAtTime(x < 0 ? 95 : 78, audioCtx.currentTime, 0.2);
}
export function matikanSuara() {
  if (!suara) return;
  suara.mesin.stop(); suara.getar.stop(); suara.volume.disconnect();
  suara = null;
}
export function gerakMotor(dt, t) {
  if (S.jedaMotor > 0) { S.jedaMotor -= dt; return; }
  if (!suara && dt > 0) suara = mulaiSuara();
  aturSuara(motor.position.x, dt === 0);
  if (adaDiDepan(motor)) { motor.position.y = 0; return; }
  motor.position.x += 4.5 * dt;
  motor.position.y = Math.abs(Math.sin(t * 18)) * 0.03;
  rodaMotor.forEach(r => r.rotation.z -= dt * 18);
  if (motor.position.x > 12) {
    motor.position.x = -12;
    S.jedaMotor = 25 + Math.random() * 20;
    matikanSuara();
    catMotor.color.setHex(COLORS[Math.floor(Math.random() * COLORS.length)].hex);
  }
}
