import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, std, basic, add } from './scene.js';
import { buatManusia, langkah } from './manusia.js';
import { sedangHujan } from './fitur.js';

const jalanMat = std(0x475569, 0.85);
const garisMat = basic(0xe2e8f0);
const atapMerah = std(0xd9534f, 0.75);
const atapBiru = std(0x3b82f6, 0.75);
const atapKuning = std(0xf59e0b, 0.75);
const kayuMat = std(0x8a5a36, 0.8);
const kacaMat = std(0xa2daf4, 0.25);

function buatJalan(x, z, w, d) {
  add(new THREE.BoxGeometry(w, 0.08, d), jalanMat, x, -0.4, z);
}

// Jalan penghubung ke jalan besar & jalan kecil yang saling menyambung
buatJalan(-10.5, -1.9, 1.5, 19.8);
buatJalan(10.5, -3.9, 1.5, 15.8); // dari jalan atas (z=-11.8) ke tepi taman (z=4.0)
for (let z = -11.0; z <= 7.5; z += 1.2) {
  add(new THREE.BoxGeometry(0.08, 0.02, 0.5), garisMat, -10.5, -0.35, z);
  if (z <= 3.5) add(new THREE.BoxGeometry(0.08, 0.02, 0.5), garisMat, 10.5, -0.35, z);
}
// Jalan kecil menyambung sampai ke area loket & parkiran
buatJalan(-9.25, -7.0, 10.7, 1.0);
buatJalan(9.25, -7.0, 10.7, 1.0);
buatJalan(-10.0, 3.5, 9.2, 1.0);
buatJalan(10.0, 3.5, 9.2, 1.0);
// Jalan penghubung atas & bawah agar sisi kiri dan kanan tersambung
buatJalan(0, -11.2, 22.5, 1.2);
buatJalan(0, 9.0, 22.5, 1.2);

// Minimarket di sisi kiri bawah dekat jalan besar
function buatMinimarket(x, z) {
  const g = new THREE.Group();
  g.position.set(x, -0.4, z);
  scene.add(g);

  const dinding = add(new RoundedBoxGeometry(2.6, 1.4, 2.0, 3, 0.08), std(0xfffbeb, 0.7), 0, 0.7, 0, g);
  dinding.castShadow = true;
  add(new THREE.BoxGeometry(2.7, 0.22, 2.1), std(0xef4444, 0.6), 0, 1.45, 0, g).castShadow = true;
  // Kanopi depan
  add(new THREE.BoxGeometry(2.4, 0.1, 0.65), std(0x3b82f6, 0.5), 0, 1.05, 1.2, g).castShadow = true;
  // Pintu & kaca depan
  add(new THREE.BoxGeometry(0.6, 0.85, 0.06), kacaMat, -0.45, 0.45, 1.01, g);
  add(new THREE.BoxGeometry(1.0, 0.6, 0.06), kacaMat, 0.55, 0.55, 1.01, g);
  // Papan nama atas
  add(new RoundedBoxGeometry(1.8, 0.35, 0.12, 2, 0.04), std(0xfacc15, 0.4), 0, 1.72, 0.9, g).castShadow = true;
}

// Rumah di kotak kosong
const pintuRumah = [];
function buatRumah(x, z, warnaDinding, matAtap, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, -0.4, z);
  g.rotation.y = rotY;
  scene.add(g);

  add(new RoundedBoxGeometry(1.8, 1.15, 1.6, 3, 0.06), std(warnaDinding, 0.75), 0, 0.58, 0, g).castShadow = true;
  const atap = add(new THREE.ConeGeometry(1.45, 0.85, 4), matAtap, 0, 1.55, 0, g);
  atap.rotation.y = Math.PI / 4;
  atap.castShadow = true;

  // Lubang pintu gelap + engsel pintu agar bisa terbuka halus
  add(new THREE.BoxGeometry(0.38, 0.65, 0.04), std(0x1e293b, 0.9), 0, 0.33, 0.79, g);
  const engsel = new THREE.Group();
  engsel.position.set(-0.19, 0.33, 0.81);
  g.add(engsel);
  add(new THREE.BoxGeometry(0.38, 0.65, 0.05), kayuMat, 0.19, 0, 0, engsel);

  const depan = new THREE.Vector3(0, 0, 0.9).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  pintuRumah.push({ x: x + depan.x, z: z + depan.z, engsel });

  for (const wx of [-0.52, 0.52]) {
    add(new THREE.BoxGeometry(0.32, 0.32, 0.06), kacaMat, wx, 0.65, 0.81, g);
  }
}

