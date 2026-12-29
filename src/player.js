import * as THREE from 'three';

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
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), suitMaterial);
  body.scale.set(0.82, 1.12, 0.92);
  body.position.y = 0.47;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14), darkMaterial);
  head.position.set(0, 0.91, 0.02);
  head.castShadow = true;
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.29, 0.075, 0.08),
    new THREE.MeshStandardMaterial({
      color: '#a8ffff',
      emissive: '#40e9ee',
      emissiveIntensity: 1.2,
      metalness: 0.3,
      roughness: 0.18,
    }),
  );
  visor.position.set(0, 0.94, 0.21);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.43, 0.2), darkMaterial);
  pack.position.set(0, 0.45, -0.36);
  pack.castShadow = true;
  player.add(body, head, visor, pack);
  player.userData.suitMaterial = suitMaterial;
  return player;
}

export function setPlayerColor(player, color) {
  player.userData.suitMaterial.color.set(color);
  player.userData.suitMaterial.emissive.set(color);
}
