import * as THREE from 'three';

const HEIGHT = 1024;

export function createGalaxyTexture() {
  const canvas = document.createElement('canvas');
  const width = Math.max(
    512,
    Math.min(4096, Math.round((HEIGHT * window.innerWidth) / window.innerHeight)),
  );
  canvas.width = width;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');

  const background = context.createLinearGradient(0, 0, 0, HEIGHT);
  background.addColorStop(0, '#050a17');
  background.addColorStop(0.52, '#10132c');
  background.addColorStop(1, '#070b19');
  context.fillStyle = background;
  context.fillRect(0, 0, width, HEIGHT);

  let seed = 20261229;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  context.globalCompositeOperation = 'screen';
  const clouds = [
    [width * 0.15, HEIGHT * 0.53, HEIGHT * 0.38, '70, 60, 210'],
    [width * 0.31, HEIGHT * 0.45, HEIGHT * 0.42, '30, 145, 220'],
    [width * 0.5, HEIGHT * 0.45, HEIGHT * 0.46, '155, 55, 205'],
    [width * 0.69, HEIGHT * 0.43, HEIGHT * 0.4, '35, 115, 195'],
    [width * 0.84, HEIGHT * 0.5, HEIGHT * 0.32, '185, 55, 150'],
  ];
  for (const [x, y, radius, color] of clouds) {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${color}, 0.3)`);
    gradient.addColorStop(0.45, `rgba(${color}, 0.14)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  context.save();
  context.translate(width * 0.68, HEIGHT * 0.38);
  context.rotate(-0.24);
  context.scale(1, 0.46);
  const armCount = 2;
  const armRadius = Math.min(width * 0.42, HEIGHT * 0.36);
  for (let arm = 0; arm < armCount; arm += 1) {
    context.beginPath();
    for (let step = 0; step <= 320; step += 1) {
      const progress = step / 320;
      const radius = 12 + progress * armRadius;
      const angle = progress * Math.PI * 3 + (arm * Math.PI * 2) / armCount;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = 'rgba(126, 165, 255, 0.14)';
    context.lineWidth = 18;
    context.shadowColor = 'rgba(126, 165, 255, 0.42)';
    context.shadowBlur = 30;
    context.stroke();
  }
  const core = context.createRadialGradient(0, 0, 4, 0, 0, 112);
  core.addColorStop(0, 'rgba(255, 228, 190, 0.95)');
  core.addColorStop(0.12, 'rgba(255, 174, 224, 0.68)');
  core.addColorStop(1, 'rgba(180, 110, 255, 0)');
  context.fillStyle = core;
  context.beginPath();
  context.arc(0, 0, 112, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.globalCompositeOperation = 'source-over';
  const starColors = ['235, 245, 255', '167, 208, 255', '255, 220, 236', '255, 245, 218'];
  for (let index = 0; index < 1700; index += 1) {
    const x = random() * width;
    const y = random() * HEIGHT;
    const radius = random() < 0.94 ? 0.35 + random() * 0.75 : 1 + random() * 1.35;
    const alpha = 0.25 + random() * 0.7;
    const color = starColors[Math.floor(random() * starColors.length)];
    context.fillStyle = `rgba(${color}, ${alpha})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    if (radius > 1.7) {
      context.strokeStyle = `rgba(${color}, ${alpha * 0.55})`;
      context.lineWidth = 0.6;
      context.beginPath();
      context.moveTo(x - radius * 2.2, y);
      context.lineTo(x + radius * 2.2, y);
      context.moveTo(x, y - radius * 2.2);
      context.lineTo(x, y + radius * 2.2);
      context.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