buatMinimarket(-8.3, 1.3);
buatRumah(-13.0, 1.3, 0xfef3c7, atapMerah, 0);
buatRumah(-13.0, 5.7, 0xdbeafe, atapBiru, Math.PI);
buatRumah(-8.3, 5.7, 0xfce7f3, atapKuning, Math.PI);

buatRumah(-13.0, -5.2, 0xdcfce7, atapMerah, 0);
buatRumah(-8.3, -5.2, 0xfef3c7, atapBiru, 0);
buatRumah(8.3, -5.2, 0xfce7f3, atapKuning, 0);
buatRumah(13.0, -5.2, 0xdbeafe, atapMerah, 0);
buatRumah(13.0, 1.3, 0xfef3c7, atapBiru, 0);

// Taman di sisi kanan bawah dengan orang duduk dan anak bermain
const taman = new THREE.Group();
taman.position.set(11.0, -0.4, 5.8);
scene.add(taman);

add(new RoundedBoxGeometry(6.4, 0.08, 3.4, 3, 0.2), std(0x86efac, 0.9), 0, 0.02, 0, taman);
add(new RoundedBoxGeometry(2.2, 0.09, 1.6, 2, 0.15), std(0xfde68a, 0.85), 1.3, 0.03, 0.2, taman);

function buatBangku(x, z, rotY = 0) {
  const b = new THREE.Group();
  b.position.set(x, 0.06, z);
  b.rotation.y = rotY;
  taman.add(b);
  add(new THREE.BoxGeometry(1.1, 0.08, 0.42), kayuMat, 0, 0.26, 0, b).castShadow = true;
  add(new THREE.BoxGeometry(1.1, 0.3, 0.07), kayuMat, 0, 0.45, -0.18, b).castShadow = true;
  for (const kx of [-0.45, 0.45]) add(new THREE.BoxGeometry(0.08, 0.26, 0.36), std(0x334155, 0.6), kx, 0.13, 0, b);
}

buatBangku(-1.6, -0.7, 0);
buatBangku(-1.6, 0.9, Math.PI);

// Orang duduk di bangku taman
const duduk1 = buatManusia(0x3b82f6, { perempuan: false });
duduk1.position.set(-1.6, 0.12, -0.65);
duduk1.rotation.y = -Math.PI / 2;
duduk1.scale.setScalar(0.75);
langkah(duduk1, 0, 0, true, 1);
taman.add(duduk1);

const duduk2 = buatManusia(0xec4899, { perempuan: true });
duduk2.position.set(-1.6, 0.12, 0.85);
duduk2.rotation.y = Math.PI / 2;
duduk2.scale.setScalar(0.75);
langkah(duduk2, 0, 0, true, 1);
taman.add(duduk2);

const dudukList = [
  { mesh: duduk1, x0: -1.6, z0: -0.65, rot0: -Math.PI / 2 },
  { mesh: duduk2, x0: -1.6, z0: 0.85, rot0: Math.PI / 2 },
];

// Jungkat-jungkit di taman
const jungkat = new THREE.Group();
jungkat.position.set(-0.65, 0.25, 0.1);
taman.add(jungkat);
add(new THREE.CylinderGeometry(0.1, 0.14, 0.24, 8), std(0x475569, 0.7), -0.65, 0.12, 0.1, taman);
add(new THREE.BoxGeometry(1.3, 0.08, 0.26), std(0xef4444, 0.5), 0, 0, 0, jungkat).castShadow = true;

