import type { RefObject } from 'react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';

export function Hero({
  sectionRef,
  canvasRef,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
}) {
  const { brand, hero } = PORTFOLIO_CONFIG;
  return (
    <section id="home" ref={sectionRef} className="hero" aria-label="Introduction">
      <canvas ref={canvasRef} className="hero__world" aria-hidden="true" />
      <div className="hero__fallback" aria-hidden="true" />

      <div className="hero__overlay">
        <h1 className="hero__title">
          <span className="sr-only">
            Hello world — I'm {brand.name}, {brand.role}
          </span>
          <span className="hero__flank hero__flank--left" aria-hidden="true">
            Hello
          </span>
          <span className="hero__flank hero__flank--right" aria-hidden="true">
            World.
          </span>
        </h1>

        <div className="hero__card">
          <p className="hero__kicker">{hero.kicker}</p>
          <p className="hero__intro">
            I'm <strong>{brand.name}</strong> — {hero.headline.charAt(0).toLowerCase() + hero.headline.slice(1)}
          </p>
          <div className="hero__actions">
            <a className="btn btn--solid" href="#work">
              {hero.primaryCta}
            </a>
            <a className="btn btn--ghost" href="#about">
              {hero.secondaryCta}
            </a>
          </div>
        </div>

        <p className="hero__hint" aria-hidden="true">
          move your cursor — I'm watching · click me to say hi
        </p>

        <a className="hero__scroll" href="#about" aria-label="Scroll to About">
          <span>Scroll</span>
          <i />
        </a>
      </div>
    </section>
  );
}
