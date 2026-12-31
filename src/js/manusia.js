import * as THREE from 'three';
import { std, add } from './scene.js';
import { wajah } from './wajah.js';

const kulit = std(0xffd2a6, 0.55), celana = std(0x27375c, 0.6), sepatu = std(0x1d2129, 0.6), bangku = std(0x8a5a36, 0.8);
const rambutPria = std(0x2b1d16, 0.8), rambutWanita = std(0x5b3423, 0.8);
const kapsul = (r, p) => new THREE.CapsuleGeometry(r, p, 3, 8);
const pahaGeo = kapsul(0.065, 0.16).translate(0, -0.11, 0), betisGeo = kapsul(0.055, 0.16).translate(0, -0.11, 0);
const lenganGeo = kapsul(0.048, 0.24).translate(0, -0.14, 0);
const badanGeo = kapsul(0.15, 0.22), kepalaGeo = new THREE.SphereGeometry(0.21, 16, 12);
const tanganGeo = new THREE.SphereGeometry(0.056, 8, 6), sanggulGeo = new THREE.SphereGeometry(0.1, 10, 8);
const rambutGeo = new THREE.SphereGeometry(0.224, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42);
const urainGeo = new THREE.CapsuleGeometry(0.17, 0.2, 3, 10).scale(0.65, 1, 1.15);
const rokGeo = new THREE.CylinderGeometry(0.13, 0.27, 0.36, 14);
const sepatuGeo = new THREE.BoxGeometry(0.15, 0.06, 0.1), topiGeo = new THREE.BoxGeometry(0.16, 0.03, 0.22);
const bangkuGeo = new THREE.BoxGeometry(0.34, 0.2, 0.42), wajahGeo = new THREE.PlaneGeometry(0.34, 0.34);

const bagian = (geo, mat, x, y, z, induk) => {
  const m = add(geo, mat, x, y, z, induk);
  m.castShadow = true;
  return m;
};
const sendi = (x, y, z, induk) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  induk.add(g);
  return g;
};

// orang 3D bersendi (pinggul, lutut, bahu, leher), menghadap ke arah +x
export function buatManusia(warna, { perempuan = false, anak = false, bayangan = true } = {}) {
  const orang = new THREE.Group(), tubuh = new THREE.Group();
  orang.add(tubuh);
  const baju = warna.isMaterial ? warna : std(warna, 0.5);
  bagian(badanGeo, baju, 0, 0.73, 0, tubuh);
  if (perempuan) bagian(rokGeo, baju, 0, 0.6, 0, tubuh);
  const kepala = sendi(0, 1.13, 0, tubuh);
  bagian(kepalaGeo, kulit, 0, 0, 0, kepala);
  const rambut = perempuan ? rambutWanita : rambutPria;
  if (anak && !perempuan) {                      // anak laki-laki bertopi
    bagian(rambutGeo, baju, 0, 0.01, 0, kepala).rotation.z = 0.3;
    bagian(topiGeo, baju, 0.2, 0.11, 0, kepala);
  } else bagian(rambutGeo, rambut, -0.012, 0.012, 0, kepala).rotation.z = 0.42;
  if (perempuan) {
    if (anak) for (const z of [-0.23, 0.23]) bagian(sanggulGeo, rambut, -0.02, 0.1, z, kepala);
    else {
      bagian(urainGeo, rambut, -0.13, -0.09, 0, kepala);                       // rambut panjang
      bagian(sanggulGeo, baju, 0.02, 0.19, 0.15, kepala).scale.setScalar(0.55); // pita
    }
  }
  const muka = add(wajahGeo, wajah('biasa', perempuan), 0.222, -0.015, 0, kepala);
  muka.rotation.y = Math.PI / 2;
  muka.receiveShadow = false;
  const kaki = [-0.08, 0.08].map(z => {
    const pinggul = sendi(0, 0.53, z, tubuh);
    bagian(pahaGeo, perempuan ? kulit : celana, 0, 0, 0, pinggul);
    const lutut = sendi(0, -0.23, 0, pinggul);
    bagian(betisGeo, perempuan ? kulit : celana, 0, 0, 0, lutut);
    bagian(sepatuGeo, sepatu, 0.03, -0.26, 0, lutut);
    return { pinggul, lutut };
  });
  const lengan = [-0.2, 0.2].map(z => {
    const bahu = sendi(0, 0.87, z, tubuh);
    bagian(lenganGeo, baju, 0, 0, 0, bahu);
    bagian(tanganGeo, kulit, 0, -0.31, 0, bahu);
    return bahu;
  });
  const kursi = bagian(bangkuGeo, bangku, -0.02, 0.1, 0, orang);
  kursi.visible = false;
  if (!bayangan) orang.traverse(o => o.castShadow = false);   // antrean ramai: lebih ringan tanpa bayangan
  orang.userData = { tubuh, kepala, muka, kaki, lengan, kursi, baju, perempuan };
  return orang;
}

export function ekspresi(orang, nama) {
  const d = orang.userData;
  d.muka.material = wajah(nama, d.perempuan);
}

// duduk: 0 = berdiri, 1 = duduk penuh
function pose(orang, duduk) {
  const d = orang.userData;
  d.tubuh.position.y -= 0.25 * duduk;
  d.kaki.forEach(({ pinggul, lutut }) => {
    pinggul.rotation.z += (Math.PI / 2 - pinggul.rotation.z) * duduk;
    lutut.rotation.z += (-Math.PI / 2 - lutut.rotation.z) * duduk;
  });
  d.kursi.visible = duduk > 0.3;
}

// fase mengikuti jarak tempuh, kuat 0..1 mengikuti kecepatan (0 = berdiri santai)
export function langkah(orang, fase, kuat, ayunTangan = true, duduk = 0) {
  const { tubuh, kaki, lengan } = orang.userData;
  kaki.forEach(({ pinggul, lutut }, i) => {
    const f = fase + i * Math.PI;
    pinggul.rotation.z = Math.sin(f) * 0.55 * kuat;
    lutut.rotation.z = -Math.max(0, Math.cos(f)) * 0.9 * kuat;
  });
  if (ayunTangan) lengan.forEach((bahu, i) => {
    bahu.rotation.set(0, 0, -Math.sin(fase + i * Math.PI) * 0.5 * kuat);
  });
  tubuh.position.y = Math.abs(Math.cos(fase)) * 0.035 * kuat;
  tubuh.rotation.z = -0.06 * kuat;
  pose(orang, duduk);
}
