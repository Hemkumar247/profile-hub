import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Cherry,
  Heart,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { computeFoxGaze } from '../utils/portfolioLogic';
import {
  INITIAL_FOX_STATE,
  reduceFoxInteraction,
  type FoxAction,
  type FoxInteractionState,
  type FoxMood,
} from '../utils/foxInteractions';
import {
  INITIAL_SPRING_STATE,
  applyFoxImpulse,
  computeIdleAlivePose,
  detectSwipeSpin,
  stepFoxSpring,
  type FoxSpringState,
} from '../utils/foxPhysics';
import { playFoxSound } from '../utils/foxAudio';

interface InteractiveFoxProps {
  mapCaption: string;
}

const STUDIO_FOX_IMAGE = '/src/assets/images/studio_textured_fox_3d_1797349719056.jpg';

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  delayMs: number;
  kind: 'heart' | 'laugh' | 'zap' | 'berry' | 'sparkle';
  label?: string;
}

function buildParticles(action: FoxAction, seed: number): ParticleSpec[] {
  switch (action) {
    case 'tickle':
      return [
        { id: seed * 10 + 1, left: '16%', top: '34%', delayMs: 0, kind: 'laugh', label: 'Ha!' },
        { id: seed * 10 + 2, left: '72%', top: '24%', delayMs: 90, kind: 'laugh', label: 'Hehe!' },
        { id: seed * 10 + 3, left: '50%', top: '14%', delayMs: 160, kind: 'sparkle' },
      ];
    case 'poke':
      return [
        { id: seed * 10 + 1, left: '18%', top: '22%', delayMs: 0, kind: 'zap', label: 'Hmph!' },
        { id: seed * 10 + 2, left: '74%', top: '18%', delayMs: 80, kind: 'zap' },
        { id: seed * 10 + 3, left: '48%', top: '10%', delayMs: 140, kind: 'zap', label: '!' },
      ];
    case 'pet':
      return [
        { id: seed * 10 + 1, left: '24%', top: '18%', delayMs: 0, kind: 'heart' },
        { id: seed * 10 + 2, left: '68%', top: '15%', delayMs: 110, kind: 'heart' },
        { id: seed * 10 + 3, left: '46%', top: '8%', delayMs: 190, kind: 'heart' },
      ];
    case 'treat':
      return [
        { id: seed * 10 + 1, left: '28%', top: '34%', delayMs: 0, kind: 'berry' },
        { id: seed * 10 + 2, left: '64%', top: '28%', delayMs: 100, kind: 'sparkle', label: 'Yum!' },
      ];
    case 'pitch':
      return [
        { id: seed * 10 + 1, left: '22%', top: '52%', delayMs: 0, kind: 'sparkle' },
        { id: seed * 10 + 2, left: '70%', top: '44%', delayMs: 100, kind: 'sparkle' },
      ];
    case 'trick':
      return [
        { id: seed * 10 + 1, left: '18%', top: '26%', delayMs: 0, kind: 'sparkle' },
        { id: seed * 10 + 2, left: '74%', top: '30%', delayMs: 90, kind: 'sparkle', label: '360°' },
        { id: seed * 10 + 3, left: '48%', top: '12%', delayMs: 160, kind: 'sparkle' },
      ];
  }
}

