import * as THREE from 'three';

/**
 * Uniforms shared by every material in both canvases, so wind, time and
 * the "golden hour" grade at the end of the page stay in sync.
 */
export const shared = {
  uTime: { value: 0 },
  /** 0 = bright midday (hero), 1 = warm golden hour (contact section). */
  uGold: { value: 0 },
  /** Where the creature stands (x, z) and how wide a patch of grass it presses down. */
  uPress: { value: new THREE.Vector3(0, 0, 1.15) },
};

/** Height of the meadow at (x, z). The hill rises to the right and drops away behind a crest. */
export function groundHeight(x: number, z: number): number {
  let y = 0.11 * x + 0.16 * Math.sin(0.33 * x + 0.4) + 0.1 * Math.sin(0.21 * z + 0.6 * x);
  const behind = z + 2.5;
  if (behind < 0) y -= 0.05 * behind * behind;
  return y;
}


export const NOISE_GLSL = /* glsl */ `
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1,0,0)), u.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), u.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), u.x), u.y);
  return mix(a, b, u.z);
}
`;

/** Deterministic PRNG so the meadow looks the same on every visit. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const linear = (hex: string) => new THREE.Color(hex);
