import * as THREE from 'three';
import { ARENA_LIMIT, PLAYER_RADIUS } from './constants.js';

export function clampPlayerToArena(player) {
  player.position.x = THREE.MathUtils.clamp(player.position.x, -ARENA_LIMIT, ARENA_LIMIT);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -ARENA_LIMIT, ARENA_LIMIT);
}

export function resolveObstacleCollisions(player, obstacles) {
  for (const obstacle of obstacles) {
    const halfWidth = 1.2 + PLAYER_RADIUS;
    const halfDepth = 0.75 + PLAYER_RADIUS;
    const offsetX = player.position.x - obstacle.position.x;
    const offsetZ = player.position.z - obstacle.position.z;
    const nearestX = Math.max(-1.2, Math.min(1.2, offsetX));
    const nearestZ = Math.max(-0.75, Math.min(0.75, offsetZ));
    const dx = offsetX - nearestX;
    const dz = offsetZ - nearestZ;
    const distance = Math.hypot(dx, dz);
    if (distance < PLAYER_RADIUS) {
      if (distance > 0.0001) {
        const push = PLAYER_RADIUS - distance;
        player.position.x += (dx / distance) * push;
        player.position.z += (dz / distance) * push;
      } else if (Math.abs(offsetX) / halfWidth > Math.abs(offsetZ) / halfDepth) {
        player.position.x = obstacle.position.x + Math.sign(offsetX || 1) * halfWidth;
      } else {
        player.position.z = obstacle.position.z + Math.sign(offsetZ || 1) * halfDepth;
      }
    }
  }
}
