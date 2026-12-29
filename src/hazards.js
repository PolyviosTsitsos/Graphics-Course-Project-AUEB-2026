import * as THREE from 'three';
import {
  ARENA_HALF_SIZE,
  HAZARD_RADIUS,
  HAZARD_SPEED,
  OBSTACLE_HALF_DEPTH,
  OBSTACLE_HALF_WIDTH,
  PLAYER_RADIUS,
  WALL_THICKNESS,
} from './constants.js';

export const BASE_HAZARD_COUNT = 4;
export const MAX_HAZARD_COUNT = 10;
export const HAZARD_PLACEMENT_DISTANCE = 2;

const SPIKE_COUNT = 12;
const CONTACT_DISTANCE = PLAYER_RADIUS + HAZARD_RADIUS;
const HAZARD_LIMIT = ARENA_HALF_SIZE - WALL_THICKNESS / 2 - HAZARD_RADIUS;
const coreGeometry = new THREE.IcosahedronGeometry(0.35, 1);
const coreMaterial = new THREE.MeshStandardMaterial({
  color: '#ff5278',
  emissive: '#9f1738',
  emissiveIntensity: 1.15,
  roughness: 0.32,
  metalness: 0.3,
});
const spikeGeometry = new THREE.ConeGeometry(0.12, 0.34, 5);
const spikeMaterial = new THREE.MeshStandardMaterial({
  color: '#ff9a5c',
  emissive: '#8e2938',
  emissiveIntensity: 0.8,
  roughness: 0.3,
  metalness: 0.42,
});

export function getHazardCount(level) {
  return Math.min(BASE_HAZARD_COUNT + level - 1, MAX_HAZARD_COUNT);
}

export function createSpikyOrb(index) {
  const mesh = new THREE.Group();
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  core.castShadow = true;
  const spikes = new THREE.InstancedMesh(spikeGeometry, spikeMaterial, SPIKE_COUNT);
  const transform = new THREE.Object3D();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let spikeIndex = 0; spikeIndex < SPIKE_COUNT; spikeIndex += 1) {
    const y = 1 - (2 * (spikeIndex + 0.5)) / SPIKE_COUNT;
    const ringRadius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * spikeIndex;
    direction.set(Math.cos(angle) * ringRadius, y, Math.sin(angle) * ringRadius);
    transform.position.copy(direction).multiplyScalar(0.31);
    transform.quaternion.setFromUnitVectors(up, direction);
    transform.updateMatrix();
    spikes.setMatrixAt(spikeIndex, transform.matrix);
  }
  spikes.instanceMatrix.needsUpdate = true;
  spikes.computeBoundingSphere();
  spikes.castShadow = true;
  spikes.receiveShadow = true;
  mesh.add(core, spikes);

  return {
    mesh,
    phase: index * 0.9,
    patrolAxis: index % 2 === 0 ? 'x' : 'z',
    direction: index % 4 < 2 ? 1 : -1,
    touchingPlayer: false,
  };
}

export function placeSpikyOrbs(hazards, positions) {
  hazards.forEach((hazard, index) => {
    const [x, z] = positions[index];
    hazard.mesh.position.set(x, 0.75, z);
    hazard.mesh.rotation.set(0, 0, 0);
    hazard.touchingPlayer = false;
    hazard.direction = index % 4 < 2 ? 1 : -1;
  });
}

function overlapsObstacle(x, z, obstaclePositions) {
  return obstaclePositions.some(([obstacleX, obstacleZ]) =>
    Math.abs(x - obstacleX) < OBSTACLE_HALF_WIDTH + HAZARD_RADIUS &&
    Math.abs(z - obstacleZ) < OBSTACLE_HALF_DEPTH + HAZARD_RADIUS,
  );
}

export function animateSpikyOrbs(hazards, elapsed, delta, obstaclePositions) {
  hazards.forEach((hazard) => {
    hazard.mesh.rotation.y += delta * 0.65;
    hazard.mesh.position.y = 0.75 + Math.sin(elapsed * 2 + hazard.phase) * 0.13;

    const position = hazard.mesh.position;
    const nextCoordinate = position[hazard.patrolAxis] +
      hazard.direction * HAZARD_SPEED * delta;
    const nextX = hazard.patrolAxis === 'x' ? nextCoordinate : position.x;
    const nextZ = hazard.patrolAxis === 'z' ? nextCoordinate : position.z;
    if (
      Math.abs(nextCoordinate) > HAZARD_LIMIT ||
      overlapsObstacle(nextX, nextZ, obstaclePositions)
    ) {
      hazard.direction *= -1;
      return;
    }
    position[hazard.patrolAxis] = nextCoordinate;
  });
}

export function detectSpikyOrbContact(player, hazards) {
  let enteredHazard = false;
  hazards.forEach((hazard) => {
    if (!hazard.mesh.parent) return;
    const distance = Math.hypot(
      player.position.x - hazard.mesh.position.x,
      player.position.z - hazard.mesh.position.z,
    );
    const touchingPlayer = distance < CONTACT_DISTANCE;
    if (touchingPlayer && !hazard.touchingPlayer) enteredHazard = true;
    hazard.touchingPlayer = touchingPlayer;
  });
  return enteredHazard;
}
