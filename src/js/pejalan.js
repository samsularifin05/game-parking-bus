import { COLORS } from './config.js';
import { scene, tepiLayar } from './scene.js';
import { buatManusia, langkah } from './manusia.js';
import { pelintas, skala, masukKosong, lajuHalus } from './pelintas.js';
import { adaDiDepan } from './jalan.js';

const acakWarna = () => COLORS[Math.floor(Math.random() * COLORS.length)].hex;
const AWAL = [4, 18];   // detik sebelum pejalan pertama kali muncul

export const pejalan = AWAL.map((jeda, i) => {
  const o = buatManusia(acakWarna(), { perempuan: i === 1 });
  o.position.set(-40, -0.05, -0.8);
  o.visible = false;
  o.rotation.x = -0.55;   // dicondongkan supaya badannya terlihat dari kamera atas
  Object.assign(o.userData, { jeda, awal: jeda, kecepatan: 1.1 + i * 0.15, jarak: 0 });
  scene.add(o);
  pelintas.push(o);
  return o;
});

export function resetPejalan() {
  pejalan.forEach(o => Object.assign(o.userData, { jeda: o.userData.awal, laju: 0 }));
}

export function gerakPejalan(dt) {
  if (!dt) return;
  pejalan.forEach(o => {
    const d = o.userData, tepi = tepiLayar();
    if (d.jeda > 0) { d.jeda -= dt; o.visible = false; o.position.x = -tepi; d.laju = 0; return; }
    if (!o.visible && !masukKosong(o, tepi)) return;
    o.visible = true;
    o.scale.setScalar(0.82 * skala());
    const laju = lajuHalus(o, adaDiDepan(o) ? 0 : d.kecepatan, dt, 8);
    d.jarak += laju * dt;
    langkah(o, d.jarak * 8 / skala(), Math.min(1, laju / d.kecepatan));
    if (o.position.x > tepi) {
      d.jeda = 12 + Math.random() * 18;
      d.baju.color.setHex(acakWarna());
    }
  });
}
