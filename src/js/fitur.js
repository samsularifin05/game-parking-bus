import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, std, add, sun, hemi } from './scene.js';
import { S, updatePoin } from './state.js';
import { pejalan } from './pejalan.js';
import { $, showToast } from './ui.js';
import { playTone } from './audio.js';

// 1. Cuaca Dinamis (Hujan Ringan)
const JUMLAH_HUJAN = 140;
const posHujan = new Float32Array(JUMLAH_HUJAN * 6);
for (let i = 0; i < JUMLAH_HUJAN; i++) {
  const x = (Math.random() - 0.5) * 28;
  const y = Math.random() * 14;
  const z = (Math.random() - 0.5) * 22;
  posHujan.set([x, y, z, x - 0.08, y - 0.45, z], i * 6);
}
const geoHujan = new THREE.BufferGeometry();
geoHujan.setAttribute('position', new THREE.BufferAttribute(posHujan, 3));
const hujan = new THREE.LineSegments(geoHujan, new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 }));
hujan.visible = false;
scene.add(hujan);

export let sedangHujan = false;
let timerCuaca = 18;

// 2. Misi Mini
const DAFTAR_MISI = [
  { tipe: 'bangun', target: 2, teks: 'Bangunkan 2 penumpang tidur' },
  { tipe: 'jajan', target: 2, teks: 'Klik bakso/motor/hewan 2x' },
  { tipe: 'combo', target: 1, teks: 'Raih Combo keberangkatan' },
];
let idxMisi = 0, progresMisi = 0;

export function catatMisi(tipe) {
  const m = DAFTAR_MISI[idxMisi];
  if (m.tipe !== tipe) return;
  if (++progresMisi >= m.target) {
    S.simpan.poin += 25;
    updatePoin();
    playTone(880, 0.16, 'triangle', 0.1);
    showToast(`Misi "${m.teks}" selesai! +25 ⭐`);
    idxMisi = (idxMisi + 1) % DAFTAR_MISI.length;
    progresMisi = 0;
  }
}

// 3. Upgrade Terminal (Kanopi Tribun Stadion, Lampu Terang, Tanaman & Bangku VIP)
const kanopi = new THREE.Group();
kanopi.visible = false;
scene.add(kanopi);
const rangkaMat = std(0xe2e8f0, 0.45);
// Atap tribun kantilever (miring ke depan, tanpa tiang depan)
const atapKanopi = add(new RoundedBoxGeometry(7.6, 0.14, 3.2, 3, 0.06), std(0x2563eb, 0.35), 0, 2.55, -8.8, kanopi);
atapKanopi.rotation.x = -0.18;
atapKanopi.castShadow = true;
// List depan atap tribun
const listDepan = add(new THREE.BoxGeometry(7.65, 0.18, 0.12), std(0xfacc15, 0.4), 0, 2.82, -7.25, kanopi);
listDepan.castShadow = true;
// Tiang belakang & rusuk penyangga ala tribun stadion
for (const x of [-3.3, -1.1, 1.1, 3.3]) {
  add(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8), rangkaMat, x, 1.1, -10.25, kanopi).castShadow = true;
  const rusuk = add(new THREE.BoxGeometry(0.1, 0.1, 3.2), rangkaMat, x, 2.48, -8.8, kanopi);
  rusuk.rotation.x = -0.18;
}

const lampuUpg = new THREE.Group();
lampuUpg.visible = false;
scene.add(lampuUpg);
const neonMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.0 });
for (const x of [-3.6, 3.6]) {
  add(new THREE.CylinderGeometry(0.06, 0.08, 2.3, 8), std(0x334155, 0.5), x, 0.9, -4.1, lampuUpg).castShadow = true;
  add(new THREE.SphereGeometry(0.2, 12, 12), neonMat, x, 2.15, -4.1, lampuUpg);
}

const vipUpg = new THREE.Group();
vipUpg.visible = false;
scene.add(vipUpg);
for (const x of [-3.5, 3.5]) for (const z of [-8.8, -5.6]) {
  add(new THREE.CylinderGeometry(0.22, 0.16, 0.35, 8), std(0xd97706, 0.8), x, 0.15, z, vipUpg).castShadow = true;
  add(new THREE.IcosahedronGeometry(0.28, 1), std(0x22c55e, 0.7), x, 0.48, z, vipUpg).castShadow = true;
}

