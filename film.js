import * as THREE from 'three';
import { buildJack, buildDragon, applyShotState } from './shots.js';

function buildSpiritBeast(name, color, emissive, offsetX, offsetZ) {
  const group = new THREE.Group();
  group.name = name;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.1, 2.2),
    new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0.7,
      roughness: 0.35
    })
  );
  body.position.y = 1.0;

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.9, 1.0),
    new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0.9,
      roughness: 0.3
    })
  );
  head.position.set(0, 1.55, 1.1);

  group.add(body, head);
  group.position.set(offsetX, 0, offsetZ);
  group.lookAt(0, 1.2, 0);
  return group;
}

export function createFilmScene(canvas, width = 1080, height = 1920) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true
  });
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2d1b3d);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 250);

  const ambientLight = new THREE.AmbientLight(0x8877aa, 0.7);
  const keyLight = new THREE.DirectionalLight(0xffa96b, 2.0);
  keyLight.position.set(8, 16, 10);
  keyLight.castShadow = true;
  scene.add(ambientLight, keyLight);

  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 28, 0.6, 36),
    new THREE.MeshStandardMaterial({ color: 0x1a1924, roughness: 0.85 })
  );
  ground.position.y = -0.3;
  ground.receiveShadow = true;
  scene.add(ground);

  const jack = buildJack();
  const dragon = buildDragon();
  scene.add(jack, dragon);

  const rivals = [
    buildSpiritBeast('Spirit_Lion', 0xff9d2e, 0x7a3300, -5.2, 2.4),
    buildSpiritBeast('Spirit_Phoenix', 0xff3b5c, 0x7a0019, 5.2, 2.4),
    buildSpiritBeast('Spirit_Wolf', 0x67d4ff, 0x0b4f73, 0.0, 6.2)
  ];
  rivals.forEach((r) => scene.add(r));

  function renderAtTime(t) {
    applyShotState(t, camera, scene, jack, dragon, ambientLight, keyLight);

    const kneelFactor = t >= 53.0 ? Math.min(1, (t - 53.0) / 1.2) : 0;
    const auraScale = t >= 53.0 ? Math.max(0.25, 1 - kneelFactor * 0.75) : 1;

    rivals.forEach((beast, idx) => {
      beast.position.y = -0.45 * kneelFactor;
      beast.rotation.x = 0.55 * kneelFactor;
      beast.scale.setScalar(auraScale + Math.sin(t * 6 + idx) * 0.03);
    });

    renderer.render(scene, camera);
  }

  return { renderAtTime, renderer, scene, camera };
}
