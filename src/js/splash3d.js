import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { $ } from './ui.js';

const canvas = $('splash-3d');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 2.8, 0.1, 50);
  camera.position.set(0, 0.15, 5.4);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x60a5fa, 1.2));
  const key = new THREE.DirectionalLight(0xfffbeb, 2.2);
  key.position.set(4, 7, 6);
  scene.add(key);

  const group = new THREE.Group();
  scene.add(group);

  // Teks judul transparan besar & tajam dengan efek 3D
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1280;
  texCanvas.height = 360;
  const ctx = texCanvas.getContext('2d');

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.roundRect(390, 26, 500, 64, 32);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#92400e';
  ctx.font = '900 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TERMINAL BUS 3D', 640, 59);

  ctx.font = '900 108px sans-serif';
  ctx.shadowColor = 'rgba(15,23,42,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 10;
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#1e293b';
  ctx.strokeText('Jemput Penumpang!', 640, 215);
  ctx.shadowColor = 'transparent';
  const textGrad = ctx.createLinearGradient(0, 155, 0, 275);
  textGrad.addColorStop(0, '#ffffff');
  textGrad.addColorStop(1, '#fde047');
  ctx.fillStyle = textGrad;
  ctx.fillText('Jemput Penumpang!', 640, 215);

  const tex = new THREE.CanvasTexture(texCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const titlePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 1.8),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
  group.add(titlePlane);

  // Bintang 3D melayang di kiri & kanan judul
  const starGeo = new THREE.OctahedronGeometry(0.22, 0);
  const starMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.5, roughness: 0.2 });
  const stars = [[-3.35, 0.25, 0.2], [3.35, 0.25, 0.2]].map(([x, y, z], i) => {
    const s = new THREE.Mesh(starGeo, starMat);
    s.position.set(x, y, z);
    s.userData = { y0: y, fasa: i * 2.1 };
    group.add(s);
    return s;
  });

  const resize = () => {
    const w = canvas.clientWidth || 780;
    const h = canvas.clientHeight || 260;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = Math.max(5.4, 4.6 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function loop() {
    if ($('splash-screen').classList.contains('hidden')) return;
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    group.rotation.y = Math.sin(t * 1.3) * 0.12;
    group.rotation.x = Math.sin(t * 1.0) * 0.04;
    group.position.y = Math.sin(t * 2.1) * 0.07;
    stars.forEach(s => {
      s.rotation.y = t * 2 + s.userData.fasa;
      s.position.y = s.userData.y0 + Math.sin(t * 2.6 + s.userData.fasa) * 0.12;
    });
    renderer.render(scene, camera);
  })();
}
