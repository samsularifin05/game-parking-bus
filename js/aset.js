import * as THREE from 'three';

const url = n => new URL(`../assets/${n}.svg`, import.meta.url).href;
const loader = new THREE.TextureLoader();
export const asetTex = n => { const t = loader.load(url(n)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const icon = n => `<img src="${url(n)}" alt="${n}" draggable="false">`;