// Anak-anak & pengunjung taman dengan aktivitas acak (main bola, jalan, senam, lari-lari)
const bola = add(new THREE.SphereGeometry(0.18, 12, 10), std(0xf97316, 0.4), 1.3, 0.24, 0.2, taman);
bola.castShadow = true;

const wargaTaman = [
  { mesh: buatManusia(0x22c55e, { anak: true }), skala: 0.62, mode: 'bola', sisa: 5, sudut: 0, targetX: 0.8, targetZ: 0.4 },
  { mesh: buatManusia(0xfacc15, { perempuan: true, anak: true }), skala: 0.62, mode: 'jalan', sisa: 4, sudut: Math.PI, targetX: -0.2, targetZ: -0.8 },
  { mesh: buatManusia(0x06b6d4, { anak: true }), skala: 0.62, mode: 'bola', sisa: 6, sudut: Math.PI / 2, targetX: 2.1, targetZ: -0.5 },
];
wargaTaman.forEach((w, i) => {
  w.mesh.scale.setScalar(w.skala);
  w.mesh.position.set(1.3 + Math.cos(i) * 0.7, 0.08, 0.2 + Math.sin(i) * 0.5);
  taman.add(w.mesh);
});

function buatPeliharaan(warna) {
  const g = new THREE.Group();
  const mat = std(warna, 0.7);
  add(new THREE.CapsuleGeometry(0.11, 0.2, 4, 8), mat, 0, 0.18, 0, g).rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.11, 10, 8), mat, 0.18, 0.28, 0, g).castShadow = true;
  const ekor = add(new THREE.BoxGeometry(0.05, 0.12, 0.04), std(0x3f2e21, 0.8), -0.18, 0.26, 0, g);
  ekor.rotation.z = -0.5;
  const kaki = [];
  for (const lx of [-0.1, 0.1]) for (const lz of [-0.06, 0.06]) {
    const k = add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), mat, lx, 0.07, lz, g);
    kaki.push(k);
  }
  g.userData = { kaki, ekor };
  return g;
}

// Graf simpul jalan agar warga bisa menelusuri semua jalan hingga ke taman
const simpulJalan = [
  { x: -13.8, z: -7.0, tetangga: [1] },           // 0: kiri atas ujung
  { x: -10.5, z: -7.0, tetangga: [0, 2, 3, 16] }, // 1: simpang kiri atas
  { x: -7.8, z: -7.0, tetangga: [1] },            // 2: kiri atas dalam
  { x: -10.5, z: -2.5, tetangga: [1, 4] },        // 3: simpang jalan besar kiri
  { x: -10.5, z: 3.5, tetangga: [3, 5, 7, 8] },   // 4: simpang kiri bawah
  { x: -13.8, z: 3.5, tetangga: [4] },            // 5: kiri bawah ujung
  { x: 10.5, z: -2.5, tetangga: [9, 12] },        // 6: simpang jalan besar kanan
  { x: -7.8, z: 3.5, tetangga: [4] },             // 7: kiri bawah dalam
  { x: -10.5, z: 6.5, tetangga: [4] },            // 8: kiri bawah selatan
  { x: 10.5, z: -7.0, tetangga: [6, 10, 11, 17] }, // 9: simpang kanan atas
  { x: 7.8, z: -7.0, tetangga: [9] },             // 10: kanan atas dalam
  { x: 13.8, z: -7.0, tetangga: [9] },            // 11: kanan atas ujung
  { x: 10.5, z: 3.5, tetangga: [6, 13, 14, 15] }, // 12: simpang kanan bawah
  { x: 7.8, z: 3.5, tetangga: [12] },             // 13: kanan bawah dalam
  { x: 13.8, z: 3.5, tetangga: [12] },            // 14: kanan bawah ujung
  { x: 10.5, z: 5.4, tetangga: [12] },            // 15: taman bermain
  { x: -10.5, z: -11.2, tetangga: [1, 17] },      // 16: jalan atas kiri
  { x: 10.5, z: -11.2, tetangga: [9, 16] },       // 17: jalan atas kanan
];

