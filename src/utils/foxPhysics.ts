import type { FoxAction } from './foxInteractions';

export interface FoxSpringState {
  x: number;
  y: number;
  rotZ: number;
  rotY: number;
  spinTarget: number;
  scaleX: number;
  scaleY: number;
  vx: number;
  vy: number;
  vRotZ: number;
  vRotY: number;
  vScaleX: number;
  vScaleY: number;
}

export const INITIAL_SPRING_STATE: FoxSpringState = {
  x: 0,
  y: 0,
  rotZ: 0,
  rotY: 0,
  spinTarget: 0,
  scaleX: 1,
  scaleY: 1,
  vx: 0,
  vy: 0,
  vRotZ: 0,
  vRotY: 0,
  vScaleX: 0,
  vScaleY: 0,
};

export interface IdleAlivePose {
  y: number;
  rotZ: number;
  scaleX: number;
  scaleY: number;
  isBlinking: boolean;
}

/**
 * Continuous organic idle motion: breathing squash-and-stretch,
 * curious gentle sway, periodic playful micro-hop, and natural blinking.
 */
export function computeIdleAlivePose(tSec: number, reducedMotion = false): IdleAlivePose {
  if (reducedMotion) {
    return { y: 0, rotZ: 0, scaleX: 1, scaleY: 1, isBlinking: false };
  }

  // Smooth organic chest breathing cycle (~3.0s period)
  const breath = Math.sin(tSec * 2.1);
  // Curious subtle body/head sway (~4.6s period)
  const sway = Math.sin(tSec * 1.35) * 1.85 + Math.sin(tSec * 0.62) * 0.85;

  // Periodic playful curious perk/hop every 6.4 seconds (brief 0.55s bounce)
  const hopPhase = tSec % 6.4;
  let perkHop = 0;
  if (hopPhase > 5.75 && hopPhase < 6.3) {
    const u = (hopPhase - 5.75) / 0.55;
    perkHop = -Math.sin(u * Math.PI) * 9.5;
  }

  // Natural blinking every ~3.8 seconds (160ms closed window)
  const blinkCycle = tSec % 3.85;
  const isBlinking = blinkCycle > 3.66 && blinkCycle < 3.82;

  return {
    y: breath * 4.8 + perkHop,
    rotZ: sway,
    scaleX: 1 - breath * 0.017 - (perkHop < -2 ? 0.016 : 0),
    scaleY: 1 + breath * 0.024 + (perkHop < -2 ? 0.024 : 0),
    isBlinking,
  };
}

/**
 * Injects seamless physical velocity impulses into the live spring solver
 * so rapid interactions blend fluidly instead of snapping or resetting.
 */
export function applyFoxImpulse(
  state: FoxSpringState,
  action: FoxAction,
  direction = 1,
): FoxSpringState {
  const dir = direction >= 0 ? 1 : -1;

  switch (action) {
    case 'tickle':
      return {
        ...state,
        vy: state.vy - 240,
        vRotZ: state.vRotZ + 95 * dir,
        vScaleX: state.vScaleX + 1.55,
        vScaleY: state.vScaleY - 1.35,
      };
    case 'poke':
      return {
        ...state,
        vx: state.vx - 195 * dir,
        vy: state.vy - 70,
        vRotZ: state.vRotZ - 135 * dir,
        vScaleX: state.vScaleX - 1.15,
        vScaleY: state.vScaleY + 1.05,
      };
    case 'pet':
      return {
        ...state,
        vy: state.vy - 95,
        vRotZ: state.vRotZ + 44 * dir,
        vScaleX: state.vScaleX + 0.8,
        vScaleY: state.vScaleY + 0.65,
      };
    case 'treat':
      return {
        ...state,
        vy: state.vy - 175,
        vScaleX: state.vScaleX + 1.25,
        vScaleY: state.vScaleY - 1.05,
      };
    case 'pitch':
      return {
        ...state,
        vy: state.vy - 210,
        vScaleX: state.vScaleX + 0.55,
        vScaleY: state.vScaleY + 1.15,
      };
    case 'trick':
      return {
        ...state,
        spinTarget: state.spinTarget + 360 * dir,
        vy: state.vy - 235,
        vScaleX: state.vScaleX - 0.6,
        vScaleY: state.vScaleY + 0.9,
      };
  }
}

/**
 * Advances the damped spring-damper physics solver by dt seconds.
 */
export function stepFoxSpring(state: FoxSpringState, dtRaw: number): FoxSpringState {
  const dt = Math.min(0.035, Math.max(0.001, dtRaw));

  const kPos = 170;
  const dPos = 15.5;
  const kRot = 185;
  const dRot = 13.5;
  const kSpin = 92;
  const dSpin = 14.5;
  const kScale = 210;
  const dScale = 16;

  const ax = -kPos * state.x - dPos * state.vx;
  const ay = -kPos * state.y - dPos * state.vy;
  const aRotZ = -kRot * state.rotZ - dRot * state.vRotZ;
  const aRotY = kSpin * (state.spinTarget - state.rotY) - dSpin * state.vRotY;
  const aScaleX = kScale * (1 - state.scaleX) - dScale * state.vScaleX;
  const aScaleY = kScale * (1 - state.scaleY) - dScale * state.vScaleY;

  const vx = state.vx + ax * dt;
  const vy = state.vy + ay * dt;
  const vRotZ = state.vRotZ + aRotZ * dt;
  const vRotY = state.vRotY + aRotY * dt;
  const vScaleX = state.vScaleX + aScaleX * dt;
  const vScaleY = state.vScaleY + aScaleY * dt;

  let rotY = state.rotY + vRotY * dt;
  let nextVRotY = vRotY;
  let spinTarget = state.spinTarget;

  // Normalize completed full turns cleanly once nearly settled
  if (Math.abs(spinTarget - rotY) < 0.6 && Math.abs(vRotY) < 2 && spinTarget !== 0) {
    rotY = 0;
    nextVRotY = 0;
    spinTarget = 0;
  }

  return {
    x: state.x + vx * dt,
    y: state.y + vy * dt,
    rotZ: state.rotZ + vRotZ * dt,
    rotY,
    spinTarget,
    scaleX: Math.max(0.84, Math.min(1.18, state.scaleX + vScaleX * dt)),
    scaleY: Math.max(0.84, Math.min(1.18, state.scaleY + vScaleY * dt)),
    vx,
    vy,
    vRotZ,
    vRotY: nextVRotY,
    vScaleX,
    vScaleY,
  };
}

/** Detects a seamless horizontal swipe/flick gesture across the fox to trigger a 360 spin */
export function detectSwipeSpin(dx: number, dy: number, elapsedMs: number): -1 | 0 | 1 {
  if (elapsedMs > 520) return 0;
  if (Math.abs(dx) < 52) return 0;
  if (Math.abs(dx) <= Math.abs(dy) * 1.2) return 0;
  return dx > 0 ? 1 : -1;
}
