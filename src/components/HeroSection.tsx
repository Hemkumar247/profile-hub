import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';
import { InteractiveFox } from './InteractiveFox';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineBoxRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const beeCursorRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [overHeadline, setOverHeadline] = useState(false);
  const [overFox, setOverFox] = useState(false);

  const { hero, brand } = PORTFOLIO_CONFIG;

  // Strictly Hero-only animated Golden Bee Cursor + Liquid Glass Lens Headline Reveal
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReducedMotion || !finePointer) return;

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let rafId = 0;
    let active = false;
    let targetX = -300;
    let targetY = -300;
    let curX = -300;
    let curY = -300;
    let beeX = -300;
    let beeY = -300;

    const handleMove = (event: PointerEvent) => {
      const rect = sectionEl.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      if (!active) {
        curX = targetX;
        curY = targetY;
        beeX = targetX;
        beeY = targetY;
        active = true;
        setCursorVisible(true);
      }

      // Check whether the bee cursor is gliding directly over the large "Heyy.." / headline zone
      const headEl = headlineBoxRef.current;
      if (headEl) {
        const hRect = headEl.getBoundingClientRect();
        const isInsideHeadline =
          event.clientX >= hRect.left - 32 &&
          event.clientX <= hRect.right + 32 &&
          event.clientY >= hRect.top - 28 &&
          event.clientY <= hRect.bottom + 28;
        setOverHeadline(isInsideHeadline);
      }
    };

    const handleLeave = () => {
      active = false;
      setCursorVisible(false);
      setOverHeadline(false);
      if (headlineBoxRef.current) {
        headlineBoxRef.current.style.setProperty('--text-lens-x', '-360px');
        headlineBoxRef.current.style.setProperty('--text-lens-y', '-360px');
      }
    };

    const tick = () => {
      if (active) {
        // Glass lens glides with silky inertia; golden bee cursor tracks crisp & responsive
        curX += (targetX - curX) * 0.24;
        curY += (targetY - curY) * 0.24;

        const prevBeeX = beeX;
        beeX += (targetX - beeX) * 0.58;
        beeY += (targetY - beeY) * 0.58;
        const vx = beeX - prevBeeX;
        const beeTilt = Math.max(-24, Math.min(24, vx * 1.4));
        const flipX = vx < -0.8 ? -1 : 1;

        if (glowRef.current) {
          glowRef.current.style.setProperty('--cursor-x', `${curX.toFixed(1)}px`);
          glowRef.current.style.setProperty('--cursor-y', `${curY.toFixed(1)}px`);
        }

        if (lensRef.current) {
          lensRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }

        if (beeCursorRef.current) {
          beeCursorRef.current.style.transform = `translate3d(${beeX.toFixed(1)}px, ${beeY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${beeTilt.toFixed(1)}deg) scaleX(${flipX})`;
        }

        const headEl = headlineBoxRef.current;
        const secRect = sectionEl.getBoundingClientRect();
        if (headEl) {
          const headRect = headEl.getBoundingClientRect();
          const relX = curX + secRect.left - headRect.left;
          const relY = curY + secRect.top - headRect.top;
          headEl.style.setProperty('--text-lens-x', `${relX.toFixed(1)}px`);
          headEl.style.setProperty('--text-lens-y', `${relY.toFixed(1)}px`);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    sectionEl.addEventListener('pointermove', handleMove, { passive: true });
    sectionEl.addEventListener('pointerleave', handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      sectionEl.removeEventListener('pointermove', handleMove);
      sectionEl.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  const renderHeadline = (illuminated: boolean) => (
    <h1
      className="max-w-[16ch] font-display text-[clamp(1.95rem,7vw,2.65rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#171614] lg:text-[clamp(2.35rem,3.4vw,3.3rem)]"
      style={{ textWrap: 'balance' }}
    >
      Turning ideas into{' '}
      <span className={illuminated ? 'text-[#B54E0E]' : 'text-[#171614]'}>
        practical software and data-driven solutions.
      </span>
    </h1>
  );

  return (
    <section
      ref={sectionRef}
      id="top"
      className="hero-sunlit-bg hero-bee-cursor-zone relative flex min-h-[100svh] w-full items-center overflow-hidden pt-20 pb-10 sm:pt-24 sm:pb-12 lg:pt-20 lg:pb-10"
    >
      {/* Interactive cursor sunlight spotlight (Hero-only) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(480px circle at var(--cursor-x, 72%) var(--cursor-y, 40%), rgba(255, 250, 236, 0.56), rgba(239, 201, 130, 0) 70%)',
        }}
      />

      {/* Hero-Only Liquid Glass Reveal Lens (Blooms around the bee strictly when hovering over "Heyy..") */}
      <div
        ref={lensRef}
        data-testid="hero-glass-lens"
        data-active={cursorVisible && overHeadline ? 'true' : 'false'}
        aria-hidden="true"
        className={`hero-glass-cursor-lens pointer-events-none absolute left-0 top-0 z-30 hidden rounded-full transition-[width,height,opacity] duration-200 ease-out md:block will-change-transform ${
          cursorVisible && overHeadline && !overFox ? 'h-56 w-56 opacity-100' : 'h-20 w-20 opacity-0'
        }`}
        style={{ transform: 'translate3d(-300px, -300px, 0) translate(-50%, -50%)' }}
      />

      {/* Living Animated Golden Bee Cursor (Replaces OS arrow cursor across the Hero section on desktop) */}
      <div
        ref={beeCursorRef}
        data-testid="hero-bee-cursor"
        data-visible={cursorVisible ? 'true' : 'false'}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-40 hidden transition-opacity duration-150 md:block will-change-transform ${
          cursorVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-300px, -300px, 0) translate(-50%, -50%)' }}
      >
        <svg width="34" height="30" viewBox="0 0 32 28" fill="none" className="drop-shadow-[0_4px_6px_rgba(122,68,18,0.28)]">
          {/* Animated translucent fluttering wings */}
          <ellipse
            cx="11.5"
            cy="8.5"
            rx="6.2"
            ry="3.6"
            className="anim-bee-wing-l"
            fill="rgba(255,255,255,0.92)"
            stroke="rgba(180,140,80,0.42)"
            strokeWidth="0.9"
          />
          <ellipse
            cx="19.5"
            cy="8.5"
            rx="6.2"
            ry="3.6"
            className="anim-bee-wing-r"
            fill="rgba(255,255,255,0.88)"
            stroke="rgba(180,140,80,0.42)"
            strokeWidth="0.9"
          />
          {/* Plump golden honeybee body */}
          <ellipse cx="16" cy="17" rx="8.2" ry="6" fill="#F2B834" stroke="#3D2614" strokeWidth="1.25" />
          {/* Crisp dark stripes */}
          <path d="M12.6 11.4V22.6M16.8 11.1V22.9" stroke="#2D1B0E" strokeWidth="2.3" strokeLinecap="round" />
          {/* Cute tiny eye + warm cheek dot */}
          <circle cx="21" cy="15.8" r="1.25" fill="#1E140B" />
          <circle cx="21.4" cy="15.3" r="0.4" fill="#FFFFFF" />
          {/* Tiny stinger */}
          <path d="M7.6 17L5.2 17" stroke="#2D1B0E" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Column: Large "Heyy.." Glass-Lens Headline Swap + Always-Visible Personal Introduction */}
        <div className="flex flex-col items-start lg:col-span-5">
          <p className="text-[11px] font-medium tracking-wide text-[#704A1D] sm:text-xs">
            {hero.kicker}
          </p>

          {/* Headline Swap Zone: Large "Heyy.." on idle, optically reveals "Turning ideas into..." inside the hovering bee glass lens */}
          <div
            ref={headlineBoxRef}
            data-testid="hero-glass-text-region"
            data-glass-reveal={overHeadline ? 'active' : 'idle'}
            className="relative mt-3 sm:mt-4"
            style={
              {
                '--lens-radius': overHeadline ? '134px' : '90px',
              } as React.CSSProperties
            }
          >
            {/* Base headline (fully hidden on desktop until hovered; crisp and always visible on mobile) */}
            <div className="hero-glass-base">{renderHeadline(false)}</div>

            {/* Large editorial "Heyy.." displayed before hover — optically clears inside the bee glass lens */}
            <div
              data-testid="hero-greeting-display"
              data-lens-active={cursorVisible && overHeadline ? 'true' : 'false'}
              aria-hidden="true"
              className="hero-greeting-layer pointer-events-none absolute inset-0 items-center select-none"
            >
              <span className="font-display text-[clamp(4.4rem,7.6vw,6.2rem)] font-bold leading-[0.9] tracking-[-0.045em] text-[#171614]">
                Heyy<span className="text-[#C25E18]">..</span>
              </span>
            </div>

            {/* Razor-sharp illuminated headline revealed strictly inside the moving glass lens */}
            <div
              aria-hidden="true"
              className={`hero-glass-reveal-layer pointer-events-none absolute inset-0 select-none transition-opacity duration-200 ${
                cursorVisible && overHeadline ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {renderHeadline(true)}
            </div>
          </div>

          {/* Always-Visible Personal Introduction Context (Sumithra S) */}
          <p
            data-testid="hero-always-visible-intro"
            className="mt-4 max-w-lg text-sm leading-relaxed text-[#3F3830] sm:mt-5 sm:text-base lg:text-[16.5px]"
          >
            {hero.intro}
          </p>

          {/* Focal CTA + Direct Resume Download */}
          <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-7 sm:gap-5">
            <a
              href="#projects"
              className="group inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#171614] px-5 py-2.5 text-sm font-semibold text-[#FDFCFA] shadow-[0_14px_30px_-10px_rgba(23,22,20,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2C2824] active:translate-y-0 sm:min-h-12 sm:px-6 sm:py-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>

            <a
              href={brand.resumePdfUrl}
              download="Sumithra_S_Resume.pdf"
              className="group inline-flex min-h-11 items-center gap-2 rounded-2xl glass-surface-warm px-4 py-2.5 text-sm font-semibold text-[#171614] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
            >
              <Download className="h-4 w-4 text-[#C25E18]" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Compact Recruiter Snapshot Strip */}
          <div className="mt-6 w-full max-w-lg rounded-2xl glass-surface-warm px-4 py-3 sm:mt-7 sm:px-5 sm:py-3.5">
            <div className="flex flex-col gap-0.5 text-xs text-[#5E4A36]">
              <span className="font-semibold text-[#171614]">
                B.E. CSE · Rajalakshmi Institute of Technology (2023–2027)
              </span>
              <span>
                Infosys Springboard Intern · {brand.location} · Open to Software &amp; Full-Stack Roles
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Oversized Living Blender-Style Textured 3D Fox Stage (Main Attraction) */}
        <div
          onMouseEnter={() => setOverFox(true)}
          onMouseLeave={() => setOverFox(false)}
          className="flex w-full items-center justify-center lg:col-span-7 lg:justify-end"
        >
          <InteractiveFox mapCaption={hero.foxMapCaption} />
        </div>
      </div>
    </section>
  );
}
