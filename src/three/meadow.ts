import * as THREE from 'three';
import { NOISE_GLSL, groundHeight, linear, mulberry32, shared } from './shared';

/* ------------------------------------------------------------------ */
/* Grass: one instanced blade mesh, wind-animated in the vertex shader */
/* ------------------------------------------------------------------ */

const GRASS_VERT = /* glsl */ `
attribute vec3 aOffset;
attribute vec4 aParams;   // yaw, height, lean, width
attribute float aVar;
uniform float uTime;
uniform vec3 uPress;
varying float vY;
varying float vVar;
varying float vDist;
varying float vFacing;
${NOISE_GLSL}
void main() {
  float y = position.y;
  float yaw = aParams.x;
  float h = aParams.y;
  float pd = length(aOffset.xz - uPress.xy);
  h *= mix(0.42, 1.0, smoothstep(uPress.z * 0.55, uPress.z, pd));
  float lean = aParams.z;
  vec3 p = vec3(position.x * aParams.w, y * h, 0.0);
  // natural curve
  p.z += lean * y * y * h;
  float c = cos(yaw), s = sin(yaw);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);

  // wind: slow rolling gusts plus a quick flutter
  float gust = vnoise(aOffset.xz * 0.18 + vec2(uTime * 0.35, uTime * 0.12));
  float wind = (gust - 0.35) * 0.55 + sin(uTime * 2.1 + aOffset.x * 0.9 + aOffset.z * 0.6) * 0.05;
  float bend = y * y * h;
  p.x += wind * bend;
  p.z += wind * 0.35 * bend;
  p.y -= abs(wind) * bend * 0.25;

  vec3 world = p + aOffset;
  vec4 mv = modelViewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;
  vY = y;
  vVar = aVar;
  vDist = -mv.z;
  vFacing = abs(s * 0.6 + c * 0.8);
}
`;

