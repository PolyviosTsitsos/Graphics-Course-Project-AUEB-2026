import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ARENA_HALF_SIZE,
  GAME_DURATION,
  OBSTACLE_HALF_DEPTH,
  OBSTACLE_HALF_WIDTH,
  ORB_COUNT,
  ORB_TIME_BONUS,
  PLAYER_SPEED,
  SLOW_DURATION,
  SLOWED_SPEED_FACTOR,
  WALL_THICKNESS,
} from './constants.js';
import { clampPlayerToArena, resolveObstacleCollisions } from './collisions.js';
import {
  INITIAL_ORB_POSITIONS,
  LEVEL_THEMES,
  generateOrbPositions,
  generateSafePositions,
} from './levels.js';
import {
  HAZARD_PLACEMENT_DISTANCE,
  animateSpikyOrbs,
  createSpikyOrb,
  detectSpikyOrbContact,
  getHazardCount,
  placeSpikyOrbs,
} from './hazards.js';
import { createPlayer, setPlayerColor } from './player.js';
import { createOrbMaterial, createPortalMaterial } from './shaders.js';
import {
  LEVEL_ADVANCE_BONUS,
  loadHighScore,
  loadTopScores,
  ORB_POINTS,
  recordScore,
  saveHighScore,
} from './scoring.js';
import {
  bindUiActions,
  hideGameOver,
  hideLeaderboard,
  setInstancingMode,
  setMissionText,
  showGameOver,
  showLeaderboard,
  updateHud as renderHud,
  updatePerformanceHud,
  updateSlowStatus,
} from './ui.js';
import './style.css';

const gameRoot = document.querySelector('#game');
const previewCanvas = document.querySelector('#preview-canvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#07131d');
scene.fog = new THREE.Fog('#07131d', 25, 55);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 18, 15);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.domElement.id = 'game-canvas';
gameRoot.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 11;
controls.maxDistance = 29;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = 1.3;
controls.target.set(0, 0, 0);

scene.add(new THREE.HemisphereLight('#b6e8ff', '#1a2630', 1.7));
const sun = new THREE.DirectionalLight('#fff1d5', 3.2);
sun.position.set(-8, 16, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18;
sun.shadow.camera.right = 18;
sun.shadow.camera.top = 18;
sun.shadow.camera.bottom = -18;
sun.shadow.bias = -0.0004;
scene.add(sun);
const fillLight = new THREE.PointLight('#27c8dc', 28, 24, 2);
fillLight.position.set(0, 5, 0);
scene.add(fillLight);

const floorMaterial = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  roughness: 0.82,
  metalness: 0.45,
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.12;
floor.receiveShadow = true;
scene.add(floor);

async function loadFloorTexture() {
  const loader = new THREE.TextureLoader();
  const [colorMap, normalMap, roughnessMap, metalnessMap] = await Promise.all([
    loader.loadAsync('/textures/metal-plates-009-color.jpg'),
    loader.loadAsync('/textures/metal-plates-009-normal-gl.jpg'),
    loader.loadAsync('/textures/metal-plates-009-roughness.jpg'),
    loader.loadAsync('/textures/metal-plates-009-metalness.jpg'),
  ]);
  const maps = [colorMap, normalMap, roughnessMap, metalnessMap];
  maps.forEach((texture) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 5);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  });
  colorMap.colorSpace = THREE.SRGBColorSpace;
  floorMaterial.map = colorMap;
  floorMaterial.normalMap = normalMap;
  floorMaterial.roughnessMap = roughnessMap;
  floorMaterial.metalnessMap = metalnessMap;
  floorMaterial.normalScale.setScalar(0.55);
  floorMaterial.needsUpdate = true;
}
loadFloorTexture().catch((error) => {
  console.error('Unable to load the floor texture maps.', error);
});

const grid = new THREE.GridHelper(30, 30, '#28606a', '#18343e');
grid.position.y = -0.105;
grid.material.transparent = true;
grid.material.opacity = 0.32;
scene.add(grid);

