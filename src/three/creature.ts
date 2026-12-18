import * as THREE from 'three';
import { NOISE_GLSL, linear, shared } from './shared';

/* ------------------------------------------------------------------ */
/* Shell-texture fur                                                   */
/* ------------------------------------------------------------------ */

const FUR_VERT = /* glsl */ `
attribute float aLayer;
uniform float uFurLen;
uniform float uFaceShort;
uniform vec3 uFaceDir;
uniform vec3 uGravity;
uniform float uScale;
varying vec3 vBase;
varying vec3 vObjN;
varying float vH;
varying vec3 vN;
varying vec3 vWorld;
${NOISE_GLSL}
void main() {
  vec3 n = normalize(normal);
  float face = smoothstep(0.8, 0.95, dot(n, uFaceDir)) * uFaceShort;
  float len = uFurLen * (1.0 - 0.6 * face);
  vec3 flow = vec3(vnoise3(position * 4.5), vnoise3(position * 4.5 + 17.0), vnoise3(position * 4.5 + 31.0)) - 0.5;
  vec3 p = position + n * len * aLayer;
  p += flow * len * 0.75 * aLayer * aLayer;
  vec4 w = modelMatrix * vec4(p, 1.0);
  w.xyz += uGravity * len * uScale * aLayer * aLayer;
  vWorld = w.xyz;
  vBase = position;
  vObjN = n;
  vH = aLayer;
  vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const FUR_FRAG = /* glsl */ `
uniform float uDensity;
uniform vec3 uRoot, uMid, uTip;
uniform vec3 uLightDir, uLightCol, uLightColGold, uSky, uGround;
uniform float uGold;
varying vec3 vBase;
varying vec3 vObjN;
varying float vH;
varying vec3 vN;
varying vec3 vWorld;
${NOISE_GLSL}
void main() {
  vec3 q = vBase * uDensity;
  vec3 id = floor(q);
  vec3 f = fract(q) - 0.5 - (vec3(hash13(id + 3.1), hash13(id + 5.7), hash13(id + 9.3)) - 0.5) * 0.7;
  vec3 on = normalize(vObjN);
  f -= dot(f, on) * on;               // distance measured in the surface plane
  float rnd = hash13(id);
  float strand = mix(0.45, 1.0, rnd);
  float t = vH / strand;
  float alpha = 1.0;
  if (vH > 0.03) {
    if (t > 1.0) discard;
    float rad = 0.72 * (1.0 - t * 0.92);
    float d = length(f);
    alpha = 1.0 - smoothstep(rad * 0.55, rad, d);
    if (alpha < 0.02) discard;
  }

  vec3 N = normalize(vN);
  vec3 L = normalize(uLightDir);
  float wrap = max(dot(N, L) * 0.6 + 0.4, 0.0);
  vec3 hemi = mix(uGround, uSky, N.y * 0.5 + 0.5);
  vec3 base = mix(uRoot, uMid, smoothstep(0.0, 0.55, vH));
  base = mix(base, uTip, smoothstep(0.45, 1.0, t) * (0.7 + 0.3 * rnd));
  base *= 0.94 + 0.12 * hash13(id + 7.0);
  float ao = mix(0.5, 1.0, smoothstep(0.0, 0.8, vH));
  vec3 lc = mix(uLightCol, uLightColGold, uGold);
  vec3 col = base * (hemi * 0.62 + lc * wrap * wrap * 0.85) * ao;
  vec3 V = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  col += mix(uTip, lc, 0.4) * rim * 0.45 * vH;
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

function shellGeometry(base: THREE.BufferGeometry, layers: number): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.attributes.position);
  g.setAttribute('normal', base.attributes.normal);
  const l = new Float32Array(layers);
  for (let i = 0; i < layers; i++) l[i] = i / (layers - 1);
  g.setAttribute('aLayer', new THREE.InstancedBufferAttribute(l, 1));
  g.instanceCount = layers;
  base.computeBoundingSphere();
  g.boundingSphere = base.boundingSphere!.clone();
  g.boundingSphere.radius += 0.4;
  return g;
}

function ellipsoid(rx: number, ry: number, rz: number, w = 48, h = 36) {
  const g = new THREE.SphereGeometry(1, w, h);
  g.scale(rx, ry, rz);
  g.computeVertexNormals();
  return g;
}

/** Body shape: a soft gumdrop, flatter underneath and a touch wider at the hips. */
function deformBody(v: THREE.Vector3): THREE.Vector3 {
  const y = v.y < 0 ? v.y * 0.84 : v.y * 0.97;
  const widen = 1 + 0.07 * Math.max(0, -v.y) - 0.04 * Math.max(0, v.y);
  return new THREE.Vector3(v.x * widen, y, v.z * 0.9 * widen);
}