export function InteractiveFox({ mapCaption }: InteractiveFoxProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const foxCardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const rimLightRef = useRef<HTMLDivElement>(null);

  const springRef = useRef<FoxSpringState>(INITIAL_SPRING_STATE);
  const moodRef = useRef<FoxMood>(INITIAL_FOX_STATE.mood);
  const soundEnabledRef = useRef<boolean>(true);
  const particleSeedRef = useRef<number>(0);
  const particleTimerRef = useRef<number | null>(null);

  // Seamless continuous gesture tracking (rubbing ears to pet, rubbing belly to tickle, swiping to spin)
  const lastRubPointRef = useRef<{ x: number; y: number } | null>(null);
  const rubAccumRef = useRef<number>(0);
  const lastGestureTriggerRef = useRef<number>(0);
  const swipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const swipeTriggeredRef = useRef<boolean>(false);

  const [foxState, setFoxState] = useState<FoxInteractionState>(INITIAL_FOX_STATE);
  const [particles, setParticles] = useState<ParticleSpec[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    moodRef.current = foxState.mood;
  }, [foxState.mood]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (particleTimerRef.current !== null) {
        window.clearTimeout(particleTimerRef.current);
      }
    };
  }, []);

  const triggerAction = useCallback((action: FoxAction, direction = 1) => {
    const seed = ++particleSeedRef.current;
    // Inject seamless elastic velocity directly into the live 60fps spring solver
    springRef.current = applyFoxImpulse(springRef.current, action, direction);

    setFoxState((prev) => reduceFoxInteraction(prev, action));
    setParticles(buildParticles(action, seed));
    playFoxSound(action, soundEnabledRef.current);

    if (particleTimerRef.current !== null) {
      window.clearTimeout(particleTimerRef.current);
    }
    particleTimerRef.current = window.setTimeout(() => {
      setParticles([]);
    }, 1050);
  }, []);

  // Continuous 60fps Blender-studio 3D character loop: elastic spring physics, organic breathing, rim lighting & contact shadow
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let hasPointer = false;
    let targetPointerX = window.innerWidth * 0.68;
    let targetPointerY = window.innerHeight * 0.42;

    let currentX = targetPointerX;
    let currentY = targetPointerY;
    let lastTime = performance.now();

    const handlePointerMove = (event: PointerEvent) => {
      hasPointer = true;
      targetPointerX = event.clientX;
      targetPointerY = event.clientY;
    };

    const handlePointerLeave = () => {
      hasPointer = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    const animate = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      // Advance elastic spring physics smoothly every frame
      springRef.current = stepFoxSpring(springRef.current, dt);
      const sp = springRef.current;
      const idle = computeIdleAlivePose(t, prefersReducedMotion);

      const stageEl = stageRef.current;
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        const anchorX = rect.left + rect.width * 0.5;
        const anchorY = rect.top + rect.height * 0.45;

        const idleOrbitX = anchorX + Math.cos(t * 0.9) * 140;
        const idleOrbitY = anchorY - 40 + Math.sin(t * 1.35) * 65;

        const desiredX = hasPointer ? targetPointerX : idleOrbitX;
        const desiredY = hasPointer ? targetPointerY : idleOrbitY;

        const smoothFactor = 1 - Math.exp(-9.5 * dt);
        currentX += (desiredX - currentX) * smoothFactor;
        currentY += (desiredY - currentY) * smoothFactor;

        const gaze = computeFoxGaze(
          currentX,
          currentY,
          anchorX,
          anchorY,
          440,
          prefersReducedMotion,
        );

        stageEl.dataset.gazeX = gaze.nx.toFixed(2);
        stageEl.dataset.gazeY = gaze.ny.toFixed(2);

        const totalX = gaze.nx * 11 + sp.x;
        const totalY = gaze.ny * 6.5 + idle.y + sp.y;
        const tiltY = gaze.nx * 12.5 + sp.rotY;
        const tiltX = -gaze.ny * 8.5;
        const totalRotZ = idle.rotZ + sp.rotZ;
        const totalScaleX = idle.scaleX * sp.scaleX;
        const totalScaleY = idle.scaleY * sp.scaleY;

        if (foxCardRef.current) {
          foxCardRef.current.style.transform = prefersReducedMotion
            ? 'none'
            : `perspective(1200px) translate3d(${totalX.toFixed(2)}px, ${totalY.toFixed(2)}px, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${totalRotZ.toFixed(2)}deg) scale3d(${totalScaleX.toFixed(4)}, ${totalScaleY.toFixed(4)}, 1)`;
        }

        // Dynamic physical ground shadow reacting inversely to hops & sway
        if (shadowRef.current && !prefersReducedMotion) {
          const lift = Math.max(0, -totalY);
          const shadowScale = Math.max(0.75, 1 - lift * 0.006);
          shadowRef.current.style.transform = `translate3d(${(totalX * 0.45).toFixed(1)}px, 0, 0) scaleX(${shadowScale.toFixed(3)})`;
          shadowRef.current.style.opacity = `${Math.max(0.24, 0.5 - lift * 0.005).toFixed(2)}`;
        }

        // Blender Cycles-style interactive key-light + warm rim specular highlight across the fur
        if (sheenRef.current) {
          const lightX = (50 + gaze.nx * 32).toFixed(1);
          const lightY = (32 + gaze.ny * 24).toFixed(1);
          sheenRef.current.style.background = `radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255, 252, 232, 0.36) 0%, rgba(255, 240, 198, 0.09) 40%, transparent 72%)`;
        }

        if (rimLightRef.current) {
          const rimX = (50 - gaze.nx * 28).toFixed(1);
          const rimY = (44 - gaze.ny * 18).toFixed(1);
          rimLightRef.current.style.background = `radial-gradient(ellipse 68% 72% at ${rimX}% ${rimY}%, transparent 56%, rgba(255, 236, 178, 0.24) 84%, transparent 100%)`;
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  // Seamless continuous gesture handlers directly on the fox surface (rub-to-pet, rub-to-tickle, swipe-to-spin)
  const handleZoneRub = (zone: 'pet' | 'tickle', event: React.PointerEvent) => {
    const prev = lastRubPointRef.current;
    lastRubPointRef.current = { x: event.clientX, y: event.clientY };
    if (!prev) return;

    const dist = Math.hypot(event.clientX - prev.x, event.clientY - prev.y);
    rubAccumRef.current += dist;

    const now = performance.now();
    if (rubAccumRef.current >= 115 && now - lastGestureTriggerRef.current > 950) {
      rubAccumRef.current = 0;
      lastGestureTriggerRef.current = now;
      const dir = event.clientX - prev.x >= 0 ? 1 : -1;
      triggerAction(zone, dir);
    }
  };

  const resetRub = () => {
    lastRubPointRef.current = null;
    rubAccumRef.current = 0;
  };

  const handleStagePointerDown = (event: React.PointerEvent) => {
    swipeTriggeredRef.current = false;
    swipeStartRef.current = { x: event.clientX, y: event.clientY, time: performance.now() };
  };

  const handleStagePointerUp = (event: React.PointerEvent) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const dir = detectSwipeSpin(dx, dy, performance.now() - start.time);
    if (dir !== 0) {
      swipeTriggeredRef.current = true;
      triggerAction('trick', dir);
    }
  };

  const handleZoneClick = (action: FoxAction) => {
    if (swipeTriggeredRef.current) {
      swipeTriggeredRef.current = false;
      return;
    }
    triggerAction(action, Math.random() > 0.5 ? 1 : -1);
  };

  return (
    <div
      ref={stageRef}
      data-testid="interactive-fox-stage"
      data-gaze-x="0.00"
      data-gaze-y="0.00"
      data-fox-mood={foxState.mood}
      data-fox-likes={String(foxState.likes)}
      className="relative flex w-full max-w-[355px] sm:max-w-[440px] lg:max-w-[min(570px,68vh)] flex-col items-center justify-center select-none"
    >
      {/* Rich sunlit golden studio volumetric backlight behind the Blender 3D fox */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle_at_50%_44%,rgba(255,248,220,0.82)_0%,rgba(239,201,130,0.32)_48%,transparent_76%)] blur-2xl"
      />

      {/* Whisper-quiet Floating Frosted-Glass Speech Bubble */}
      <div
        role="status"
        aria-live="polite"
        data-testid="fox-speech-bubble"
        className={`relative z-30 mb-1.5 w-full max-w-[320px] rounded-2xl glass-surface px-4 py-2.5 text-center transition-all duration-300 lg:absolute lg:-left-20 lg:top-8 lg:mb-0 lg:w-[248px] lg:text-left ${
          foxState.mood === 'irritated' ? 'ring-1 ring-[#C25E18]/50' : ''
        }`}
      >
        <p className="text-xs font-medium leading-snug text-[#171614] sm:text-[13px]">
          {foxState.message}
        </p>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-white/85 bg-white/75 lg:hidden"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block absolute top-6 -right-1.5 h-3 w-3 rotate-45 border-t border-r border-white/85 bg-white/80"
        />
      </div>

      {/* Oversized Living Blender-Grade 3D Fox Stage */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        className="relative z-10 w-full touch-pan-y"
      >
        {/* Floating animated reaction particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-visible">
          {particles.map((particle) => (
            <span
              key={particle.id}
              className="anim-float-particle absolute inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#9A470E] shadow-sm backdrop-blur-md"
              style={{
                left: particle.left,
                top: particle.top,
                animationDelay: `${particle.delayMs}ms`,
              }}
            >
              {particle.kind === 'heart' && <Heart className="h-3.5 w-3.5 fill-[#D9532F] text-[#D9532F]" />}
              {particle.kind === 'zap' && <Zap className="h-3.5 w-3.5 fill-[#C25E18] text-[#C25E18]" />}
              {particle.kind === 'berry' && <Cherry className="h-3.5 w-3.5 text-[#C25E18]" />}
              {particle.kind === 'sparkle' && <Sparkles className="h-3.5 w-3.5 text-[#C25E18]" />}
              {particle.label ? <span>{particle.label}</span> : null}
            </span>
          ))}
        </div>

        {/* Dynamic floor contact ambient occlusion shadow reacting to hops & sway */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[3.2%] left-[23%] z-0 h-5 w-[54%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(116,68,20,0.38)_0%,transparent_72%)] blur-md will-change-transform"
        />

        {/* Living Spring-Physics 3D Character Asset (Pure photorealistic 3D eyes — zero boxy overlays) */}
        <div
          ref={foxCardRef}
          className="relative aspect-[3/4] w-full will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: '50% 88%',
          }}
        >
          {!imageError ? (
            <div className="fox-studio-feather relative h-full w-full overflow-hidden rounded-[2.25rem]">
              <img
                src={STUDIO_FOX_IMAGE}
                alt="Blender-style 3D studio red fox with fine realistic ginger fur and glossy eyes holding a folded portfolio map"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-center contrast-[1.03] saturate-[1.04]"
              />

              {/* Subtle mood volumetric warmth overlay (never blocks or flattens the 3D eyes) */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  foxState.mood === 'irritated'
                    ? 'bg-[radial-gradient(circle_at_50%_34%,rgba(220,76,38,0.2)_0%,transparent_48%)] opacity-100'
                    : foxState.mood === 'loved'
                      ? 'bg-[radial-gradient(circle_at_50%_38%,rgba(255,228,156,0.26)_0%,transparent_58%)] opacity-100'
                      : 'opacity-0'
                }`}
              />

              {/* Interactive Blender-studio key light & opposite rim reflection across the 3D fur */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              />
              <div
                ref={rimLightRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen opacity-80"
              />
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl glass-surface-warm p-8 text-center">
              <span className="font-display text-lg font-bold text-[#171614]">Sumithra S</span>
              <span className="mt-1 text-xs text-[#6B645C]">Software &amp; ML Portfolio</span>
            </div>
          )}
        </div>

        {/* Seamless Direct Talking-Tom Body-Zone Surface */}
        <div className="absolute inset-0 z-20">
          <button
            type="button"
            onClick={() => handleZoneClick('pet')}
            onPointerMove={(e) => handleZoneRub('pet', e)}
            onPointerLeave={resetRub}
            aria-label="Pet fox head and ears"
            title="Stroke or tap ears to pet"
            className="absolute top-[6%] left-[24%] h-[19%] w-[52%] rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          />
          <button
            type="button"
            onClick={() => handleZoneClick('poke')}
            aria-label="Poke fox nose"
            title="Boop nose"
            className="absolute top-[25%] left-[33%] h-[14%] w-[34%] rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          />
          <button
            type="button"
            onClick={() => handleZoneClick('tickle')}
            onPointerMove={(e) => handleZoneRub('tickle', e)}
            onPointerLeave={resetRub}
            aria-label="Tickle fox belly"
            title="Wiggle or tap belly to tickle"
            className="absolute top-[39%] left-[32%] h-[13%] w-[36%] rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          />
          <button
            type="button"
            onClick={() => handleZoneClick('pitch')}
            aria-label="Peek at Sumithra's portfolio map"
            title="Tap map for Sumithra's highlights"
            className="absolute top-[52%] left-[28%] h-[16%] w-[44%] rounded-2xl bg-transparent focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          />
          <button
            type="button"
            onClick={() => handleZoneClick('trick')}
            aria-label="Tap fox tail for spin trick"
            title="Tap tail or swipe to spin 360°"
            className="absolute top-[58%] left-[64%] h-[28%] w-[28%] rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          />
        </div>

        {/* Minimal Floating Translucent Utility Trio */}
        <div className="absolute right-1 bottom-2 z-30 flex items-center gap-1.5 rounded-full glass-surface px-2 py-1">
          <button
            type="button"
            onClick={() => triggerAction('pet')}
            aria-label="Pet and like the fox"
            title="Give love"
            className="inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[#171614] transition-colors hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          >
            <Heart className="h-3.5 w-3.5 fill-[#D9532F] text-[#D9532F]" aria-hidden="true" />
            <span className="font-mono tabular-nums">{foxState.likes}</span>
          </button>

          <button
            type="button"
            onClick={() => triggerAction('treat')}
            aria-label="Give fox a golden berry treat"
            title="Toss a golden berry"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#C25E18] transition-colors hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          >
            <Cherry className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Mute fox sounds' : 'Unmute fox sounds'}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#57534E] transition-colors hover:bg-white/80 hover:text-[#171614] focus-visible:outline-2 focus-visible:outline-[#C25E18]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#C25E18]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <p className="mt-0.5 text-center text-[11px] font-medium text-[#704A1D]/75">
        {mapCaption} · Stroke ears · Boop nose · Tickle belly · Swipe to spin
      </p>
    </div>
  );
}