const wallMaterial = new THREE.MeshStandardMaterial({
  color: '#1b333c',
  roughness: 0.62,
  metalness: 0.28,
});
const xWallGeometry = new THREE.BoxGeometry(WALL_THICKNESS, 1.2, 28);
const zWallGeometry = new THREE.BoxGeometry(28, 1.2, WALL_THICKNESS);
const walls = [
  [-ARENA_HALF_SIZE, 0.48, 0, xWallGeometry],
  [ARENA_HALF_SIZE, 0.48, 0, xWallGeometry],
  [0, 0.48, -ARENA_HALF_SIZE, zWallGeometry],
  [0, 0.48, ARENA_HALF_SIZE, zWallGeometry],
];
for (const [x, y, z, geometry] of walls) {
  const wall = new THREE.Mesh(geometry, wallMaterial);
  wall.position.set(x, y, z);
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
}

const obstacleMaterial = new THREE.MeshStandardMaterial({
  color: '#354650',
  roughness: 0.48,
  metalness: 0.42,
});
const obstacleGeometry = new THREE.BoxGeometry(
  OBSTACLE_HALF_WIDTH * 2,
  1.25,
  OBSTACLE_HALF_DEPTH * 2,
);
const obstaclePositions = [
  [-4.6, -3.3],
  [4.7, 2.5],
  [-2.6, 5.3],
  [5.8, -5.2],
  [-6.6, 3.2],
  [2.1, -1.3],
];
const obstacles = [];
for (const [x, z] of obstaclePositions) {
  const obstacle = new THREE.Mesh(obstacleGeometry, obstacleMaterial);
  obstacle.position.set(x, 0.625, z);
  obstacle.castShadow = true;
  obstacle.receiveShadow = true;
  scene.add(obstacle);
  obstacles.push(obstacle);
}

const player = createPlayer('#4de4d0');
player.position.set(0, 0, 0);
scene.add(player);

const previewScene = new THREE.Scene();
previewScene.background = new THREE.Color('#0b1a22');
previewScene.add(new THREE.HemisphereLight('#c7f7ff', '#202a31', 2.1));
const previewKeyLight = new THREE.DirectionalLight('#fff2d5', 3);
previewKeyLight.position.set(2, 4, 4);
previewScene.add(previewKeyLight);
const previewCamera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
previewCamera.position.set(0, 1.4, 3.8);
const previewRenderer = new THREE.WebGLRenderer({
  canvas: previewCanvas,
  alpha: true,
  antialias: true,
});
previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
previewRenderer.outputColorSpace = THREE.SRGBColorSpace;
previewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
previewRenderer.toneMappingExposure = 1.15;
const previewControls = new OrbitControls(previewCamera, previewCanvas);
previewControls.enableDamping = true;
previewControls.enablePan = false;
previewControls.minDistance = 2.4;
previewControls.maxDistance = 5.5;
previewControls.target.set(0, 0.5, 0);
const previewPlayer = createPlayer('#4de4d0');
previewScene.add(previewPlayer);
const previewFloor = new THREE.Mesh(
  new THREE.CircleGeometry(1.5, 48),
  new THREE.MeshBasicMaterial({ color: '#102831' }),
);
previewFloor.rotation.x = -Math.PI / 2;
previewFloor.position.y = -0.08;
previewScene.add(previewFloor);

const orbMaterial = createOrbMaterial();
const orbGeometry = new THREE.IcosahedronGeometry(0.34, 2);
const orbs = INITIAL_ORB_POSITIONS.map(([x, z], index) => {
  const mesh = new THREE.Mesh(orbGeometry, orbMaterial);
  mesh.position.set(x, 0.75 + (index % 3) * 0.12, z);
  mesh.castShadow = true;
  scene.add(mesh);
  return { mesh, collected: false, phase: index * 0.8 };
});
let hazards = [];

