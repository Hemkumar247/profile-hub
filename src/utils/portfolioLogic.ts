import type { ProjectCategory, ProjectItem } from '../data/portfolioConfig';

export interface FoxGazeTransform {
  nx: number;
  ny: number;
  pupilX: number;
  pupilY: number;
  snoutX: number;
  snoutY: number;
  headX: number;
  headY: number;
  headRotateDeg: number;
  leftEarDeg: number;
  rightEarDeg: number;
  browLiftY: number;
  mapX: number;
  mapY: number;
  mapRotateDeg: number;
  tailWagDeg: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeFoxGaze(
  cursorX: number,
  cursorY: number,
  anchorX: number,
  anchorY: number,
  maxRadius = 420,
  reducedMotion = false,
): FoxGazeTransform {
  if (reducedMotion || maxRadius <= 0) {
    return {
      nx: 0,
      ny: 0,
      pupilX: 0,
      pupilY: 0,
      snoutX: 0,
      snoutY: 0,
      headX: 0,
      headY: 0,
      headRotateDeg: 0,
      leftEarDeg: 0,
      rightEarDeg: 0,
      browLiftY: 0,
      mapX: 0,
      mapY: 0,
      mapRotateDeg: 0,
      tailWagDeg: 0,
    };
  }

  const dx = cursorX - anchorX;
  const dy = cursorY - anchorY;
  const dist = Math.hypot(dx, dy);

  // Soft hyperbolic easing so near movements feel snappy while far edges never snap awkwardly
  const radialStrength = dist === 0 ? 0 : Math.tanh(dist / maxRadius);
  const ux = dist === 0 ? 0 : dx / dist;
  const uy = dist === 0 ? 0 : dy / dist;

  const nx = clamp(ux * radialStrength, -1, 1);
  const ny = clamp(uy * radialStrength, -1, 1);

  return {
    nx,
    ny,
    pupilX: Number((nx * 10.5).toFixed(2)),
    pupilY: Number((ny * 8.2).toFixed(2)),
    snoutX: Number((nx * 7.5).toFixed(2)),
    snoutY: Number((ny * 5.2).toFixed(2)),
    headX: Number((nx * 9.0).toFixed(2)),
    headY: Number((ny * 6.5).toFixed(2)),
    headRotateDeg: Number((nx * 7.2 - ny * 1.4).toFixed(2)),
    leftEarDeg: Number((nx * 6.5 - ny * 4.5).toFixed(2)),
    rightEarDeg: Number((nx * 6.5 + ny * 4.5).toFixed(2)),
    browLiftY: Number((ny * 4.0 - Math.abs(nx) * 1.2).toFixed(2)),
    mapX: Number((-nx * 4.8).toFixed(2)),
    mapY: Number((ny * 3.5).toFixed(2)),
    mapRotateDeg: Number((-nx * 3.2).toFixed(2)),
    tailWagDeg: Number((-nx * 9.5).toFixed(2)),
  };
}

export interface AppleRevealMetrics {
  progress: number;
  frameScale: number;
  borderRadiusPx: number;
  innerMediaScale: number;
  parallaxOffsetY: number;
  activeChapterIndex: number;
}

export function computeAppleRevealMetrics(
  rawProgress: number,
  chapterCount = 3,
): AppleRevealMetrics {
  const progress = clamp(rawProgress, 0, 1);
  // Smooth ease-out curve for the Apple-style aperture expansion in the first half of the scroll
  const expandT = clamp(progress / 0.55, 0, 1);
  const easedExpand = 1 - Math.pow(1 - expandT, 3);

  const frameScale = Number((0.86 + easedExpand * 0.14).toFixed(4));
  const borderRadiusPx = Number((36 - easedExpand * 14).toFixed(2));
  const innerMediaScale = Number((1.12 - easedExpand * 0.12).toFixed(4));
  const parallaxOffsetY = Number((44 - progress * 76).toFixed(2));

  const safeCount = Math.max(1, chapterCount);
  const activeChapterIndex = Math.min(
    safeCount - 1,
    Math.floor(progress * safeCount),
  );

  return {
    progress,
    frameScale,
    borderRadiusPx,
    innerMediaScale,
    parallaxOffsetY,
    activeChapterIndex,
  };
}

export type ProjectFilterValue = 'All' | ProjectCategory;

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectFilterValue,
): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormValidation {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
): ContactFormValidation {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please provide an email address so I can reply.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief note (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