function bodyGeometry() {
  const g = new THREE.SphereGeometry(1, 96, 72);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = deformBody(v);
    p.setXYZ(i, d.x, d.y, d.z);
  }
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */

export interface CreatureInput {
  /** Where the creature wants to look, -1..1 on each axis (screen space). */
  look: { x: number; y: number };
  /** Horizontal travel velocity in creature-heights per second. */
  vx: number;
  hover: boolean;
  reduced: boolean;
}

const BODY_Y = 1.12;
export const CREATURE_HEIGHT = 2.5;

export class Creature {
  readonly root = new THREE.Group();
  private turn = new THREE.Group();
  private bounce = new THREE.Group();
  private body = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  private eyes: THREE.Group[] = [];
  private happyEyes: THREE.Mesh[] = [];
  private smile: THREE.Mesh;
  private openMouth: THREE.Group;
  private leaves: THREE.Group;
  private shadow: THREE.Mesh;
  private furMats: THREE.ShaderMaterial[] = [];
  private gravity = new THREE.Vector3(0, -0.3, 0);

  // animation state
  private t = 0;
  private walk = 0;
  private facing = 0;
  private stepPhase = 0;
  private feet: THREE.Mesh[] = [];
  private yaw = 0;
  private pitch = 0;
  private blinkIn = 2.5;
  private blink = 0;
  private waveIn = 3.2;
  private waveT = -1;
  private waveBoth = false;
  private dropping = false;
  private bounced = false;
  private landSquash = 0;
  private winkIn = 0;
  private winkT = 0;
  private waveSoon = 0;
  private onLand?: () => void;
  private happy = 0;
  private jumpY = 0;
  private jumpV = 0;
  private leafV = 0;
  private leafA = 0;
  private lastVx = 0;
  scale = 1;
  slope = 0;