const portalMaterial = createPortalMaterial();
const portal = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), portalMaterial);
portal.rotation.x = -Math.PI / 2;
portal.position.set(0, 0.015, 0);
portal.visible = false;
scene.add(portal);
const portalRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.27, 0.055, 10, 64),
  new THREE.MeshStandardMaterial({
    color: '#56e8dc',
    emissive: '#24cabc',
    emissiveIntensity: 1.1,
    metalness: 0.7,
    roughness: 0.24,
  }),
);
portalRing.rotation.x = Math.PI / 2;
portalRing.position.y = 0.09;
portalRing.visible = false;
scene.add(portalRing);

function placeOrbs(positions) {
  orbs.forEach((orb, index) => {
    const [x, z] = positions[index];
    orb.collected = false;
    orb.phase = index * 0.8;
    orb.mesh.position.set(x, 0.75 + (index % 3) * 0.12, z);
    orb.mesh.rotation.set(0, 0, 0);
    orb.mesh.visible = true;
    if (!orb.mesh.parent) scene.add(orb.mesh);
  });
}

function clearHazards() {
  hazards.forEach((hazard) => scene.remove(hazard.mesh));
  hazards = [];
}

function populateLevel(orbPositions, levelNumber) {
  placeOrbs(orbPositions);
  clearHazards();
  hazards = Array.from(
    { length: getHazardCount(levelNumber) },
    (_, index) => createSpikyOrb(index),
  );
  const hazardPositions = generateSafePositions(
    obstaclePositions,
    orbPositions,
    hazards.length,
    HAZARD_PLACEMENT_DISTANCE,
  );
  placeSpikyOrbs(hazards, hazardPositions);
  hazards.forEach((hazard) => scene.add(hazard.mesh));
}
populateLevel(INITIAL_ORB_POSITIONS, 1);

const decorationGeometry = new THREE.ConeGeometry(0.2, 0.72, 5);
const decorationMaterial = new THREE.MeshStandardMaterial({
  color: '#38646c',
  roughness: 0.46,
  metalness: 0.38,
  emissive: '#11353a',
  emissiveIntensity: 0.45,
});
const decorationTransforms = [];
for (let i = 0; i < 16; i += 1) {
  const coordinate = -11.5 + i * (23 / 15);
  decorationTransforms.push([coordinate, -13.25, i * 0.31]);
  decorationTransforms.push([coordinate, 13.25, -i * 0.27]);
  decorationTransforms.push([-13.25, coordinate, i * 0.24]);
  decorationTransforms.push([13.25, coordinate, -i * 0.29]);
}

let decorations = null;
let decorationsInstanced = true;
function setDecorationMode(instanced) {
  if (decorations) {
    scene.remove(decorations);
    if (Array.isArray(decorations)) {
      for (const mesh of decorations) scene.remove(mesh);
    }
  }
  decorationsInstanced = instanced;
  if (instanced) {
    const meshes = new THREE.InstancedMesh(
      decorationGeometry,
      decorationMaterial,
      decorationTransforms.length,
    );
    const transform = new THREE.Object3D();
    decorationTransforms.forEach(([x, z, rotation], index) => {
      transform.position.set(x, 0.26, z);
      transform.rotation.y = rotation;
      transform.scale.setScalar(0.8 + (index % 4) * 0.12);
      transform.updateMatrix();
      meshes.setMatrixAt(index, transform.matrix);
    });
    meshes.castShadow = true;
    meshes.receiveShadow = true;
    scene.add(meshes);
    decorations = meshes;
  } else {
    decorations = decorationTransforms.map(([x, z, rotation], index) => {
      const mesh = new THREE.Mesh(decorationGeometry, decorationMaterial);
      mesh.position.set(x, 0.26, z);
      mesh.rotation.y = rotation;
      mesh.scale.setScalar(0.8 + (index % 4) * 0.12);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    });
  }
  setInstancingMode(instanced);
}
setDecorationMode(true);

