import * as THREE from 'three';
import { linear, mulberry32, shared } from './shared';

/**
 * One soft, sphere-shaded ball with a slightly ragged rim. Overlapping hundreds
 * of these, each lit by where it sits on its cloud, reads as billowing cumulus.
 */
function drawPuff(): HTMLCanvasElement {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const img = g.createImageData(S, S);
  const rand = mulberry32(11);
  // low-frequency rim wobble
  const k = Array.from({ length: 6 }, () => [rand() * 6.28, 0.03 + rand() * 0.04, 2 + Math.floor(rand() * 5)]);
  const L = [-0.45, -0.55, 0.7];
  const ll = Math.hypot(L[0], L[1], L[2]);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / (S - 1)) * 2 - 1;
      const v = (y / (S - 1)) * 2 - 1;
      const a = Math.atan2(v, u);
      let rim = 0.9;
      for (const [ph, amp, f] of k) rim += Math.sin(a * f + ph) * amp;
      const r = Math.hypot(u, v) / rim;
      const i = (y * S + x) * 4;
      if (r >= 1) {
        img.data[i + 3] = 0;
        continue;
      }
      const nz = Math.sqrt(Math.max(0, 1 - r * r));
      const lam = (u * L[0] + v * L[1] + nz * L[2]) / ll;
      const lum = 0.62 + 0.38 * Math.max(0, lam * 0.5 + 0.5);
      const alpha = Math.pow(1 - r * r, 0.55) * (r > 0.8 ? 1 - (r - 0.8) / 0.2 * 0.35 : 1);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(lum * 255);
      img.data[i + 3] = Math.round(Math.min(1, alpha) * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

const VERT = /* glsl */ `
attribute vec3 aCenter;
attribute vec3 aParams; // size, shade, rotation
uniform float uTime;
varying vec2 vUv;
varying float vShade;
void main() {
  vec3 center = aCenter + vec3(uTime * 0.22, 0.0, 0.0);
  vec4 mv = modelViewMatrix * vec4(center, 1.0);
  float c = cos(aParams.z), s = sin(aParams.z);
  vec2 corner = vec2(c * position.x - s * position.y, s * position.x + c * position.y);
  mv.xy += corner * aParams.x;
  gl_Position = projectionMatrix * mv;
  vUv = uv;
  vShade = aParams.y;
}
`;

const FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uLit, uShadow, uLitG, uShadowG;
uniform float uGold;
varying vec2 vUv;
varying float vShade;
void main() {
  vec4 t = texture2D(uMap, vUv);
  if (t.a < 0.01) discard;
  vec3 lit = mix(uLit, uLitG, uGold);
  vec3 sh = mix(uShadow, uShadowG, uGold);
  float l = clamp(vShade * (0.55 + 0.6 * t.r), 0.0, 1.0);
  vec3 col = mix(sh, lit, l);
  gl_FragColor = vec4(col, t.a);
  #include <colorspace_fragment>
}
`;

interface Lobe {
  x: number;
  y: number;
  z: number;
  r: number;
}

interface CloudSpec {
  x: number;
  base: number;
  z: number;
  lobes: Lobe[];
}

export function createClouds(camera: THREE.Vector3, quality: number): THREE.Mesh {
  const rand = mulberry32(42);
  const sun = new THREE.Vector3(-0.45, 0.65, 0.6).normalize();

  // Each cloud is a stack of big lobes (relative units); puffs cover their surfaces.
  const big: Lobe[] = [
    { x: 0, y: 8, z: 0, r: 15 },
    { x: -16, y: 6, z: 2, r: 11 },
    { x: 16, y: 7, z: -2, r: 12 },
    { x: -6, y: 22, z: 0, r: 13 },
    { x: 9, y: 24, z: 2, r: 12 },
    { x: -1, y: 37, z: -1, r: 11 },
    { x: 11, y: 39, z: 0, r: 8 },
    { x: -12, y: 33, z: 1, r: 8 },
    { x: 3, y: 48, z: 0, r: 8 },
    { x: 26, y: 12, z: 0, r: 9 },
  ];
  const bank = (w: number, hgt: number, n: number): Lobe[] =>
    Array.from({ length: n }, (_, i) => {
      const f = n === 1 ? 0.5 : i / (n - 1);
      const mid = 1 - Math.abs(f - 0.5) * 2;
      const r = hgt * (0.45 + 0.5 * mid) * (0.8 + rand() * 0.4);
      return { x: (f - 0.5) * w, y: r * 0.6 + rand() * hgt * 0.25 * mid, z: (rand() - 0.5) * 8, r };
    });

  const specs: CloudSpec[] = [
    { x: 12, base: -14, z: -150, lobes: big },
    { x: -58, base: -16, z: -165, lobes: bank(62, 16, 7) },
    { x: -112, base: -14, z: -180, lobes: bank(40, 20, 4) },
    { x: 74, base: -16, z: -170, lobes: bank(40, 18, 4) },
    { x: 118, base: -14, z: -185, lobes: [...bank(36, 22, 4), { x: 2, y: 30, z: 0, r: 12 }] },
  ];

  type Puff = { p: THREE.Vector3; size: number; shade: number; rot: number };
  const puffs: Puff[] = [];
  const tmp = new THREE.Vector3();
  for (const s of specs) {
    for (const lobe of s.lobes) {
      // a few big interior puffs so the body never shows sky through it
      for (let j = 0; j < 3; j++) {
        const p = new THREE.Vector3(s.x + lobe.x + (rand() - 0.5) * lobe.r * 0.5, s.base + lobe.y + (rand() - 0.5) * lobe.r * 0.5, s.z + lobe.z - lobe.r * 0.2);
        puffs.push({ p, size: lobe.r * 1.5, shade: 0.55 + 0.25 * THREE.MathUtils.clamp((p.y - s.base) / 45, 0, 1), rot: rand() * Math.PI * 2 });
      }
      const count = Math.round((14 + lobe.r * 2.6) * quality);
      for (let i = 0; i < count; i++) {
        // points on the lobe's camera-facing surface, a few inside for body
        tmp.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 1.2 - 0.2);
        if (tmp.lengthSq() < 1e-4) continue;
        tmp.normalize();
        const depth = i % 5 === 0 ? 0.55 + rand() * 0.25 : 0.82 + rand() * 0.12;
        const n = tmp.clone();
        const p = new THREE.Vector3(s.x + lobe.x, s.base + lobe.y, s.z + lobe.z).addScaledVector(n, lobe.r * depth);
        if (p.y < s.base - 2) p.y = s.base - 2 + rand() * 2; // flat-ish bottoms
        const lightTerm = n.dot(sun) * 0.5 + 0.5;
        const height = THREE.MathUtils.clamp((p.y - s.base) / 45, 0, 1);
        const shade = 0.35 + 0.5 * lightTerm + 0.25 * height - (n.y < -0.3 ? 0.15 : 0) + (rand() - 0.5) * 0.06;
        const size = lobe.r * (0.55 + rand() * 0.45);
        puffs.push({ p, size, shade, rot: rand() * Math.PI * 2 });
      }
    }
  }
  puffs.sort((a, b) => b.p.distanceToSquared(camera) - a.p.distanceToSquared(camera));

  const geo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  geo.index = quad.index;
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('uv', quad.attributes.uv);
  const centers = new Float32Array(puffs.length * 3);
  const params = new Float32Array(puffs.length * 3);
  puffs.forEach((pf, i) => {
    centers.set([pf.p.x, pf.p.y, pf.p.z], i * 3);
    params.set([pf.size, pf.shade, pf.rot * 0.15], i * 3);
  });
  geo.setAttribute('aCenter', new THREE.InstancedBufferAttribute(centers, 3));
  geo.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 3));
  geo.instanceCount = puffs.length;

  const tex = new THREE.CanvasTexture(drawPuff());
  tex.colorSpace = THREE.NoColorSpace;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: shared.uTime,
      uGold: shared.uGold,
      uMap: { value: tex },
      uLit: { value: linear('#ffffff') },
      uShadow: { value: linear('#9fb0c8') },
      uLitG: { value: linear('#fff1dd') },
      uShadowG: { value: linear('#b98f9d') },
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -5;
  return mesh;
}
