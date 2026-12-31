import * as THREE from 'three';
import { asetTex } from './aset.js';

export function canvasTex(draw) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.scale(2, 2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  draw(ctx);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export const textTex = (text, size, bg) => canvasTex(ctx => {
  if (bg) {
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(14, 24, 100, 80, 26); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
  }
  ctx.fillStyle = '#fff'; ctx.font = `900 ${size}px sans-serif`; ctx.fillText(text, 64, 67);
});
export const lockTex = asetTex('gembok');
export const mysteryTex = textTex('?', 96);
export const arrowTex = canvasTex(ctx => {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  [[64,12],[106,56],[80,56],[80,114],[48,114],[48,56],[22,56]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4; ctx.stroke();
});