const pressedKeys = new Set();
const blockedKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']);
const cameraForward = new THREE.Vector3();
const cameraRight = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);
const movementVector = new THREE.Vector3();
window.addEventListener('keydown', (event) => {
  if (blockedKeys.has(event.key)) event.preventDefault();
  pressedKeys.add(event.key.toLowerCase());
});
window.addEventListener('keyup', (event) => pressedKeys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => pressedKeys.clear());

let level = 1;
let score = 0;
let totalScore = 0;
let highScore = loadHighScore();
let timeLeft = GAME_DURATION;
let runTime = 0;
let slowTimeRemaining = 0;
let gameState = 'playing';
let previousFrame = performance.now();
let smoothedFrameTime = 16.7;
let elapsed = 0;

function updateHud() {
  renderHud({
    level,
    score,
    orbCount: ORB_COUNT,
    totalScore,
    highScore,
    runTime,
    timeLeft,
  });
}

function updateHighScore() {
  if (totalScore <= highScore) return;
  highScore = totalScore;
  saveHighScore(highScore);
}

let leaderboardOpen = false;
function openLeaderboard() {
  if (leaderboardOpen) return;
  leaderboardOpen = true;
  if (gameState === 'playing') gameState = 'paused';
  showLeaderboard(loadTopScores());
}

function closeLeaderboard() {
  if (!leaderboardOpen) return;
  leaderboardOpen = false;
  if (gameState === 'paused') gameState = 'playing';
  hideLeaderboard();
}

function applyLevelTheme() {
  const theme = LEVEL_THEMES[(level - 1) % LEVEL_THEMES.length];
  orbMaterial.uniforms.uOrbColor.value.set(theme.orb);
  floor.material.color.set(theme.floor).lerp(new THREE.Color('#d0d7db'), 0.6);
  scene.background.set(theme.sky);
  scene.fog.color.set(theme.sky);
  fillLight.color.set(theme.orb);
  portalRing.material.color.set(theme.orb);
  portalRing.material.emissive.set(theme.orb);
}

function finishGame() {
  gameState = 'lost';
  recordScore(totalScore);
  updateSlowStatus(0);
  showGameOver({ level, score, orbCount: ORB_COUNT, totalScore, runTime });
}

function advanceLevel() {
  totalScore += LEVEL_ADVANCE_BONUS;
  updateHighScore();
  level += 1;
  score = 0;
  timeLeft = GAME_DURATION;
  gameState = 'playing';
  player.position.set(0, 0, 0);
  player.rotation.y = 0;
  populateLevel(generateOrbPositions(obstaclePositions), level);
  slowTimeRemaining = 0;
  updateSlowStatus(0);
  portal.visible = false;
  portalRing.visible = false;
  hideGameOver();
  applyLevelTheme();
  const theme = LEVEL_THEMES[(level - 1) % LEVEL_THEMES.length];
  setMissionText(`Level ${level}: collect 10 ${theme.name} orbs, then reach the portal.`);
  controls.target.set(0, 0, 0);
  updateHud();
}

function resetGame() {
  if (gameState === 'playing' && totalScore > 0) recordScore(totalScore);
  level = 1;
  score = 0;
  totalScore = 0;
  timeLeft = GAME_DURATION;
  runTime = 0;
  gameState = 'playing';
  player.position.set(0, 0, 0);
  player.rotation.y = 0;
  populateLevel(INITIAL_ORB_POSITIONS, level);
  slowTimeRemaining = 0;
  updateSlowStatus(0);
  portal.visible = false;
  portalRing.visible = false;
  hideGameOver();
  setMissionText('Collect all 10 energy orbs, then reach the portal.');
  applyLevelTheme();
  controls.target.set(0, 0, 0);
  updateHud();
}

bindUiActions({
  onColorChange(color) {
    setPlayerColor(player, color);
    setPlayerColor(previewPlayer, color);
  },
  onReset: resetGame,
  onToggleInstancing() {
    setDecorationMode(!decorationsInstanced);
  },
  onOpenLeaderboard: openLeaderboard,
  onCloseLeaderboard: closeLeaderboard,
});

