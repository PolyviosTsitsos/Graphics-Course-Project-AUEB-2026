import * as THREE from 'three';

export function createOrbMaterial() {
  return new THREE.ShaderMaterial({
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
}

export function createPortalMaterial() {
  return new THREE.ShaderMaterial({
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
}