const gapuraUpg = new THREE.Group();
gapuraUpg.visible = false;
scene.add(gapuraUpg);
for (const x of [-3.7, 3.7]) add(new THREE.CylinderGeometry(0.09, 0.1, 2.6, 8), std(0xef4444, 0.5), x, 1.0, -4.0, gapuraUpg).castShadow = true;
add(new RoundedBoxGeometry(7.8, 0.55, 0.25, 3, 0.08), std(0xfacc15, 0.4), 0, 2.35, -4.0, gapuraUpg).castShadow = true;

const benderaUpg = new THREE.Group();
benderaUpg.visible = false;
scene.add(benderaUpg);
[[-3.9, 0xef4444], [0, 0x3b82f6], [3.9, 0x22c55e]].forEach(([x, warna]) => {
  add(new THREE.CylinderGeometry(0.03, 0.04, 2.2, 8), std(0xe2e8f0, 0.4), x, 0.9, -10.2, benderaUpg);
  add(new THREE.BoxGeometry(0.65, 0.38, 0.04), std(warna, 0.5), x + 0.34, 1.78, -10.2, benderaUpg);
});

const UPGRADE_LIST = {
  kanopi: { grup: kanopi, biaya: 100, nama: 'Kanopi Terminal' },
  lampu: { grup: lampuUpg, biaya: 150, nama: 'Lampu Terminal Terang' },
  vip: { grup: vipUpg, biaya: 200, nama: 'Tanaman & Bangku VIP' },
  gapura: { grup: gapuraUpg, biaya: 250, nama: 'Gapura Papan Terminal' },
  bendera: { grup: benderaUpg, biaya: 300, nama: 'Bendera & Dekorasi' },
};

// Pulihkan dekorasi yang sudah dibeli setelah refresh
S.simpan.upgrade = S.simpan.upgrade || {};
for (const [k, u] of Object.entries(UPGRADE_LIST)) {
  if (S.simpan.upgrade[k]) u.grup.visible = true;
}

export const punyaKanopi = () => kanopi.visible;

export function upgradeTerminal(jenis = 'kanopi') {
  const u = UPGRADE_LIST[jenis];
  if (!u) return;
  if (u.grup.visible) return showToast(`${u.nama} sudah terpasang!`);
  if (S.simpan.poin < u.biaya) return showToast(`${u.nama} butuh ${u.biaya} ⭐. Poinmu ${S.simpan.poin}.`);
  S.simpan.poin -= u.biaya;
  S.simpan.upgrade[jenis] = true;
  updatePoin();
  u.grup.visible = true;
  playTone(760, 0.2, 'triangle', 0.1);
  showToast(`${u.nama} terpasang! ✨`);
}

const WARNA_PAYUNG = [0xef4444, 0x3b82f6, 0xf59e0b, 0xec4899, 0x10b981, 0x8b5cf6];
const payungConeGeo = new THREE.ConeGeometry(0.46, 0.22, 10);
const payungHandleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6);
const payungMats = WARNA_PAYUNG.map(c => std(c, 0.5));
const payungHandleMat = std(0x334155, 0.6);
function buatPayung(i) {
  const g = new THREE.Group();
  g.position.set(0, 1.55, 0);
  add(payungConeGeo, payungMats[i % payungMats.length], 0, 0.12, 0, g).castShadow = true;
  add(payungHandleGeo, payungHandleMat, 0, -0.22, 0, g);
  return g;
}

let waktuGame = 8.0;
const warnaPagi = new THREE.Color(0xfff0d0);
const warnaSore = new THREE.Color(0xff9e5e);
const warnaMalam = new THREE.Color(0x6488ea);

