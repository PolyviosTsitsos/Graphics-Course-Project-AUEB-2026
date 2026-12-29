import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const ORB_COUNT = 10;
const GAME_DURATION = 30;
const ORB_TIME_BONUS = 2;
const PLAYER_RADIUS = 0.42;
const WALL_THICKNESS = 0.55;
const ARENA_HALF_SIZE = 14;
const ARENA_LIMIT = ARENA_HALF_SIZE - WALL_THICKNESS / 2 - PLAYER_RADIUS;

const gameRoot = document.querySelector('#game');
const levelElement = document.querySelector('#level');
const scoreElement = document.querySelector('#score');
const totalScoreElement = document.querySelector('#total-score');
const highScoreElement = document.querySelector('#high-score');
const runTimeElement = document.querySelector('#run-time');
const timerElement = document.querySelector('#timer');
const fpsElement = document.querySelector('#fps');
const frameTimeElement = document.querySelector('#frame-time');
const drawCallsElement = document.querySelector('#draw-calls');
const missionText = document.querySelector('#mission-text');
const resultBanner = document.querySelector('#result-banner');
const resultTitle = document.querySelector('#result-title');
const resultMessage = document.querySelector('#result-message');
const previewCanvas = document.querySelector('#preview-canvas');
const HIGH_SCORE_STORAGE_KEY = 'orbital-collector-high-score';
const savedHighScore = Number(window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY));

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

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: '#10232c', roughness: 0.82, metalness: 0.16 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.12;
floor.receiveShadow = true;
scene.add(floor);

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
const obstacleGeometry = new THREE.BoxGeometry(2.4, 1.25, 1.5);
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

