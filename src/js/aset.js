import * as THREE from 'three';

const url = n => new URL(`../assets/${n}.svg`, import.meta.url).href;
const loader = new THREE.TextureLoader();
const cache = new Map();
export const asetTex = n => {
  if (cache.has(n)) return cache.get(n);
  const t = loader.load(url(n));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  cache.set(n, t);
  return t;
};
export const icon = n => `<img src="${url(n)}" alt="${n}" draggable="false">`;