function cariRute(awal, tujuan) {
  const q = [[awal]], visited = new Set([awal]);
  while (q.length) {
    const path = q.shift(), last = path[path.length - 1];
    if (last === tujuan) return path.slice(1);
    for (const next of simpulJalan[last].tetangga) {
      if (!visited.has(next)) { visited.add(next); q.push([...path, next]); }
    }
  }
  return [];
}

// Orang berjalan menelusuri semua jalan, masuk rumah, ke taman, dan bawa peliharaan
const pejalanPerumahan = [
  { mesh: buatManusia(0xf97316, { perempuan: true }), pet: buatPeliharaan(0xd97706), node: 5, rute: [], mode: 'jalan', sisa: 6 },
  { mesh: buatManusia(0x6366f1, { perempuan: false }), pet: null, node: 0, rute: [], mode: 'jalan', sisa: 4 },
  { mesh: buatManusia(0x14b8a6, { perempuan: true }), pet: buatPeliharaan(0xf8fafc), node: 11, rute: [], mode: 'jalan', sisa: 7 },
  { mesh: buatManusia(0xeab308, { perempuan: false }), pet: null, node: 8, rute: [], mode: 'jalan', sisa: 5 },
];
export const hewanPeliharaan = [];
pejalanPerumahan.forEach(p => {
  const start = simpulJalan[p.node];
  p.mesh.scale.setScalar(0.75);
  p.mesh.position.set(start.x, -0.34, start.z);
  p.targetX = start.x;
  p.targetZ = start.z;
  scene.add(p.mesh);
  if (p.pet) {
    p.pet.position.set(start.x - 0.5, -0.4, start.z);
    scene.add(p.pet);
    hewanPeliharaan.push(p.pet);
  }
});

export let lampuHijau = false;
let timerLampu = 5;
const lampuMerahMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 });
const lampuHijauMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1 });

for (const lx of [-9.4, 9.4]) {
  add(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 8), std(0x334155, 0.6), lx, 0.25, -0.65).castShadow = true;
  add(new THREE.BoxGeometry(0.22, 0.44, 0.18), std(0x1e293b, 0.6), lx, 0.95, -0.65).castShadow = true;
  add(new THREE.SphereGeometry(0.07, 10, 10), lampuMerahMat, lx, 1.05, -0.55);
  add(new THREE.SphereGeometry(0.07, 10, 10), lampuHijauMat, lx, 0.85, -0.55);
}