const GRASS_FRAG = /* glsl */ `
uniform vec3 uBase; uniform vec3 uMid; uniform vec3 uTip; uniform vec3 uTipGold;
uniform vec3 uHaze; uniform vec3 uHazeGold;
uniform float uGold;
varying float vY;
varying float vVar;
varying float vDist;
varying float vFacing;
void main() {
  vec3 tip = mix(uTip, uTipGold, uGold);
  vec3 col = mix(uBase, uMid, smoothstep(0.0, 0.55, vY));
  col = mix(col, tip, smoothstep(0.45, 1.0, vY) * (0.55 + 0.45 * vVar));
  col *= 0.78 + 0.32 * vVar;
  col *= 0.86 + 0.2 * vFacing;
  vec3 haze = mix(uHaze, uHazeGold, uGold);
  col = mix(col, haze, smoothstep(9.0, 26.0, vDist) * 0.35);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

function bladeGeometry(segments = 5) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < segments; i++) {
    const y = i / segments;
    const w = Math.pow(1 - y, 0.75);
    pos.push(-0.5 * w, y, 0, 0.5 * w, y, 0);
  }
  pos.push(0, 1, 0);
  for (let i = 0; i < segments - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (segments - 1) * 2;
  idx.push(last, last + 1, segments * 2);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export interface Meadow {
  /** Colour pass objects for the world canvas. */
  group: THREE.Group;
  /** Depth-only twins for the stage canvas, so grass can hide the creature's feet. */
  depthGroup: THREE.Group;
}

export function createMeadow(opts: { blades: number; cameraZ: number }): Meadow {
  const rand = mulberry32(7);
  const group = new THREE.Group();
  const depthGroup = new THREE.Group();

  // ---------------- grass ----------------
  const geo = bladeGeometry();
  const n = opts.blades;
  const offsets = new Float32Array(n * 3);
  const params = new Float32Array(n * 4);
  const vars = new Float32Array(n);
  const zNear = 8.6;
  const zFar = -9.5;
  for (let i = 0; i < n; i++) {
    const r = rand();
    const z = zNear - (zNear - zFar) * Math.pow(r, 1.25);
    const dist = opts.cameraZ - z;
    const half = 0.72 * dist + 2.2;
    const x = (rand() * 2 - 1) * half;
    const y = groundHeight(x, z);
    const farBoost = 1 + Math.max(0, dist - 4) * 0.045;
    offsets.set([x, y - 0.02, z], i * 3);
    params.set(
      [
        rand() * Math.PI * 2,
        (0.2 + rand() * 0.22) * (0.9 + 0.2 * farBoost),
        (rand() - 0.5) * 0.9,
        (0.028 + rand() * 0.022) * farBoost,
      ],
      i * 4,
    );
    vars[i] = rand();
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
  geo.setAttribute('aVar', new THREE.InstancedBufferAttribute(vars, 1));
  geo.instanceCount = n;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60);

  const grassMat = new THREE.ShaderMaterial({
    vertexShader: GRASS_VERT,
    fragmentShader: GRASS_FRAG,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: shared.uTime,
      uPress: shared.uPress,
      uGold: shared.uGold,
      uBase: { value: linear('#2f5414') },
      uMid: { value: linear('#6f9a2c') },
      uTip: { value: linear('#c4dc6e') },
      uTipGold: { value: linear('#e6d27a') },
      uHaze: { value: linear('#b9cfa0') },
      uHazeGold: { value: linear('#e9c99a') },
    },
  });
  const grass = new THREE.Mesh(geo, grassMat);
  grass.frustumCulled = false;
  group.add(grass);

  const grassDepthMat = new THREE.ShaderMaterial({
    vertexShader: GRASS_VERT,
    fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }',
    side: THREE.DoubleSide,
    colorWrite: false,
    uniforms: { uTime: shared.uTime, uPress: shared.uPress },
  });
  const grassDepth = new THREE.Mesh(geo, grassDepthMat);
  grassDepth.frustumCulled = false;
  depthGroup.add(grassDepth);

  // ---------------- ground ----------------
  const groundGeo = new THREE.PlaneGeometry(90, 40, 180, 90);
  groundGeo.rotateX(-Math.PI / 2);
  groundGeo.translate(0, 0, -6);
  const gp = groundGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < gp.count; i++) {
    gp.setY(i, groundHeight(gp.getX(i), gp.getZ(i)) - 0.03);
  }
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.ShaderMaterial({
    uniforms: {
      uGold: shared.uGold,
      uA: { value: linear('#3d6a1b') },
      uB: { value: linear('#86a83a') },
      uGoldTint: { value: linear('#b8a24a') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying float vDist;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
        vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uA; uniform vec3 uB; uniform vec3 uGoldTint; uniform float uGold;
      varying vec3 vW; varying float vDist;
      ${NOISE_GLSL}
      void main(){
        float n = vnoise(vW.xz * 1.7) * 0.6 + vnoise(vW.xz * 7.0) * 0.4;
        vec3 col = mix(uA, uB, smoothstep(0.2, 0.9, n) * 0.8 + smoothstep(8.0, 22.0, vDist) * 0.35);
        col = mix(col, uGoldTint, uGold * 0.35);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  group.add(ground);
  const groundDepth = new THREE.Mesh(groundGeo, new THREE.MeshBasicMaterial({ colorWrite: false }));
  depthGroup.add(groundDepth);

  // ---------------- daisies ----------------
  const daisyTex = new THREE.CanvasTexture(drawDaisy());
  daisyTex.colorSpace = THREE.SRGBColorSpace;
  daisyTex.anisotropy = 4;
  const daisyGeo = new THREE.PlaneGeometry(1, 1);
  const daisyMat = new THREE.MeshBasicMaterial({ map: daisyTex, alphaTest: 0.45, side: THREE.DoubleSide });
  const daisyCount = Math.round(n / 260);
  const daisies = new THREE.InstancedMesh(daisyGeo, daisyMat, daisyCount);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sVec = new THREE.Vector3();
  const pVec = new THREE.Vector3();
  for (let i = 0; i < daisyCount; i++) {
    // Daisies come in little clusters, like the reference meadow.
    const z = 6.4 - rand() * 12.5;
    const dist = opts.cameraZ - z;
    const x = (rand() * 2 - 1) * (0.7 * dist + 1);
    if (Math.abs(x) < 1.2 && z > -1.5 && z < 1.5) continue; // keep the creature's spot clear
    const size = 0.07 + rand() * 0.04;
    pVec.set(x, groundHeight(x, z) + 0.22 + rand() * 0.12, z);
    e.set(-Math.PI / 2 + 0.75 + (rand() - 0.5) * 0.4, (rand() - 0.5) * 0.6, rand() * Math.PI);
    q.setFromEuler(e);
    sVec.setScalar(size);
    m.compose(pVec, q, sVec);
    daisies.setMatrixAt(i, m);
  }
  group.add(daisies);

  return { group, depthGroup };
}

function drawDaisy(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.translate(64, 64);
  for (let i = 0; i < 12; i++) {
    g.save();
    g.rotate((i / 12) * Math.PI * 2);
    const grd = g.createLinearGradient(0, 0, 0, -56);
    grd.addColorStop(0, '#e9ece4');
    grd.addColorStop(1, '#ffffff');
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(0, -32, 9, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const center = g.createRadialGradient(-4, -4, 2, 0, 0, 16);
  center.addColorStop(0, '#ffe680');
  center.addColorStop(1, '#e0a821');
  g.fillStyle = center;
  g.beginPath();
  g.arc(0, 0, 15, 0, Math.PI * 2);
  g.fill();
  return c;
}

/* ------------------------------------------------------------------ */
/* Sky dome                                                            */
/* ------------------------------------------------------------------ */

export function createSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uGold: shared.uGold,
      uTop: { value: linear('#4a80bb') },
      uMid: { value: linear('#6a99c8') },
      uHorizon: { value: linear('#aac4de') },
      uTopG: { value: linear('#5f86bd') },
      uMidG: { value: linear('#c9b0b8') },
      uHorizonG: { value: linear('#ffd3a0') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vDir = normalize(w.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uMid, uHorizon, uTopG, uMidG, uHorizonG; uniform float uGold;
      varying vec3 vDir;
      void main(){
        float e = vDir.y;
        vec3 top = mix(uTop, uTopG, uGold), mid = mix(uMid, uMidG, uGold), hor = mix(uHorizon, uHorizonG, uGold);
        vec3 col = mix(hor, mid, smoothstep(-0.02, 0.16, e));
        col = mix(col, top, smoothstep(0.16, 0.5, e));
        // soft sun glow up and to the left, off-frame
        vec3 sunDir = normalize(vec3(-0.55, 0.45 - 0.3 * uGold, -0.7));
        float glow = pow(max(dot(vDir, sunDir), 0.0), 6.0);
        col += glow * mix(vec3(0.06, 0.07, 0.08), vec3(0.25, 0.12, 0.02), uGold);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}
