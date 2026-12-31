import * as THREE from 'three';
import { COLORS } from './config.js';
import { std } from './scene.js';
import { textTex } from './tekstur.js';
import { buatManusia, langkah, ekspresi } from './manusia.js';

const bajuMat = new Map(COLORS.map(c => [c.name, std(c.hex, 0.5)]));
const zzzMat = new THREE.SpriteMaterial({ map: textTex('Zz', 56, '#5b6bd6'), depthTest: false });
const MAKS_TIDUR = 1;          // paling banyak yang ketiduran bersamaan
const HADAP = -Math.PI / 2;   // menghadap kamera
const acak = (a, b) => a + Math.random() * (b - a);

export function createPax3D(col, jenis) {
  const g = new THREE.Group(), condong = new THREE.Group();
  const anak = jenis.startsWith('anak'), perempuan = jenis === 'wanita' || jenis === 'anakp';
  const orang = buatManusia(bajuMat.get(col.name), { perempuan, anak, bayangan: false });
  orang.scale.setScalar(anak ? 0.53 : 0.68);
  orang.rotation.y = HADAP;
  condong.rotation.x = -0.45;            // dicondongkan supaya wajah terlihat dari atas
  condong.add(orang);
  const zzz = new THREE.Sprite(zzzMat);
  zzz.scale.set(0.6, 0.6, 1);
  zzz.visible = false;
  g.add(condong, zzz);
  g.userData = { orang, zzz, fase: acak(0, 6), diam: 0, lelah: acak(6, 30), duduk: 0, gaya: 'biasa', sisaGaya: acak(1, 6), jarak: 0, tidur: false, batasTidur: acak(45, 85), kaget: 0 };
  return g;
}

const GAYA = ['biasa', 'biasa', 'senang', 'lambai', 'tengok', 'lompat', 'kesal', 'lap'];

// dipanggil saat pemain mengetuk penumpang yang ketiduran
export function bangunkan(g) {
  Object.assign(g.userData, { tidur: false, diam: 0, kaget: 1.2, batasTidur: acak(55, 95) });
  g.userData.zzz.visible = false;
}

// gerak: jarak yang ditempuh frame ini; arah: sudut hadap saat berjalan
export function animasiPax(g, dt, { gerak = 0, arah = HADAP, bicara = false, jumlahTidur = MAKS_TIDUR } = {}) {
  if (!dt) return;
  const d = g.userData, orang = d.orang, { lengan, kepala, tubuh } = orang.userData;
  const jalan = gerak > 0.004;
  d.fase += dt;
  d.diam = jalan ? 0 : d.diam + dt;
  d.jarak += gerak;
  if (jalan && d.duduk > 0) d.lelah = acak(8, 30);
  if (!d.tidur && !jalan && !bicara && d.diam > d.batasTidur && jumlahTidur < MAKS_TIDUR) d.tidur = true;
  d.kaget = Math.max(0, d.kaget - dt);
  const mauDuduk = !jalan && !bicara && (d.tidur || d.diam > d.lelah) ? 1 : 0;
  d.duduk += (mauDuduk - d.duduk) * (1 - Math.exp(-6 * dt));
  if ((d.sisaGaya -= dt) <= 0) {
    d.gaya = GAYA[Math.floor(Math.random() * GAYA.length)];
    d.sisaGaya = acak(1.5, 4);
  }

  const sudut = jalan ? arah : HADAP + (mauDuduk ? 0.55 : 0);
  orang.rotation.y += Math.atan2(Math.sin(sudut - orang.rotation.y), Math.cos(sudut - orang.rotation.y)) * (1 - Math.exp(-10 * dt));
  kepala.rotation.set(0, 0, 0);
  langkah(orang, d.jarak * 11, jalan ? 1 : 0, true, d.duduk);

  let muka = d.diam > d.lelah * 0.6 ? 'capek' : 'biasa';
  if (d.tidur) {                  // tetap merem walau antrean bergeser, sampai diketuk
    muka = 'tidur';
    kepala.rotation.x = 0.35;
  } else if (d.kaget > 0) {
    muka = 'kaget';
    tubuh.position.y += Math.abs(Math.sin(d.kaget * 8)) * 0.14;
  } else if (jalan) muka = 'senang';
  else if (bicara) {
    muka = Math.sin(d.fase * 14) > 0 ? 'kaget' : muka;
    lengan[1].rotation.set(-2.4 + Math.sin(d.fase * 10) * 0.35, 0, 0);
  } else if (d.duduk < 0.2) {
    tubuh.position.y += Math.sin(d.fase * 2.5) * 0.012;       // napas
    if (d.gaya === 'lambai') { muka = 'senang'; lengan[1].rotation.x = -2.5 + Math.sin(d.fase * 12) * 0.35; }
    else if (d.gaya === 'tengok') kepala.rotation.y = Math.sin(d.fase * 2.5) * 0.7;
    else if (d.gaya === 'lompat') { muka = 'senang'; tubuh.position.y += Math.abs(Math.sin(d.fase * 7)) * 0.12; }
    else if (d.gaya === 'kesal') { muka = 'kesal'; kepala.rotation.y = Math.sin(d.fase * 9) * 0.2; }
    else if (d.gaya === 'lap') { muka = 'capek'; lengan[1].rotation.set(-2.5, 0, 0.9 + Math.sin(d.fase * 8) * 0.15); }
    else if (d.gaya === 'senang') muka = 'senang';
  }
  if (muka === 'biasa' && d.fase % 3.5 < 0.14) muka = 'kedip';
  ekspresi(orang, muka);
  d.zzz.visible = d.tidur;
  d.zzz.position.set(0.2, 1.1 + Math.sin(d.fase * 5) * 0.06, 0);   // berdenyut supaya mudah diketuk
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
