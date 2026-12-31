import { S } from './state.js';

// semua yang melintas di jalan (motor, bakso, pejalan kaki) mendaftar di sini
export const pelintas = [];
// ukuran dan kecepatan diatur di satu tempat
export const skala = () => Math.min(1, Math.max(0.75, S.cell / 1.75));
// jangan muncul kalau titik masuk masih dipakai
export const masukKosong = (o, tepi) => !pelintas.some(l => l !== o && l.visible && l.position.x + tepi < 1.9);
// kecepatan berubah halus: tidak langsung melaju atau berhenti mendadak
export function lajuHalus(o, target, dt, rem = 6) {
  const lama = o.userData.laju || 0;
  o.userData.laju = lama + (target - lama) * (1 - Math.exp(-rem * dt));
  o.position.x += o.userData.laju * dt;
  return o.userData.laju;
}
