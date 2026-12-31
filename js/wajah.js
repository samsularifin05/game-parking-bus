import * as THREE from 'three';
import { canvasTex } from './tekstur.js';

const GARIS = '#1c2b45';
const simpanan = new Map();

function gambar(ctx, nama, perempuan) {
  const garis = (...t) => { ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[2], t[3]); ctx.stroke(); };
  const lengkung = (x, y, r, a, b) => { ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke(); };
  const bulat = (x, y, r, warna) => { ctx.fillStyle = warna; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  ctx.strokeStyle = GARIS; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [x, arah] of [[40, -1], [88, 1]]) {
    if (nama === 'tidur' || nama === 'kedip') lengkung(x, 50, 12, 0.15, Math.PI - 0.15);
    else if (nama === 'senang') lengkung(x, 62, 12, Math.PI + 0.3, -0.3);
    else bulat(x, 58, nama === 'kaget' ? 12 : 10, GARIS);
    if (nama === 'capek') garis(x - 14, 43 + arah * 5, x + 14, 43 - arah * 5);
    if (nama === 'kesal') garis(x - 14, 40 + arah * -7, x + 14, 40 + arah * 7);
    if (perempuan) garis(x + arah * 10, 53, x + arah * 20, 44);        // bulu mata
    bulat(x + arah * 14, 80, 10, perempuan ? 'rgba(255,90,120,.55)' : 'rgba(255,120,90,.35)');
  }
  if (nama === 'senang') { ctx.fillStyle = '#b3263c'; ctx.beginPath(); ctx.arc(64, 84, 18, 0, Math.PI); ctx.fill(); }
  else if (nama === 'kaget') bulat(64, 92, 11, '#7a1f2e');
  else if (nama === 'capek') lengkung(64, 102, 14, Math.PI + 0.4, -0.4);
  else if (nama === 'kesal') garis(50, 94, 78, 90);
  else if (nama === 'tidur') lengkung(64, 92, 6, 0, 7);
  else lengkung(64, 80, 16, 0.4, Math.PI - 0.4);
  if (nama === 'capek') bulat(112, 40, 9, '#59c2ff');                  // keringat
}

// bahan wajah dibuat sekali lalu dipakai bersama
export function wajah(nama, perempuan) {
  const kunci = nama + (perempuan ? '-p' : '-l');
  if (!simpanan.has(kunci)) simpanan.set(kunci, new THREE.MeshBasicMaterial(
    { map: canvasTex(ctx => gambar(ctx, nama, perempuan)), transparent: true, alphaTest: 0.2, toneMapped: false }));
  return simpanan.get(kunci);
}
