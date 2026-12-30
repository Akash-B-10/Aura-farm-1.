import * as THREE from 'three';

function createBevelBox(w, h, d, color, roughness = 0.45, metalness = 0.15) {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 2, 2);
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildJack() {
  const jack = new THREE.Group();
  jack.name = 'Jack_Hero';

  const torso = createBevelBox(1.2, 1.5, 0.7, 0x1e1f26, 0.4, 0.5);
  torso.position.y = 2.1;
  jack.add(torso);

  const cape = createBevelBox(1.35, 2.2, 0.12, 0x8b111c, 0.75, 0.05);
  cape.position.set(0, 1.85, -0.45);
  cape.rotation.x = 0.08;
  jack.add(cape);

  const head = createBevelBox(0.95, 0.95, 0.95, 0xf0c7a4, 0.5, 0.05);
  head.position.y = 3.35;
  jack.add(head);

  const crown = new THREE.Mesh(
    new THREE.TorusGeometry(0.54, 0.06, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xffc83b, metalness: 0.9, roughness: 0.2 })
  );
  crown.rotation.x = Math.PI / 2 - 0.18;
  crown.position.y = 3.68;
  jack.add(crown);

  const leftLeg = createBevelBox(0.5, 1.3, 0.5, 0x1e1f26);
  leftLeg.position.set(-0.32, 0.65, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.32;
  jack.add(leftLeg, rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.85, 2.75, 0);
  const armMesh = createBevelBox(0.45, 1.3, 0.45, 0xf0c7a4);
  armMesh.position.y = -0.5;
  leftArm.add(armMesh);

  const hotdog = new THREE.Group();
  const bun = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.42, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.8 })
  );
  const sausage = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.46, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x992e2e, roughness: 0.4 })
  );
  sausage.position.y = 0.07;
  hotdog.add(bun, sausage);
  hotdog.rotation.z = Math.PI / 2.4;
  hotdog.position.set(0, -1.05, 0.35);
  leftArm.add(hotdog);
  jack.add(leftArm);

  const soulOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissive: 0x4b0082,
      emissiveIntensity: 1.4,
      roughness: 0.1
    })
  );
  soulOrb.position.set(1.1, 3.6, 0.2);
  soulOrb.name = 'Black_Soul_Orb';
  jack.add(soulOrb);

  jack.userData = { leftArm, cape, soulOrb };
  return jack;
}

export function buildDragon() {
  const dragon = new THREE.Group();
  dragon.name = 'Odin_Dragon';

  const body = createBevelBox(5.5, 4.0, 9.0, 0x0d0d12, 0.3, 0.7);
  body.position.set(0, 6, -9);
  dragon.add(body);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd04a });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.25), eyeMat);
  eyeL.position.set(-1.1, 7.6, -4.3);
  const eyeR = eyeL.clone();
  eyeR.position.x = 1.1;
  dragon.add(eyeL, eyeR);

  const wingGeo = new THREE.BoxGeometry(11.0, 0.35, 5.5);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x161224,
    emissive: 0x2b0a4d,
    emissiveIntensity: 0.6,
    roughness: 0.35
  });
  const wingL = new THREE.Mesh(wingGeo, wingMat);
  wingL.position.set(-7.5, 8.2, -9);
  wingL.rotation.z = 0.45;
  const wingR = wingL.clone();
  wingR.position.x = 7.5;
  wingR.rotation.z = -0.45;
  dragon.add(wingL, wingR);

  dragon.visible = false;
  dragon.userData = { wingL, wingR };
  return dragon;
}

export function applyShotState(t, camera, scene, jack, dragon, ambientLight, keyLight) {
  const { leftArm, cape, soulOrb } = jack.userData;

  cape.rotation.x = 0.08 + Math.sin(t * 2.5) * 0.05;
  soulOrb.position.y = 3.6 + Math.sin(t * 3.0) * 0.12;

  if (t < 14.0) {
    dragon.visible = false;
    camera.position.set(0, 3.2, 10.5);
    camera.lookAt(0, 2.2, 0);
    scene.background = new THREE.Color(0x2d1b3d);
    ambientLight.intensity = 0.7;
    keyLight.color.setHex(0xffa96b);
    keyLight.intensity = 2.0;
  } else if (t < 20.5) {
    camera.position.set(1.9, 3.4, 3.6);
    camera.lookAt(0, 3.3, 0);
    soulOrb.scale.setScalar(1.0 + Math.sin(t * 8.0) * 0.25);
  } else if (t < 33.5) {
    camera.position.set(-2.6, 2.8, 7.2);
    camera.lookAt(0, 2.5, 0);
    scene.background = new THREE.Color(0x202026);
    ambientLight.intensity = 0.35;
  } else if (t < 39.0) {
    camera.position.set(0, 1.4, 4.2);
    camera.lookAt(0, 3.1, 0);
    leftArm.rotation.x = -0.3;
    keyLight.color.setHex(0xffd25a);
  } else if (t < 53.0) {
    const p = Math.min(1, (t - 39.0) / 10.0);
    dragon.visible = true;
    dragon.position.y = THREE.MathUtils.lerp(28, 0, p);
    camera.position.set(0, 2.4, 15.0);
    camera.lookAt(0, 5.5, -5);
    scene.background = new THREE.Color(0x0b0714);
    keyLight.color.setHex(0xffbf3b);
    keyLight.intensity = 2.6 + Math.sin(t * 18) * 0.8;
  } else if (t < 59.5) {
    camera.position.set(6.5, 2.8, 8.0);
    camera.lookAt(0, 2.5, -2);
  } else {
    dragon.visible = true;
    dragon.position.y = 0;
    dragon.userData.wingL.rotation.z = 0.45 + Math.sin(t * 1.5) * 0.08;
    dragon.userData.wingR.rotation.z = -0.45 - Math.sin(t * 1.5) * 0.08;
    camera.position.set(0.6, 2.2, 7.6);
    camera.lookAt(0, 3.5, -6);
    leftArm.rotation.x = t > 63.0 ? -1.1 : -0.2;
  }
}
