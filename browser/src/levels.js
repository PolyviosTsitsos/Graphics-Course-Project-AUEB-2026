import * as THREE from 'three';
import { ORB_COUNT } from './constants.js';

export const LEVEL_THEMES = [
  { name: 'mint', orb: '#4de4d0', floor: '#10232c', sky: '#07131d' },
  { name: 'amber', orb: '#ffb45b', floor: '#2c231b', sky: '#170f0a' },
  { name: 'violet', orb: '#bf8cff', floor: '#211a30', sky: '#100b1a' },
  { name: 'coral', orb: '#ff6f91', floor: '#2d1822', sky: '#1a0c16' },
  { name: 'blue', orb: '#70a8ff', floor: '#15243a', sky: '#091426' },
];

export function getLevelTheme(level) {
  const preset = LEVEL_THEMES[level - 1];
  if (preset) return preset;

  const hue = (((level - 1) * 0.618033988749895) % 1 + 1) % 1;
  const orb = new THREE.Color().setHSL(hue, 0.78, 0.62);
  const floor = new THREE.Color().setHSL((hue + 0.08) % 1, 0.38, 0.16);
  const sky = new THREE.Color().setHSL((hue + 0.18) % 1, 0.5, 0.075);
  return {
    name: `nebula ${level}`,
    orb: `#${orb.getHexString()}`,
    floor: `#${floor.getHexString()}`,
    sky: `#${sky.getHexString()}`,
  };
}

export const INITIAL_ORB_POSITIONS = [
  [-9, -9],
  [-6, -1],
  [-9, 8],
  [-2, -9],
  [1, -6],
  [3, 9],
  [9, 7],
  [10, 0],
  [7, -9],
  [-8, 1],
];

export function generateSafePositions(
  obstaclePositions,
  reservedPositions,
  count,
  minimumDistance = 3.2,
) {
  const positions = [];
  for (let attempt = 0; positions.length < count && attempt < 2000; attempt += 1) {
    const x = THREE.MathUtils.randFloat(-10.5, 10.5);
    const z = THREE.MathUtils.randFloat(-10.5, 10.5);
    const overlapsObstacle = obstaclePositions.some(([obstacleX, obstacleZ]) =>
      Math.abs(x - obstacleX) < 2.1 && Math.abs(z - obstacleZ) < 1.65,
    );
    const isTooCloseToCenter = Math.hypot(x, z) < 3.2;
    const isTooCloseToReservedPosition = reservedPositions.some(([otherX, otherZ]) =>
      Math.hypot(x - otherX, z - otherZ) < minimumDistance,
    );
    const isTooCloseToGeneratedPosition = positions.some(([otherX, otherZ]) =>
      Math.hypot(x - otherX, z - otherZ) < minimumDistance,
    );
    if (
      overlapsObstacle ||
      isTooCloseToCenter ||
      isTooCloseToReservedPosition ||
      isTooCloseToGeneratedPosition
    ) continue;
    positions.push([x, z]);
  }
  if (positions.length !== count) {
    throw new Error(`Could not place all ${count} objects for the next level.`);
  }
  return positions;
}

export function generateOrbPositions(obstaclePositions, reservedPositions = []) {
  return generateSafePositions(obstaclePositions, reservedPositions, ORB_COUNT);
}