export function updateKota(dt, t) {
  if (!dt) return;
  timerLampu -= dt;
  if (timerLampu <= 0) {
    lampuHijau = !lampuHijau;
    timerLampu = lampuHijau ? 4.5 : 6.0;
    lampuMerahMat.emissiveIntensity = lampuHijau ? 0.1 : 1.6;
    lampuHijauMat.emissiveIntensity = lampuHijau ? 1.6 : 0.1;
  }

  // Gerak orang menelusuri semua jalan, masuk/keluar rumah, ke taman, & bawa peliharaan
  pejalanPerumahan.forEach((p, idx) => {
    p.sisa -= dt;
    if (p.mode === 'dalam') {
      p.mesh.visible = false;
      if (p.pet) p.pet.visible = false;
      if (!sedangHujan && p.sisa <= 0) {
        p.mode = 'jalan';
        p.mesh.visible = true;
        if (p.pet) p.pet.visible = true;
        const tujuan = Math.floor(Math.random() * simpulJalan.length);
        p.rute = cariRute(p.node, tujuan);
        p.sisa = 6 + Math.random() * 6;
      }
      return;
    }

    if (sedangHujan && p.mode === 'jalan' && pintuRumah.length) {
      let terdekat = pintuRumah[0], minJarak = Infinity;
      for (const r of pintuRumah) {
        const j = Math.hypot(r.x - p.mesh.position.x, r.z - p.mesh.position.z);
        if (j < minJarak) { minJarak = j; terdekat = r; }
      }
      p.mode = 'masuk';
      p.targetX = terdekat.x;
      p.targetZ = terdekat.z;
    }

    const dx = p.targetX - p.mesh.position.x;
    const dz = p.targetZ - p.mesh.position.z;
    const jarak = Math.hypot(dx, dz);
    const mauNyebrang = !lampuHijau && Math.abs(p.targetZ + 2.5) < 1.85 && Math.abs(p.mesh.position.z + 2.5) >= 1.85;
    if (mauNyebrang) {
      langkah(p.mesh, 0, 0);
      return;
    }
    if (jarak > 0.1) {
      const step = Math.min(jarak, dt * 1.15);
      p.mesh.position.x += (dx / jarak) * step;
      p.mesh.position.z += (dz / jarak) * step;
      const diJalanUtama = Math.abs(p.mesh.position.z + 2.5) < 1.85;
      const diAreaTunggu = p.mesh.position.z < -3.8 && Math.abs(p.mesh.position.x) < 4.2;
      p.mesh.position.y = (diJalanUtama || diAreaTunggu) ? -0.03 : -0.34;
      p.mesh.rotation.y = Math.atan2(-dz, dx);
      langkah(p.mesh, t * 5.8 + idx, 1);
      if (p.pet) {
        const px = p.mesh.position.x - (dx / jarak) * 0.55;
        const pz = p.mesh.position.z - (dz / jarak) * 0.55;
        const petTinggi = Math.abs(pz + 2.5) < 1.85 || (pz < -3.8 && Math.abs(px) < 4.2);
        p.pet.position.x += (px - p.pet.position.x) * Math.min(1, dt * 6);
        p.pet.position.z += (pz - p.pet.position.z) * Math.min(1, dt * 6);
        p.pet.position.y = (petTinggi ? -0.04 : -0.36) + Math.abs(Math.sin(t * 10 + idx)) * 0.035;
        p.pet.rotation.y = p.mesh.rotation.y;
        const ayun = Math.sin(t * 12 + idx) * 0.55;
        const { kaki, ekor } = p.pet.userData;
        kaki[0].rotation.z = ayun; kaki[3].rotation.z = ayun;
        kaki[1].rotation.z = -ayun; kaki[2].rotation.z = -ayun;
        ekor.rotation.y = Math.sin(t * 14 + idx) * 0.45;
      }
    } else if (p.mode === 'masuk') {
      p.mode = 'dalam';
      p.sisa = 2.5 + Math.random() * 3;
    } else if (p.rute.length > 0) {
      p.node = p.rute.shift();
      p.targetX = simpulJalan[p.node].x;
      p.targetZ = simpulJalan[p.node].z;
    } else {
      if (p.sisa <= 0 && Math.random() < 0.35) {
        const dekat = pintuRumah.filter(r => Math.hypot(r.x - p.mesh.position.x, r.z - p.mesh.position.z) < 4.5);
        if (dekat.length) {
          const rumah = dekat[Math.floor(Math.random() * dekat.length)];
          p.mode = 'masuk';
          p.targetX = rumah.x;
          p.targetZ = rumah.z;
          return;
        }
      }
      const tujuan = Math.random() < 0.3 ? 15 : Math.floor(Math.random() * simpulJalan.length);
      p.rute = cariRute(p.node, tujuan);
      if (p.rute.length) {
        p.node = p.rute.shift();
        p.targetX = simpulJalan[p.node].x;
        p.targetZ = simpulJalan[p.node].z;
      }
    }
  });

  // Animasi pintu rumah terbuka halus saat ada orang mendekat/keluar
  pintuRumah.forEach(r => {
    const terbuka = pejalanPerumahan.some(p =>
      p.mesh.visible && Math.hypot(p.mesh.position.x - r.x, p.mesh.position.z - r.z) < 1.15
    );
    const targetRot = terbuka ? -Math.PI * 0.52 : 0;
    r.engsel.rotation.y += (targetRot - r.engsel.rotation.y) * Math.min(1, dt * 7);
  });

  // Aktivitas acak di taman (berjalan masuk rumah saat hujan, bermain/jalan saat cerah)
  const pintuTamanX = 2.0, pintuTamanZ = -3.6;
  dudukList.forEach((d, idx) => {
    const tx = sedangHujan ? pintuTamanX : d.x0;
    const tz = sedangHujan ? pintuTamanZ : d.z0;
    const dx = tx - d.mesh.position.x;
    const dz = tz - d.mesh.position.z;
    const jarak = Math.hypot(dx, dz);
    if (jarak > 0.2) {
      d.mesh.visible = true;
      const step = Math.min(jarak, dt * 1.4);
      d.mesh.position.x += (dx / jarak) * step;
      d.mesh.position.z += (dz / jarak) * step;
      d.mesh.rotation.y = Math.atan2(-dz, dx);
      langkah(d.mesh, t * 6 + idx, 1);
    } else if (sedangHujan) {
      d.mesh.visible = false;
    } else {
      d.mesh.visible = true;
      d.mesh.rotation.y = d.rot0;
      langkah(d.mesh, 0, 0, true, 1);
    }
  });

  let adaMainBola = false;
  wargaTaman.forEach((w, i) => {
    if (sedangHujan) {
      const dx = pintuTamanX - w.mesh.position.x;
      const dz = pintuTamanZ - w.mesh.position.z;
      const jarak = Math.hypot(dx, dz);
      if (jarak > 0.2) {
        w.mesh.visible = true;
        const step = Math.min(jarak, dt * 1.5);
        w.mesh.position.x += (dx / jarak) * step;
        w.mesh.position.z += (dz / jarak) * step;
        w.mesh.rotation.y = Math.atan2(-dz, dx);
        langkah(w.mesh, t * 6.5 + i, 1);
      } else {
        w.mesh.visible = false;
      }
      return;
    }
    w.mesh.visible = true;
    w.sisa -= dt;
    if (w.sisa <= 0) {
      const opsi = ['bola', 'jalan', 'senam', 'kejar'];
      w.mode = opsi[Math.floor(Math.random() * opsi.length)];
      w.sisa = 3.5 + Math.random() * 4.5;
      if (w.mode === 'jalan') {
        w.targetX = -0.4 + Math.random() * 2.8;
        w.targetZ = -1.1 + Math.random() * 2.2;
      }
    }
    if (w.mode === 'bola') {
      adaMainBola = true;
      w.sudut += dt * (1.5 + i * 0.15);
      w.mesh.position.x = 1.3 + Math.cos(w.sudut) * 0.75;
      w.mesh.position.z = 0.2 + Math.sin(w.sudut) * 0.55;
      w.mesh.position.y = 0.08;
      w.mesh.rotation.y = -w.sudut - Math.PI / 2;
      langkah(w.mesh, t * 7, 1);
    } else if (w.mode === 'senam') {
      w.mesh.position.y = 0.08 + Math.abs(Math.sin(t * 5 + i)) * 0.18;
      w.mesh.rotation.y = -Math.PI / 2;
      langkah(w.mesh, t * 10, 0.8);
    } else if (w.mode === 'kejar') {
      w.sudut += dt * 1.8;
      const nx = 0.5 + Math.cos(w.sudut) * 1.4;
      const nz = 0.1 + Math.sin(w.sudut * 2) * 0.7;
      w.mesh.rotation.y = Math.atan2(-(nz - w.mesh.position.z), nx - w.mesh.position.x);
      w.mesh.position.set(nx, 0.08, nz);
      langkah(w.mesh, t * 9, 1);
    } else {
      w.mesh.position.y = 0.08;
      const dx = w.targetX - w.mesh.position.x;
      const dz = w.targetZ - w.mesh.position.z;
      const jarak = Math.hypot(dx, dz);
      if (jarak > 0.08) {
        const step = Math.min(jarak, dt * 0.85);
        w.mesh.position.x += (dx / jarak) * step;
        w.mesh.position.z += (dz / jarak) * step;
        w.mesh.rotation.y = Math.atan2(-dz, dx);
        langkah(w.mesh, t * 5, 1);
      } else {
        langkah(w.mesh, 0, 0);
      }
    }
  });

  bola.position.y = adaMainBola ? 0.24 + Math.abs(Math.sin(t * 4)) * 0.22 : 0.24;
  jungkat.rotation.z = Math.sin(t * 2.2) * 0.18;
}