function createPlayer(color) {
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

const orbMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uOrbColor: { value: new THREE.Color('#4de4d0') },
  },
  vertexShader: `
    uniform float uTime;
    varying vec3 vPosition;
    varying vec3 vNormal;
    void main() {
      vPosition = position;
      vNormal = normalize(normalMatrix * normal);
      vec3 displaced = position + normal * (0.035 * sin(uTime * 2.4 + position.y * 9.0));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uOrbColor;
    varying vec3 vPosition;
    varying vec3 vNormal;
    void main() {
      float pulse = 0.72 + 0.28 * sin(uTime * 2.4 + vPosition.y * 7.0);
      float rim = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 2.0);
      vec3 color = mix(uOrbColor, vec3(1.0), rim * 0.65);
      gl_FragColor = vec4(color * pulse * 1.35, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
});
const orbGeometry = new THREE.IcosahedronGeometry(0.34, 2);
const orbPositions = [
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
const orbs = orbPositions.map(([x, z], index) => {
  const mesh = new THREE.Mesh(orbGeometry, orbMaterial);
  mesh.position.set(x, 0.75 + (index % 3) * 0.12, z);
  mesh.castShadow = true;
  scene.add(mesh);
  return { mesh, collected: false, phase: index * 0.8 };
});

const portalMaterial = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  transparent: true,
  side: THREE.DoubleSide,
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec2 centered = vUv - 0.5;
      float radius = length(centered);
      float angle = atan(centered.y, centered.x);
      float ring = sin(radius * 58.0 - uTime * 3.2 + sin(angle * 5.0 + uTime) * 2.0);
      float edge = (1.0 - smoothstep(0.39, 0.5, radius)) * smoothstep(0.05, 0.22, radius);
      vec3 color = mix(vec3(0.34, 0.18, 0.95), vec3(0.13, 0.92, 0.83), ring * 0.5 + 0.5);
      gl_FragColor = vec4(color, edge * (0.58 + 0.32 * sin(uTime * 2.0 + radius * 22.0)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
});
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

const levelThemes = [
  { name: 'mint', orb: '#4de4d0', floor: '#10232c', sky: '#07131d' },
  { name: 'amber', orb: '#ffb45b', floor: '#2c231b', sky: '#170f0a' },
  { name: 'violet', orb: '#bf8cff', floor: '#211a30', sky: '#100b1a' },
  { name: 'coral', orb: '#ff6f91', floor: '#2d1822', sky: '#1a0c16' },
  { name: 'blue', orb: '#70a8ff', floor: '#15243a', sky: '#091426' },
];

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

function generateOrbPositions() {
  const positions = [];
  for (let attempt = 0; positions.length < ORB_COUNT && attempt < 2000; attempt += 1) {
    const x = THREE.MathUtils.randFloat(-10.5, 10.5);
    const z = THREE.MathUtils.randFloat(-10.5, 10.5);
    const overlapsObstacle = obstaclePositions.some(([obstacleX, obstacleZ]) =>
      Math.abs(x - obstacleX) < 2.1 && Math.abs(z - obstacleZ) < 1.65,
    );
    const isTooCloseToCenter = Math.hypot(x, z) < 3.2;
    const isTooCloseToOrb = positions.some(([otherX, otherZ]) =>
      Math.hypot(x - otherX, z - otherZ) < 3.2,
    );
    if (overlapsObstacle || isTooCloseToCenter || isTooCloseToOrb) continue;
    positions.push([x, z]);
  }
  if (positions.length !== ORB_COUNT) {
    throw new Error(`Could not place all ${ORB_COUNT} orbs for the next level.`);
  }
  return positions;
}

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
  document.querySelector('#optimization-label').textContent =
    `Instancing: ${instanced ? 'ON' : 'OFF'}`;
  document.querySelector('#optimization-button').setAttribute('aria-pressed', String(instanced));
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
let highScore = Number.isSafeInteger(savedHighScore) && savedHighScore >= 0 ? savedHighScore : 0;
let timeLeft = GAME_DURATION;
let runTime = 0;
let gameState = 'playing';
let previousFrame = performance.now();
let smoothedFrameTime = 16.7;
let elapsed = 0;

function updateHud() {
  levelElement.textContent = String(level).padStart(2, '0');
  scoreElement.textContent = `${String(score).padStart(2, '0')} / ${ORB_COUNT}`;
  totalScoreElement.textContent = String(totalScore);
  highScoreElement.textContent = String(highScore);
  runTimeElement.textContent = formatRunTime(runTime);
  const seconds = Math.max(0, Math.ceil(timeLeft));
  timerElement.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function formatRunTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');
  return hours > 0
    ? `${String(hours).padStart(2, '0')}:${formattedMinutes}:${formattedSeconds}`
    : `${formattedMinutes}:${formattedSeconds}`;
}

function updateHighScore() {
  if (totalScore <= highScore) return;
  highScore = totalScore;
  window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(highScore));
}

function applyLevelTheme() {
  const theme = levelThemes[(level - 1) % levelThemes.length];
  orbMaterial.uniforms.uOrbColor.value.set(theme.orb);
  floor.material.color.set(theme.floor);
  scene.background.set(theme.sky);
  scene.fog.color.set(theme.sky);
  fillLight.color.set(theme.orb);
  portalRing.material.color.set(theme.orb);
  portalRing.material.emissive.set(theme.orb);
}

function finishGame() {
  gameState = 'lost';
  resultTitle.textContent = 'Game Over';
  resultMessage.textContent =
    `Level ${level}: ${score}/${ORB_COUNT} orbs · Score ${totalScore} · Time ${formatRunTime(runTime)}.`;
  resultBanner.hidden = false;
  missionText.textContent = 'Game over — restart to try again.';
}

function advanceLevel() {
  totalScore += 10;
  updateHighScore();
  level += 1;
  score = 0;
  timeLeft = GAME_DURATION;
  gameState = 'playing';
  player.position.set(0, 0, 0);
  player.rotation.y = 0;
  placeOrbs(generateOrbPositions());
  portal.visible = false;
  portalRing.visible = false;
  resultBanner.hidden = true;
  applyLevelTheme();
  const theme = levelThemes[(level - 1) % levelThemes.length];
  missionText.textContent = `Level ${level}: collect 10 ${theme.name} orbs, then reach the portal.`;
  controls.target.set(0, 0, 0);
  updateHud();
}

function resetGame() {
  level = 1;
  score = 0;
  totalScore = 0;
  timeLeft = GAME_DURATION;
  runTime = 0;
  gameState = 'playing';
  player.position.set(0, 0, 0);
  player.rotation.y = 0;
  placeOrbs(orbPositions);
  portal.visible = false;
  portalRing.visible = false;
  resultBanner.hidden = true;
  missionText.textContent = 'Collect all 10 energy orbs, then reach the portal.';
  applyLevelTheme();
  controls.target.set(0, 0, 0);
  updateHud();
}

function resolveObstacleCollisions() {
  for (const obstacle of obstacles) {
    const halfWidth = 1.2 + PLAYER_RADIUS;
    const halfDepth = 0.75 + PLAYER_RADIUS;
    const offsetX = player.position.x - obstacle.position.x;
    const offsetZ = player.position.z - obstacle.position.z;
    const nearestX = Math.max(-1.2, Math.min(1.2, offsetX));
    const nearestZ = Math.max(-0.75, Math.min(0.75, offsetZ));
    let dx = offsetX - nearestX;
    let dz = offsetZ - nearestZ;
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

document.querySelectorAll('.swatch').forEach((button) => {
  button.addEventListener('click', () => {
    const color = button.dataset.color;
    player.userData.suitMaterial.color.set(color);
    player.userData.suitMaterial.emissive.set(color);
    previewPlayer.userData.suitMaterial.color.set(color);
    previewPlayer.userData.suitMaterial.emissive.set(color);
    document.querySelectorAll('.swatch').forEach((swatch) => {
      const selected = swatch === button;
      swatch.classList.toggle('selected', selected);
      swatch.setAttribute('aria-pressed', String(selected));
    });
  });
});

document.querySelector('#optimization-button').addEventListener('click', () => {
  setDecorationMode(!decorationsInstanced);
});
document.querySelector('#reset-button').addEventListener('click', resetGame);
document.querySelector('#play-again-button').addEventListener('click', resetGame);

function updateGame(delta) {
  elapsed += delta;
  orbMaterial.uniforms.uTime.value = elapsed;
  portalMaterial.uniforms.uTime.value = elapsed;
  player.position.y = Math.sin(elapsed * 4) * 0.035;

  if (gameState !== 'playing') return;
  runTime += delta;
  timeLeft = Math.max(0, timeLeft - delta);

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
    movementVector.normalize().multiplyScalar(6.2 * delta);
    player.position.add(movementVector);
    player.rotation.y = Math.atan2(movementVector.x, movementVector.z);
    player.position.x = THREE.MathUtils.clamp(player.position.x, -ARENA_LIMIT, ARENA_LIMIT);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -ARENA_LIMIT, ARENA_LIMIT);
    resolveObstacleCollisions();
  }

  for (const orb of orbs) {
    if (orb.collected) continue;
    orb.mesh.rotation.y += delta * 1.35;
    orb.mesh.position.y = 0.75 + Math.sin(elapsed * 2.3 + orb.phase) * 0.16;
    if (Math.hypot(player.position.x - orb.mesh.position.x, player.position.z - orb.mesh.position.z) < 0.8) {
      orb.collected = true;
      orb.mesh.visible = false;
      score += 1;
      totalScore += 1;
      timeLeft += ORB_TIME_BONUS;
      updateHighScore();
      if (score === ORB_COUNT) {
        portal.visible = true;
        portalRing.visible = true;
        missionText.textContent = 'All orbs secured. Reach the glowing portal at the arena center!';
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
  fpsElement.textContent = String(Math.round(1000 / Math.max(smoothedFrameTime, 0.1)));
  frameTimeElement.textContent = `${smoothedFrameTime.toFixed(1)} ms`;
  drawCallsElement.textContent = String(renderer.info.render.calls);
}
requestAnimationFrame(animate);