const IKON_WAKTU = {
  Pagi: `<svg viewBox="0 0 24 24" width="15" height="15" fill="#f59e0b"><path d="M12 7a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5zm-9 7h18v2H3v-2zm9-11h2v3h-2V3zm-6.36 2.64l1.41 1.41-1.41 1.41-1.41-1.41 1.41-1.41zm12.72 0l1.41 1.41-1.41 1.41-1.41-1.41 1.41-1.41z"/></svg>`,
  Siang: `<svg viewBox="0 0 24 24" width="15" height="15" fill="#eab308"><circle cx="12" cy="12" r="5"/><path d="M11 1h2v3h-2V1zm0 19h2v3h-2v-3zM1 11h3v2H1v-2zm19 0h3v2h-3v-2zM4.22 4.22l2.12 2.12-1.41 1.41-2.12-2.12 1.41-1.41zm13.44 13.44l2.12 2.12-1.41 1.41-2.12-2.12 1.41-1.41zm2.12-13.44l-2.12 2.12-1.41-1.41 2.12-2.12 1.41 1.41zM6.34 17.66l-2.12 2.12-1.41-1.41 2.12-2.12 1.41 1.41z"/></svg>`,
  Sore: `<svg viewBox="0 0 24 24" width="15" height="15" fill="#f97316"><path d="M12 8a4 4 0 0 0-4 4h8a4 4 0 0 0-4-4zm-9 6h18v2H3v-2zm2 4h14v2H5v-2z"/></svg>`,
  Malam: `<svg viewBox="0 0 24 24" width="15" height="15" fill="#6366f1"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
};

export function updateFitur(dt) {
  if (!dt) return;
  waktuGame = (waktuGame + dt / 60) % 24;
  const jam = Math.floor(waktuGame);
  const menit = Math.floor((waktuGame - jam) * 60);
  const teksJam = `${String(jam).padStart(2, '0')}:${String(menit).padStart(2, '0')}`;
  const elJam = $('jam-game');
  if (elJam) {
    const fase = jam >= 5 && jam < 11 ? 'Pagi' : jam >= 11 && jam < 15 ? 'Siang' : waktuGame >= 15 && waktuGame < 18.5 ? 'Sore' : 'Malam';
    elJam.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px">${IKON_WAKTU[fase]}${teksJam} • ${fase}</span>`;
  }
  let targetColor = warnaMalam, targetSun = 0.95, targetHemi = 0.48;
  if (waktuGame >= 5 && waktuGame < 15) {
    targetColor = warnaPagi;
    targetSun = 2.2;
    targetHemi = 0.85;
  } else if (waktuGame >= 15 && waktuGame < 18.5) {
    const k = (waktuGame - 15) / 3.5;
    targetColor = warnaPagi.clone().lerp(warnaSore, k);
    targetSun = 2.2 - k * 0.7;
    targetHemi = 0.85 - k * 0.25;
  }
  const halus = Math.min(1, dt * 1.5);
  sun.color.lerp(targetColor, halus);
  sun.intensity += (targetSun - sun.intensity) * halus;
  hemi.intensity += (targetHemi - hemi.intensity) * halus;
  timerCuaca -= dt;
  if (timerCuaca <= 0) {
    sedangHujan = !sedangHujan;
    hujan.visible = sedangHujan;
    timerCuaca = sedangHujan ? 32 : 22;
    if (sedangHujan) showToast('Cuaca: Hujan ringan 🌧️');
  }
  S.passengers.forEach((p, i) => {
    if (!p.mesh.userData.payung) {
      p.mesh.userData.payung = buatPayung(i);
      p.mesh.add(p.mesh.userData.payung);
    }
    p.mesh.userData.payung.visible = sedangHujan && !kanopi.visible && (i % 2 === 0) && p.state === 'waiting' && p.mesh.visible;
  });
  pejalan.forEach((o, i) => {
    if (!o.userData.payung) {
      o.userData.payung = buatPayung(i + 2);
      o.add(o.userData.payung);
    }
    o.userData.payung.visible = sedangHujan && o.visible;
  });
  if (sedangHujan) {
    const arr = geoHujan.attributes.position.array;
    for (let i = 0; i < JUMLAH_HUJAN; i++) {
      const k = i * 6;
      arr[k + 1] -= dt * 11;
      arr[k + 4] -= dt * 11;
      if (arr[k + 1] < 0) {
        const y = 12 + Math.random() * 3;
        arr[k + 1] = y;
        arr[k + 4] = y - 0.45;
      }
    }
    geoHujan.attributes.position.needsUpdate = true;
  }
}
