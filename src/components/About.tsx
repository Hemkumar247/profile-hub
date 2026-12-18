import type { RefObject } from 'react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';
import { Display, Eyebrow } from './Display';

export function About({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const { revealShowcase, about, experience, education } = PORTFOLIO_CONFIG;
  return (
    <section id="about" ref={sectionRef} className="panel panel--cream" aria-labelledby="about-title">
      <div className="wrap">
        <header className="sec-head">
          <div>
            <Eyebrow index="01">{revealShowcase.eyebrow}</Eyebrow>
            <div id="about-title">
              <Display text={revealShowcase.headline} accent={2} />
            </div>
          </div>
          <div className="sec-head__aside">
            <p className="lede" data-reveal>
              {revealShowcase.subheadline}
            </p>
            <dl className="metrics" data-reveal>
              {about.metrics.map((m) => (
                <div key={m.label} className="metric">
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <ol className="rail chapters">
          {revealShowcase.chapters.map((c) => (
            <li key={c.id} className="chapter" data-reveal>
              <span className="chapter__label">{c.label}</span>
              <h3 className="chapter__title">{c.title}</h3>
              <p className="chapter__body">{c.body}</p>
              <p className="chapter__metric">
                <span>{c.metricLabel}</span> {c.metricValue}
              </p>
            </li>
          ))}
        </ol>

        <div className="trio rail">
          {experience.map((x) => (
            <article key={x.id} className="card" data-reveal>
              <p className="card__tag">Experience · {x.period}</p>
              <h3 className="card__title">{x.role}</h3>
              <p className="card__org">
                {x.company} · {x.location}
              </p>
              <ul className="card__list">
                {x.impact.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </article>
          ))}
          {education.map((e) => (
            <article key={e.id} className="card" data-reveal>
              <p className="card__tag">Education · {e.period}</p>
              <h3 className="card__title">{e.institution}</h3>
              <p className="card__org">{e.degree}</p>
              <p className="card__note">{e.highlight}</p>
              <ul className="chips chips--soft">
                {e.coursework.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </article>
          ))}
          <article className="card" data-reveal>
            <p className="card__tag">Toolkit</p>
            <h3 className="card__title">{about.headline}</h3>
            {about.skillGroups.map((g) => (
              <div key={g.label} className="skills__row">
                <span className="skills__label">{g.label}</span>
                <ul className="chips">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </article>
        </div>
      </div>
    </section>
  );
}
