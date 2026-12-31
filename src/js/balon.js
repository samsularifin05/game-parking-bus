import { S } from './state.js';
import { $ } from './ui.js';
import { camera } from './scene.js';
import { sedangHujan, punyaKanopi } from './fitur.js';

const UCAPAN = ['Busnya mana, nih?', 'Kakiku pegal…', 'Ayo dong, Pak Sopir!', 'Aku bisa telat!', 'Panas banget…',
  'Bunda, masih lama?', 'Tadi katanya 5 menit…', 'Lapar, nih.', 'Giliran kita kapan?', 'Ngantuk…', 'Semangat, pasti bisa!'];
const UCAPAN_BANGUN = [
  'Woi bangun!! Jangan tidur di antrean!',
  'Heh, bangun! Ini bukan tempat tidur!',
  'Bangun woi, nanti ketinggalan bus!',
  'Ck, malah molor! Cepetan bangun!',
  'Woi, bangun! Antrean jalan nih!',
];
const UCAPAN_HUJAN = [
  'Stasiun busnya jelek, ga ada kanopi!',
  'Kehujanan nih, ga ada atapnya!',
  'Aduh basah semua, pasang kanopi dong!',
  'Terminal apaan ini, hujan kehujanan!',
];
let ucapanLama = -1;
export function gerakBalon(dt) {
  const balon = $('balon');
  const adaTidur = S.passengers.some(p => p.state === 'waiting' && p.mesh.visible && p.mesh.userData.tidur);
  const keluhanHujan = sedangHujan && !punyaKanopi();
  if (S.pembicara) {
    S.lamaBalon -= dt;
    if (S.lamaBalon <= 0 || S.pembicara.state !== 'waiting' || !S.pembicara.mesh.visible) {
      S.pembicara = null; S.diam = 4; balon.classList.remove('show');
    }
  } else if ((S.diam += dt) > (adaTidur || keluhanHujan ? 4 : 7)) {
    const calon = S.passengers.filter(p => p.state === 'waiting' && p.mesh.visible && !p.mesh.userData.tidur);
    if (!calon.length) return;
    S.pembicara = calon[Math.floor(Math.random() * calon.length)];
    if (keluhanHujan) {
      balon.textContent = UCAPAN_HUJAN[Math.floor(Math.random() * UCAPAN_HUJAN.length)];
    } else if (adaTidur) {
      balon.textContent = UCAPAN_BANGUN[Math.floor(Math.random() * UCAPAN_BANGUN.length)];
    } else {
      let k;
      do { k = Math.floor(Math.random() * UCAPAN.length); } while (k === ucapanLama);
      balon.textContent = UCAPAN[ucapanLama = k];
    }
    balon.classList.add('show');
    S.lamaBalon = 3;
  }
  if (S.pembicara) {
    const v = S.pembicara.mesh.position.clone().setY(0.85).project(camera);
    const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * (innerHeight - 104);
    balon.style.left = Math.min(innerWidth - 90, Math.max(90, x)) + 'px';
    balon.style.top = y - 6 + 'px';
  }
}