function updateGame(delta) {
  if (gameState !== 'playing') return;
  elapsed += delta;
  orbMaterial.uniforms.uTime.value = elapsed;
  portalMaterial.uniforms.uTime.value = elapsed;
  player.position.y = Math.sin(elapsed * 4) * 0.035;
  animateSpikyOrbs(hazards, elapsed, delta, obstaclePositions);

  runTime += delta;
  timeLeft = Math.max(0, timeLeft - delta);
  slowTimeRemaining = Math.max(0, slowTimeRemaining - delta);

  const forward = Number(pressedKeys.has('w') || pressedKeys.has('arrowup')) -
    Number(pressedKeys.has('s') || pressedKeys.has('arrowdown'));
  const sideways = Number(pressedKeys.has('d') || pressedKeys.has('arrowright')) -
    Number(pressedKeys.has('a') || pressedKeys.has('arrowleft'));
  camera.getWorldDirection(cameraForward);
  cameraForward.y = 0;
  cameraForward.normalize();
  cameraRight.crossVectors(cameraForward, worldUp).normalize();
  movementVector.copy(cameraForward).multiplyScalar(forward).addScaledVector(cameraRight, sideways);
  if (movementVector.lengthSq() > 0) {
    const speed = slowTimeRemaining > 0 ? PLAYER_SPEED * SLOWED_SPEED_FACTOR : PLAYER_SPEED;
    movementVector.normalize().multiplyScalar(speed * delta);
    player.position.add(movementVector);
    player.rotation.y = Math.atan2(movementVector.x, movementVector.z);
    clampPlayerToArena(player);
    resolveObstacleCollisions(player, obstacles);
  }
  if (detectSpikyOrbContact(player, hazards)) slowTimeRemaining = SLOW_DURATION;
  updateSlowStatus(slowTimeRemaining);

  for (const orb of orbs) {
    if (orb.collected) continue;
    orb.mesh.rotation.y += delta * 1.35;
    orb.mesh.position.y = 0.75 + Math.sin(elapsed * 2.3 + orb.phase) * 0.16;
    if (Math.hypot(player.position.x - orb.mesh.position.x, player.position.z - orb.mesh.position.z) < 0.8) {
      orb.collected = true;
      orb.mesh.visible = false;
      score += 1;
      totalScore += ORB_POINTS;
      timeLeft += ORB_TIME_BONUS;
      updateHighScore();
      if (score === ORB_COUNT) {
        clearHazards();
        portal.visible = true;
        portalRing.visible = true;
        setMissionText('All orbs secured. Reach the glowing portal at the arena center!');
      }
    }
  }

  if (score === ORB_COUNT && Math.hypot(player.position.x, player.position.z) < 1.35) {
    advanceLevel();
  } else if (timeLeft <= 0) {
    finishGame();
  }
  controls.target.set(player.position.x, 0, player.position.z);
  updateHud();
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  const previewWidth = Math.max(1, previewCanvas.clientWidth);
  const previewHeight = Math.max(1, previewCanvas.clientHeight);
  previewCamera.aspect = previewWidth / previewHeight;
  previewCamera.updateProjectionMatrix();
  previewRenderer.setSize(previewWidth, previewHeight, false);
}
window.addEventListener('resize', resize);
resize();
applyLevelTheme();
updateHud();

function animate(now) {
  requestAnimationFrame(animate);
  const delta = Math.min((now - previousFrame) / 1000, 0.05);
  previousFrame = now;
  smoothedFrameTime += (delta * 1000 - smoothedFrameTime) * 0.08;
  updateGame(delta);
  controls.update();
  renderer.render(scene, camera);
  previewControls.update();
  previewPlayer.rotation.y += delta * 0.35;
  previewRenderer.render(previewScene, previewCamera);
  updatePerformanceHud({
    fps: Math.round(1000 / Math.max(smoothedFrameTime, 0.1)),
    frameTime: smoothedFrameTime,
    drawCalls: renderer.info.render.calls,
  });
}
requestAnimationFrame(animate);