  /** `furDensity` < 1 gives chunkier strands that read better on small screens. */
  constructor(layers: number, furDensity = 1) {
    const furUniforms = (len: number, density: number, faceShort = 0) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: FUR_VERT,
        fragmentShader: FUR_FRAG,
        alphaToCoverage: true,
        uniforms: {
          uGold: shared.uGold,
          uFurLen: { value: len },
          uDensity: { value: density * furDensity },
          uFaceShort: { value: faceShort },
          uFaceDir: { value: new THREE.Vector3(0, 0.12, 1).normalize() },
          uGravity: { value: this.gravity },
          uScale: { value: 1 },
          uRoot: { value: linear('#30594a') },
          uMid: { value: linear('#679380') },
          uTip: { value: linear('#b3cdbf') },
          uLightDir: { value: new THREE.Vector3(-0.5, 0.75, 0.6) },
          uLightCol: { value: linear('#fff6ea') },
          uLightColGold: { value: linear('#ffc98f') },
          uSky: { value: linear('#cfe0f0') },
          uGround: { value: linear('#88a560') },
        },
      });
      this.furMats.push(m);
      return m;
    };

    this.root.add(this.turn);
    this.turn.add(this.bounce);

    // feet
    const footGeo = shellGeometry(ellipsoid(0.27, 0.19, 0.31, 32, 24), Math.round(layers * 0.6));
    const footMat = furUniforms(0.08, 96);
    for (const s of [-1, 1]) {
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.set(s * 0.36, 0.19, 0.12);
      foot.frustumCulled = false;
      this.bounce.add(foot);
      this.feet.push(foot);
    }

    // body (head-tracking pivot sits low so the whole blob turns like a head)
    this.body.position.set(0, BODY_Y, 0);
    this.bounce.add(this.body);
    const bodyMesh = new THREE.Mesh(shellGeometry(bodyGeometry(), layers), furUniforms(0.17, 88, 1));
    bodyMesh.frustumCulled = false;
    this.body.add(bodyMesh);

    // arms
    const armGeo = shellGeometry(ellipsoid(0.23, 0.4, 0.25, 32, 24), Math.round(layers * 0.75));
    const armMat = furUniforms(0.12, 92);
    for (const [pivot, s] of [
      [this.armL, -1],
      [this.armR, 1],
    ] as const) {
      pivot.position.set(s * 0.84, 0.08, 0.06);
      const arm = new THREE.Mesh(armGeo, armMat);
      arm.position.set(0, -0.3, 0);
      arm.frustumCulled = false;
      pivot.add(arm);
      this.body.add(pivot);
    }

    // face
    const face = new THREE.Group();
    this.body.add(face);
    const surface = (dir: THREE.Vector3, lift: number) => {
      const p = deformBody(dir.clone().normalize());
      const n = new THREE.Vector3(p.x, p.y / 0.94, p.z / 0.81).normalize();
      return { pos: p.add(n.clone().multiplyScalar(lift)), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n) };
    };
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: '#0b0b0f', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1a1214', roughness: 0.6 });
    for (const s of [-1, 1]) {
      const { pos, quat } = surface(new THREE.Vector3(s * 0.29, 0.13, 1), 0.06);
      const eye = new THREE.Group();
      eye.position.copy(pos);
      eye.quaternion.copy(quat);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.082, 28, 20), eyeMat);
      ball.scale.set(1, 1.12, 0.62);
      eye.add(ball);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), shineMat);
      shine.position.set(-0.026, 0.036, 0.046);
      eye.add(shine);
      const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), shineMat);
      shine2.position.set(0.026, -0.03, 0.044);
      eye.add(shine2);
      face.add(eye);
      this.eyes.push(eye);

      const happy = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.017, 10, 28, Math.PI), darkMat);
      happy.position.copy(pos);
      happy.quaternion.copy(quat);
      happy.translateY(-0.02);
      happy.visible = false;
      face.add(happy);
      this.happyEyes.push(happy);

      const blushPos = surface(new THREE.Vector3(s * 0.5, -0.04, 1), 0.075);
      const blush = new THREE.Mesh(
        new THREE.CircleGeometry(0.07, 28),
        new THREE.MeshBasicMaterial({ color: '#f39aa5', transparent: true, opacity: 0.78, depthWrite: false }),
      );
      blush.position.copy(blushPos.pos);
      blush.quaternion.copy(blushPos.quat);
      blush.scale.set(1.3, 0.85, 1);
      face.add(blush);
    }
    const mouthAt = surface(new THREE.Vector3(0, -0.06, 1), 0.065);
    this.smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 10, 28, Math.PI), darkMat);
    this.smile.position.copy(mouthAt.pos);
    this.smile.quaternion.copy(mouthAt.quat);
    this.smile.rotateZ(Math.PI);
    this.smile.translateY(-0.03);
    face.add(this.smile);

    this.openMouth = new THREE.Group();
    this.openMouth.position.copy(mouthAt.pos);
    this.openMouth.quaternion.copy(mouthAt.quat);
    const mouthShape = new THREE.Mesh(
      new THREE.CircleGeometry(0.07, 28, Math.PI, Math.PI),
      new THREE.MeshBasicMaterial({ color: '#4b1c25' }),
    );
    mouthShape.scale.set(1, 0.85, 1);
    const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshBasicMaterial({ color: '#ec7b8a' }));
    tongue.position.set(0, -0.045, 0.002);
    tongue.scale.set(1.2, 0.6, 1);
    this.openMouth.add(mouthShape, tongue);
    this.openMouth.visible = false;
    face.add(this.openMouth);

    // sprout
    const sproutMat = new THREE.MeshStandardMaterial({ color: '#6cc493', roughness: 0.45, emissive: '#12402a', emissiveIntensity: 0.35, side: THREE.DoubleSide });
    const leafMat = new THREE.MeshPhysicalMaterial({ color: '#86d7a8', roughness: 0.42, clearcoat: 0.4, emissive: '#18502f', emissiveIntensity: 0.3, side: THREE.DoubleSide });
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.8, 0),
      new THREE.Vector3(0.0, 1.02, 0.0),
      new THREE.Vector3(0.025, 1.18, 0),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 16, 0.026, 8), sproutMat);
    this.body.add(stem);
    this.leaves = new THREE.Group();
    this.leaves.position.set(0.025, 1.17, 0);
    const leafGeo = leafGeometry();
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(s, 1, 1);
      leaf.rotation.set(-0.35, s * 0.15, s * (s > 0 ? 0.42 : 0.5));
      this.leaves.add(leaf);
    }
    this.body.add(this.leaves);

    // soft contact shadow
    const sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    const g = sc.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, 'rgba(0,0,0,0.85)');
    grd.addColorStop(0.45, 'rgba(0,0,0,0.45)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.5),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), color: '#123018', transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.03;
    this.shadow.renderOrder = -1;
    this.root.add(this.shadow);
  }

  /** Say hi: one arm, or both arms for a big hello. */
  wave(both = false) {
    this.waveT = 0;
    this.waveBoth = both;
    this.waveIn = 7 + Math.random() * 4;
  }

  /** Fall from `height` above the ground: land, bounce once, then wink and wave. */
  drop(height: number, onLand?: () => void) {
    this.jumpY = height;
    this.jumpV = -2;
    this.dropping = true;
    this.bounced = false;
    this.onLand = onLand;
  }

  get airborne() {
    return this.jumpY > 0.01;
  }

  jump() {
    if (this.jumpY < 0.05) this.jumpV = 4.2;
    this.happy = 1;
  }

  /** Screen-independent anchor for the head-tracking centre, in root space. */
  get centerY() {
    return BODY_Y + 0.1;
  }

  update(dt: number, input: CreatureInput) {
    const t = (this.t += dt);
    const damp = (a: number, b: number, k: number) => a + (b - a) * (1 - Math.exp(-k * dt));

    // walking: derived from travel velocity
    const speed = Math.abs(input.vx);
    const walkTarget = input.reduced ? 0 : Math.min(1, speed / 0.35);
    this.walk = damp(this.walk, walkTarget, walkTarget > this.walk ? 10 : 4);
    const dir = Math.sign(input.vx || this.lastVx);
    if (speed > 0.02) this.lastVx = input.vx;
    // three-quarter turn toward travel, so the face stays visible while it walks
    this.facing = damp(this.facing, this.walk > 0.2 ? dir * 0.95 * Math.min(1, this.walk * 1.4) : 0, 6);
    this.turn.rotation.y = this.facing;

    // a waddling step cycle: one full cycle = two steps
    const STRIDE = 0.22;
    this.stepPhase += dt * (speed > 0.05 ? (speed / (4 * STRIDE)) * Math.PI * 2 : 0);
    const ph = this.stepPhase;
    const w = this.walk;
    const bob = (0.5 - 0.5 * Math.cos(ph * 2)) * 0.07 * w; // body rises as each foot passes under

    // jumps and the launch drop share the same little physics
    this.jumpV -= 14 * dt;
    this.jumpY += this.jumpV * dt;
    if (this.jumpY <= 0) {
      this.jumpY = 0;
      if (this.jumpV < 0) {
        const impact = -this.jumpV;
        if (impact > 2) this.landSquash = Math.min(1, impact / 13);
        if (this.dropping && !this.bounced) {
          this.jumpV = impact * 0.22; // one small bounce
          this.bounced = true;
          this.onLand?.();
        } else {
          this.jumpV = 0;
          if (this.dropping) {
            this.dropping = false;
            this.winkIn = 0.35;
          }
        }
      }
    }
    this.landSquash = Math.max(0, this.landSquash - dt * 2.4);
    const sq = this.landSquash * Math.cos((1 - this.landSquash) * 10);

    // after landing: wink, then wave hello
    if (this.winkIn > 0) {
      this.winkIn -= dt;
      if (this.winkIn <= 0) {
        this.winkT = 0.7;
        this.waveSoon = 0.75;
      }
    }
    this.winkT = Math.max(0, this.winkT - dt);
    if (this.waveSoon > 0) {
      this.waveSoon -= dt;
      if (this.waveSoon <= 0) this.wave(false);
    }
    const winking = this.winkT > 0;

    const breathe = Math.sin(t * 2.2) * 0.018;
    const land = (0.5 + 0.5 * Math.cos(ph * 2)) * w * 0.035; // slight settle on each footfall
    this.bounce.position.y = bob + this.jumpY;
    // feet stay planted: cancel the body bob, then step forward/back and lift alternately
    this.feet.forEach((f, i) => {
      const fp = ph + (i === 0 ? 0 : Math.PI);
      f.position.z = 0.12 + Math.sin(fp) * STRIDE * w;
      f.position.y = 0.19 - bob + Math.max(0, Math.cos(fp)) * 0.13 * w;
      f.rotation.x = -Math.sin(fp) * 0.35 * w;
    });
    const stretch = this.dropping && this.jumpV < -3 ? Math.min(0.12, -this.jumpV * 0.008) : 0;
    this.bounce.scale.set(
      1 + land * 0.6 - breathe * 0.4 + sq * 0.24 - stretch * 0.5,
      1 - land + breathe - sq * 0.3 + stretch,
      1 + land * 0.6 - breathe * 0.4 + sq * 0.24 - stretch * 0.5,
    );

    // look at the cursor (disabled while walking: it faces where it's going)
    const lookAmt = 1 - Math.min(1, this.walk * 1.5);
    this.yaw = damp(this.yaw, input.look.x * 0.62 * lookAmt, 6);
    this.pitch = damp(this.pitch, input.look.y * 0.38 * lookAmt, 6);
    const tilt = winking ? Math.sin(Math.min(1, (0.7 - this.winkT) / 0.15) * Math.PI * 0.5) * 0.14 : 0;
    this.body.rotation.set(this.pitch, this.yaw, -this.yaw * 0.12 + Math.sin(ph) * 0.09 * w - tilt, 'YXZ');

    // arms: swing while walking, rest otherwise, wave from time to time
    // arms swing forward/back opposite to the feet
    this.armR.rotation.x = Math.sin(ph) * 0.55 * w;
    this.armL.rotation.x = -Math.sin(ph) * 0.55 * w;
    let rRest = 0.42 + Math.sin(t * 2.2 + 1) * 0.03 - 0.12 * w;
    let lRest = -0.42 - Math.sin(t * 2.2) * 0.03 + 0.12 * w;
    if (this.dropping && this.jumpY > 0.3) {
      // arms up while falling
      rRest = 2.2 + Math.sin(t * 22) * 0.25;
      lRest = -2.2 - Math.sin(t * 22 + 1) * 0.25;
    }
    this.waveIn -= dt;
    if (this.waveIn <= 0 && this.waveT < 0 && this.walk < 0.1) {
      this.waveT = 0;
      this.waveBoth = false;
      this.waveIn = 6 + Math.random() * 5;
    }
    if (this.waveT >= 0) {
      this.waveT += dt;
      const dur = this.waveBoth ? 2.6 : 2.2;
      const env = Math.min(1, this.waveT / 0.3) * Math.min(1, Math.max(0, (dur - this.waveT) / 0.35));
      const wave = 2.55 + Math.sin(this.waveT * 13) * 0.32;
      rRest = rRest + (wave - rRest) * env;
      if (this.waveBoth) lRest = lRest + (-wave - lRest) * env;
      if (this.waveT > dur) this.waveT = -1;
    }
    this.armR.rotation.z = damp(this.armR.rotation.z, rRest, 14);
    this.armL.rotation.z = damp(this.armL.rotation.z, lRest, 14);

    // face: blink, happy squint
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) {
      this.blink = 0.16;
      this.blinkIn = 2 + Math.random() * 3.5;
    }
    this.blink = Math.max(0, this.blink - dt);
    const blinkScale = this.blink > 0 ? Math.abs(this.blink - 0.08) / 0.08 : 1;
    const wantHappy = input.hover || this.waveT >= 0 || (this.jumpY > 0.02 && !this.dropping);
    this.happy = damp(this.happy, wantHappy ? 1 : 0, wantHappy ? 12 : 4);
    const isHappy = this.happy > 0.5;
    this.eyes.forEach((e, i) => {
      const winkThis = winking && i === 1;
      e.visible = !isHappy && !winkThis;
      e.scale.set(1, Math.max(0.08, winking ? 1 : blinkScale), 1);
    });
    this.happyEyes.forEach((h, i) => (h.visible = isHappy || (winking && i === 1)));
    this.smile.visible = !isHappy && !winking;
    this.openMouth.visible = isHappy || winking;

    // sprout: springy, bounces with each step and turn
    const accel = (bob + this.jumpY - this.leafA) * 30 + (this.facing - this.leaves.rotation.y) * 2;
    this.leafV += (-this.leaves.rotation.z * 60 - this.leafV * 6 + accel * 0.6) * dt;
    this.leaves.rotation.z += this.leafV * dt;
    this.leaves.rotation.z = THREE.MathUtils.clamp(this.leaves.rotation.z, -0.5, 0.5) + Math.sin(t * 1.6) * 0.002;
    this.leafA = bob + this.jumpY;

    // fur: gravity plus a lag opposite to travel
    this.gravity.set(THREE.MathUtils.clamp(-input.vx * 0.25, -0.3, 0.3), -0.35 - this.jumpV * 0.04, 0);
    for (const m of this.furMats) m.uniforms.uScale.value = this.scale;

    // whole thing
    this.root.scale.setScalar(this.scale);
    const air = this.jumpY;
    this.shadow.scale.setScalar(1 - Math.min(0.5, air * 0.7));
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - Math.min(0.6, air));
    this.shadow.rotation.set(-Math.PI / 2, 0, this.slope, 'ZXY');
  }
}

function leafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.075, 0.17, 0.085, 0.25, 0.0);
  s.bezierCurveTo(0.17, -0.055, 0.06, -0.05, 0, 0);
  const g = new THREE.ShapeGeometry(s, 16);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    // cup the leaf and curl the tip upward a touch
    p.setZ(i, -y * y * 4 + x * x * 0.6);
    p.setY(i, y + x * x * 0.5);
  }
  g.computeVertexNormals();
  return g;
}
