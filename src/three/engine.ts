import * as THREE from 'three';
import { createClouds } from './clouds';
import { CREATURE_HEIGHT, Creature } from './creature';
import { createMeadow, createSky } from './meadow';
import { groundHeight, shared } from './shared';

export interface EngineElements {
  worldCanvas: HTMLCanvasElement;
  stageCanvas: HTMLCanvasElement;
  hero: HTMLElement;
  about: HTMLElement;
  contact: HTMLElement;
}

const CAM_Z = 9.2;
const CAM_Y = 1.3;
const NARROW = 820;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Zone = 'hero' | 'none' | 'contact';

export function startEngine(el: EngineElements): () => void {
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const lowPower = coarse || small;

  const heroCard = el.hero.querySelector<HTMLElement>('.hero__card');
  const heroWords = el.hero.querySelector<HTMLElement>('.hero__flank--right');
  const contactSlot = el.contact.querySelector<HTMLElement>('.contact__slot');

  // ---------- renderers ----------
  const world = new THREE.WebGLRenderer({ canvas: el.worldCanvas, antialias: true, powerPreference: 'high-performance' });
  let worldDpr = Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.5);
  world.setPixelRatio(worldDpr);
  const stage = new THREE.WebGLRenderer({ canvas: el.stageCanvas, antialias: true, alpha: true, premultipliedAlpha: true });
  // The creature canvas is cheap (it only draws the creature), so supersample it for silkier fur.
  let stageDpr = lowPower ? Math.min(window.devicePixelRatio, 2) : Math.min(2, Math.max(window.devicePixelRatio, 1.5));
  stage.setPixelRatio(stageDpr);
  stage.setClearColor(0x000000, 0);
  stage.autoClear = false;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 2000);
  const look = new THREE.Vector3(0, 1.5, 0);
  camera.position.set(0, CAM_Y, CAM_Z);
  camera.lookAt(look);

  // ---------- world scene ----------
  const worldScene = new THREE.Scene();
  worldScene.add(createSky());
  worldScene.add(createClouds(camera.position, lowPower ? 0.6 : 1));
  const meadow = createMeadow({ blades: lowPower ? 55000 : 150000, cameraZ: CAM_Z });
  worldScene.add(meadow.group);

  // ---------- stage scene (the creature) ----------
  const depthScene = new THREE.Scene();
  depthScene.add(meadow.depthGroup);
  const stageScene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#e2eefb', '#7c9a48', 1.5);
  const sun = new THREE.DirectionalLight('#fff4e4', 2.6);
  sun.position.set(-4, 6, 5);
  stageScene.add(hemi, sun);
  const creature = new Creature(lowPower ? 34 : 48, lowPower ? 0.68 : 1);
  stageScene.add(creature.root);

  // ---------- input ----------
  let elapsed = 0;
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight * 0.4, active: false, lastMove: -10 };
  const scr = { cx: 0, cy: 0, r: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.lastMove = elapsed;
  };
  // `click`, not pointerdown: a scroll swipe on a phone never fires it
  const onDown = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a,button,input,textarea,summary,[data-no-creature]')) return;
    // on phones the contact strip has no headroom above the creature: no hopping into the card
    if (narrow && zone === 'contact') return;
    if (Math.hypot(e.clientX - scr.cx, e.clientY - scr.cy) < scr.r * 1.1) creature.jump();
  };
  const onLeave = () => (pointer.active = false);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('click', onDown);
  document.addEventListener('pointerleave', onLeave);

  // ---------- helpers ----------
  const tmpV = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const heroPoint = new THREE.Vector3(0, groundHeight(0, 0), 0);
  const toScreenY = (p: THREE.Vector3) => (-tmpV.copy(p).project(camera).y * 0.5 + 0.5) * vh;
  const toScreenX = (p: THREE.Vector3) => (tmpV.copy(p).project(camera).x * 0.5 + 0.5) * vw;
  const poseCamera = (dx = 0, dy = 0, dz = 0) => {
    camera.position.set(dx, CAM_Y + dy, CAM_Z + dz);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  };

  /** Where the ray through a screen pixel meets the meadow. */
  const groundAtScreen = (px: number, py: number, out: THREE.Vector3): boolean => {
    tmpV.set((px / vw) * 2 - 1, -(py / vh) * 2 + 1, 0.5).unproject(camera);
    tmpDir.copy(tmpV).sub(camera.position).normalize();
    const o = camera.position;
    let prev = 0;
    for (let s = 0.4; s < 40; s += 0.08) {
      const x = o.x + tmpDir.x * s;
      const y = o.y + tmpDir.y * s;
      const z = o.z + tmpDir.z * s;
      if (y <= groundHeight(x, z)) {
        let a = prev;
        let b = s;
        for (let i = 0; i < 12; i++) {
          const m = (a + b) / 2;
          const p = o.clone().addScaledVector(tmpDir, m);
          if (p.y <= groundHeight(p.x, p.z)) b = m;
          else a = m;
        }
        out.copy(o).addScaledVector(tmpDir, b);
        return true;
      }
      prev = s;
    }
    return false;
  };

  /** Pixel height of the creature at scale 1 standing at `p`. */
  const pixelHeight = (p: THREE.Vector3) => toScreenY(p) - toScreenY(tmpDir.copy(p).setY(p.y + CREATURE_HEIGHT));

  // ---------- layout ----------
  let vw = 0;
  let vh = 0;
  let narrow = false;
  let baseTanV = Math.tan(THREE.MathUtils.degToRad(18));

  const setFov = (tanV: number) => {
    camera.fov = THREE.MathUtils.radToDeg(Math.atan(tanV) * 2);
    camera.updateProjectionMatrix();
  };

  /**
   * Phones: fit the creature into the free band between the headline and the intro card,
   * standing on the grass, by zooming and tilting the camera (never overlapping text).
   */
  const fitHero = () => {
    look.y = 1.5;
    baseTanV = Math.max(Math.tan(THREE.MathUtils.degToRad(18)), 0.33 / (vw / vh));
    setFov(baseTanV);
    poseCamera();
    if (!narrow || !heroCard || !heroWords) return;
    // layout positions (ignoring the reveal transforms, which may still be animating)
    const layoutTop = (n: HTMLElement) => {
      let y = 0;
      let cur: HTMLElement | null = n;
      while (cur && cur !== el.hero) {
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return y;
    };
    const bandTop = layoutTop(heroWords) + heroWords.offsetHeight + 22;
    const bandBottom = layoutTop(heroCard) - 16;
    const bandH = Math.max(90, bandBottom - bandTop);
    for (let i = 0; i < 6; i++) {
      setFov(baseTanV);
      poseCamera();
      const h = pixelHeight(heroPoint) * 1.06; // sprout + a little air
      if (h > bandH) baseTanV *= (h / bandH) * 1.01;
      setFov(baseTanV);
      poseCamera();
      // feet a little below the middle of the band; tilting up moves the scene down the screen
      const want = bandBottom - Math.max(0, bandH - h) * 0.35;
      const feet = toScreenY(heroPoint);
      const visH = 2 * CAM_Z * baseTanV;
      look.y = THREE.MathUtils.clamp(look.y + ((want - feet) / vh) * visH * 0.9, -1.5, 4);
    }
    poseCamera();
  };

  const resize = () => {
    vw = el.hero.clientWidth || window.innerWidth;
    vh = el.hero.clientHeight || window.innerHeight;
    narrow = vw < NARROW;
    camera.aspect = vw / vh;
    fitHero();
    world.setSize(vw, vh, false);
    stage.setSize(vw, vh, false);
  };
  resize();
  window.addEventListener('resize', resize);
  // web fonts change the headline height on phones; refit once they land
  document.fonts?.ready.then(() => resize());

  // ---------- choreography ----------
  // The creature lives in the meadow. On first open it drops out of the sky onto the hill,
  // winks and waves. It parks off-screen while the panels cover the meadow and walks in
  // again from the right when the Contact section opens up.
  const desktopContact = { x: 2.9, z: -0.9 };
  const anchor = new THREE.Vector3();
  let anchorScale = 1;

  /** Resolve the current zone's standing spot (feet on the ground) and size. */
  const resolveAnchor = (zone: Zone): boolean => {
    if (zone === 'hero') {
      anchor.copy(heroPoint);
      anchorScale = 1;
      return true;
    }
    if (zone === 'contact') {
      if (!narrow || !contactSlot) {
        anchor.set(desktopContact.x, groundHeight(desktopContact.x, desktopContact.z), desktopContact.z);
        anchorScale = 1;
        return true;
      }
      // phones: stand in the reserved slot under the contact card, on the real grass there
      const r = contactSlot.getBoundingClientRect();
      if (!groundAtScreen(vw * 0.5, r.bottom - 22, anchor)) return false;
      const want = Math.min(r.height * 0.8, vh * 0.26);
      anchorScale = want / Math.max(1, pixelHeight(anchor));
      return true;
    }
    return false;
  };

  /** Just beyond the right edge of the view, measured at the anchor's depth. */
  const offscreenRight = () => {
    const depth = camera.position.z - anchor.z;
    const halfW = depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    return halfW - anchor.x + 1.6 * anchorScale + 0.4;
  };

  const pos = new THREE.Vector3();
  let zone: Zone | null = null;
  let offX = 0; // walk-in offset from the anchor, in world units
  let launchDelay = 0.8;
  let launchDrop = false;
  let shake = 0;
  const markArrived = () => document.documentElement.classList.add('is-arrived');

  const rootStyle = document.documentElement.style;
  let lastVars = '';

  // ---------- loop ----------
  const clock = new THREE.Timer();
  let raf = 0;
  let frameNo = 0;

  // If frames run slow for a couple of seconds, step resolution down (weak GPUs).
  let slowFrames = 0;
  const adapt = (rawDt: number) => {
    if (rawDt > 0.2) return; // tab switches, throttling
    slowFrames = rawDt > 1 / 42 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames < 90) return;
    slowFrames = 0;
    if (stageDpr > 1) stageDpr = 1;
    else if (worldDpr > 0.75) worldDpr = Math.max(0.75, worldDpr * 0.8);
    else return;
    world.setPixelRatio(worldDpr);
    stage.setPixelRatio(stageDpr);
    resize();
  };

  const tick = (fixedDt?: number) => {
    clock.update();
    if (fixedDt === undefined) adapt(clock.getDelta());
    const dt = fixedDt ?? Math.min(clock.getDelta(), 1 / 20);
    const t = (elapsed += dt);
    const reduced = reducedMQ.matches;
    shared.uTime.value += dt * (reduced ? 0.25 : 1);
    if (narrow && ++frameNo % 45 === 0 && zone === 'hero') fitHero();

    const aboutTop = el.about.getBoundingClientRect().top;
    const contactRect = el.contact.getBoundingClientRect();
    const prog = (top: number) => clamp01((vh - top) / (vh * 0.85));
    const p1 = prog(aboutTop);
    const p3 = prog(contactRect.top);
    shared.uGold.value = ease(p3) * 0.7;

    // camera: slow drift like the reference, a whisper of mouse parallax
    const mx = pointer.active ? pointer.x / vw - 0.5 : 0;
    const my = pointer.active ? pointer.y / vh - 0.5 : 0;
    const drift = reduced ? 0 : narrow ? 0.35 : 1;
    if (shake > 0) shake = Math.max(0, shake - dt * 3.5);
    poseCamera(
      Math.sin(t * 0.09) * 0.7 * drift + mx * 0.35,
      Math.sin(t * 0.13) * 0.06 * drift - my * 0.12 + Math.sin(t * 70) * 0.05 * shake,
      Math.cos(t * 0.09) * 0.25 * drift,
    );

    // ---------- which zone is the meadow showing? ----------
    let nextZone: Zone = 'none';
    if (aboutTop > 1) nextZone = 'hero';
    else if (narrow && contactSlot) {
      // phones: arrive once the slot is fully on screen, leave once it has scrolled away
      const r = contactSlot.getBoundingClientRect();
      const fully = r.top >= 0 && r.bottom <= vh + 1;
      nextZone = zone === 'contact' ? (r.top < vh ? 'contact' : 'none') : fully ? 'contact' : 'none';
    } else if (p3 > 0.45) nextZone = 'contact';

    if (nextZone !== zone) {
      resolveAnchor(nextZone);
      if (nextZone === 'hero') {
        offX = 0;
        if (zone === null && !reduced) {
          launchDrop = true; // hidden for a beat, then it drops out of the sky
          creature.root.visible = false;
        } else {
          creature.root.visible = true;
          launchDrop = false;
          markArrived();
        }
      } else if (nextZone === 'contact') {
        creature.root.visible = true;
        offX = reduced ? 0 : offscreenRight(); // stroll in from the right
      } else {
        offX = 0;
      }
      zone = nextZone;
    }
    const haveAnchor = zone !== 'none' && resolveAnchor(zone);

    if (launchDelay > 0) {
      launchDelay -= dt;
      if (launchDelay <= 0 && launchDrop) {
        launchDrop = false;
        const depth = camera.position.z - heroPoint.z;
        const topY = look.y + depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        creature.root.visible = true;
        creature.drop(topY - heroPoint.y + 0.6, () => {
          shake = 1;
          markArrived();
        });
      }
    }
    let arrivedNow = false;
    if (offX > 0 && launchDelay <= 0) {
      const speed = 1.7 * anchorScale * Math.min(1, 0.25 + offX / (1.2 * anchorScale));
      offX = Math.max(0, offX - speed * dt);
      if (offX === 0) arrivedNow = true;
    }
    if (arrivedNow) creature.wave(zone === 'contact');

    const prevX = pos.x;
    if (haveAnchor) {
      pos.set(anchor.x + offX, 0, anchor.z);
      pos.y = groundHeight(pos.x, pos.z);
    }
    const vx = dt > 0 && offX > 0 ? (pos.x - prevX) / dt / anchorScale : 0;
    creature.root.position.copy(pos);
    creature.scale = anchorScale;
    shared.uPress.value.set(pos.x, pos.z, 1.15 * anchorScale);
    const slope = (groundHeight(pos.x + 0.3, pos.z) - groundHeight(pos.x - 0.3, pos.z)) / 0.6;
    creature.slope = Math.atan(slope);

    // creature's on-screen centre, for gaze and hover
    scr.cx = toScreenX(tmpDir.copy(pos).setY(pos.y + creature.centerY * anchorScale));
    scr.cy = toScreenY(tmpDir.copy(pos).setY(pos.y + creature.centerY * anchorScale));
    const topPx = toScreenY(tmpDir.copy(pos).setY(pos.y + CREATURE_HEIGHT * anchorScale));
    scr.r = zone === 'none' ? 0 : Math.max(20, (scr.cy - topPx) * 1.05);

    let gaze = { x: 0, y: 0 };
    if (!pointer.active || t - pointer.lastMove > 6) {
      gaze = { x: Math.sin(t * 0.45) * 0.55 + Math.sin(t * 1.3) * 0.12, y: Math.sin(t * 0.37) * 0.25 };
    } else {
      gaze = {
        x: THREE.MathUtils.clamp((pointer.x - scr.cx) / (vw * 0.35), -1, 1),
        y: THREE.MathUtils.clamp((pointer.y - scr.cy) / (vh * 0.45), -1, 1),
      };
    }
    const hovering = pointer.active && Math.hypot(pointer.x - scr.cx, pointer.y - scr.cy) < scr.r * 0.95;
    creature.update(dt, { look: gaze, vx, hover: hovering, reduced });

    // hero headline hugs the creature's spot (desktop); expose progress for CSS
    const hx = toScreenX(tmpDir.copy(heroPoint).setY(heroPoint.y + creature.centerY));
    const hy = toScreenY(tmpDir.copy(heroPoint).setY(heroPoint.y + creature.centerY));
    const hr = Math.abs(toScreenX(tmpDir.copy(heroPoint).setX(0.95).setY(heroPoint.y + creature.centerY)) - hx);
    const vars = `${hx.toFixed(0)}|${hy.toFixed(0)}|${hr.toFixed(0)}|${p1.toFixed(3)}|${p3.toFixed(3)}`;
    if (vars !== lastVars) {
      lastVars = vars;
      rootStyle.setProperty('--cx', `${hx.toFixed(1)}px`);
      rootStyle.setProperty('--cy', `${hy.toFixed(1)}px`);
      rootStyle.setProperty('--cr', `${hr.toFixed(1)}px`);
      rootStyle.setProperty('--p-hero', p1.toFixed(3));
      rootStyle.setProperty('--p-contact', p3.toFixed(3));
    }

    // ---------- render ----------
    // The creature is part of the meadow, so it is clipped to wherever the meadow shows.
    const windows: [number, number][] = [];
    const heroWin = Math.max(0, Math.min(vh, aboutTop));
    if (heroWin > 0) windows.push([0, heroWin]);
    const cTop = Math.max(0, contactRect.top);
    const cBot = Math.min(vh, contactRect.bottom);
    if (cBot - cTop > 0) windows.push([cTop, cBot]);
    if (windows.length) world.render(worldScene, camera);

    stage.setScissorTest(false);
    stage.clear(true, true, true);
    stage.setScissorTest(true);
    for (const [top, bottom] of windows) {
      stage.setScissor(0, vh - bottom, vw, bottom - top);
      stage.render(depthScene, camera);
      if (zone !== 'none') stage.render(stageScene, camera);
    }
    stage.setScissorTest(false);
  };

  const frame = () => {
    raf = requestAnimationFrame(frame);
    tick();
  };
  frame();

  if (import.meta.env.DEV) {
    const w = window as unknown as { __advance: (s: number) => void; __bench: (n: number) => number };
    // Dev-only: step the scene with a fixed timestep (for testing in throttled tabs).
    w.__advance = (sec: number) => {
      for (let i = 0; i < Math.round(sec * 60); i++) tick(1 / 60);
    };
    // Dev-only: render n frames back to back and wait for the GPU, to measure real cost.
    w.__bench = (n: number) => {
      const px = new Uint8Array(4);
      const sync = (r: THREE.WebGLRenderer) => {
        const gl = r.getContext();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      };
      const t0 = performance.now();
      for (let i = 0; i < n; i++) {
        tick();
        sync(world);
        sync(stage);
      }
      return (performance.now() - t0) / n;
    };
  }

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('click', onDown);
    document.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
    world.dispose();
    stage.dispose();
  };
}
