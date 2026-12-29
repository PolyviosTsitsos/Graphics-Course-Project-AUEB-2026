import * as THREE from 'three';

function addLimb(group, start, end, radiusTop, radiusBottom, material) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, direction.length(), 12),
    material,
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  group.add(mesh);
  return mesh;
}

function addJoint(group, position, radius, material) {
  const joint = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8), material);
  joint.position.copy(position);
  joint.castShadow = true;
  group.add(joint);
  return joint;
}

export function createPlayer(color) {
  const player = new THREE.Group();
  const suitMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.62,
    emissive: color,
    emissiveIntensity: 0.13,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: '#14252d',
    roughness: 0.3,
    metalness: 0.55,
  });
  const helmetMaterial = new THREE.MeshStandardMaterial({
    color: '#263d47',
    roughness: 0.26,
    metalness: 0.72,
  });
  const visorMaterial = new THREE.MeshStandardMaterial({
    color: '#a8ffff',
    emissive: '#40e9ee',
    emissiveIntensity: 1.2,
    metalness: 0.3,
    roughness: 0.18,
  });

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.66, 16),
    suitMaterial,
  );
  torso.position.y = 0.94;
  torso.castShadow = true;

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.24, 14), suitMaterial);
  pelvis.position.y = 0.49;
  pelvis.castShadow = true;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.13, 12), darkMaterial);
  neck.position.y = 1.34;
  neck.castShadow = true;

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.255, 24, 18), helmetMaterial);
  helmet.scale.set(1, 1.05, 1.02);
  helmet.position.set(0, 1.55, 0.015);
  helmet.castShadow = true;

  const visorFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.018, 8, 24),
    darkMaterial,
  );
  visorFrame.scale.y = 0.42;
  visorFrame.position.set(0, 1.57, 0.22);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.085, 0.08), visorMaterial);
  visor.position.set(0, 1.57, 0.225);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.2), darkMaterial);
  pack.position.set(0, 0.96, -0.31);
  pack.castShadow = true;

  player.add(torso, pelvis, neck, helmet, visorFrame, visor, pack);

  for (const side of [-1, 1]) {
    const earPod = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), darkMaterial);
    earPod.position.set(side * 0.24, 1.55, 0);
    earPod.castShadow = true;
    player.add(earPod);
  }

  for (const side of [-1, 1]) {
    const shoulder = new THREE.Vector3(side * 0.25, 1.17, 0);
    const elbow = new THREE.Vector3(side * 0.39, 0.9, 0.015);
    const wrist = new THREE.Vector3(side * 0.4, 0.64, 0.04);
    addLimb(player, shoulder, elbow, 0.105, 0.14, suitMaterial);
    addLimb(player, elbow, wrist, 0.08, 0.105, suitMaterial);
    addJoint(player, shoulder, 0.13, suitMaterial);
    addJoint(player, elbow, 0.085, darkMaterial);
    addJoint(player, wrist, 0.075, darkMaterial);
    addJoint(player, new THREE.Vector3(side * 0.4, 0.54, 0.06), 0.085, darkMaterial);

    const hip = new THREE.Vector3(side * 0.13, 0.43, 0);
    const knee = new THREE.Vector3(side * 0.15, 0.25, 0.015);
    const ankle = new THREE.Vector3(side * 0.16, 0.09, 0.015);
    addLimb(player, hip, knee, 0.105, 0.13, suitMaterial);
    addLimb(player, knee, ankle, 0.08, 0.105, darkMaterial);
    addJoint(player, knee, 0.09, suitMaterial);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.32), darkMaterial);
    foot.position.set(side * 0.16, 0.065, 0.09);
    foot.castShadow = true;
    player.add(foot);
  }

  player.userData.suitMaterial = suitMaterial;
  return player;
}

export function setPlayerColor(player, color) {
  player.userData.suitMaterial.color.set(color);
  player.userData.suitMaterial.emissive.set(color);
}
