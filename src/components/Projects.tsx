import type { CSSProperties } from 'react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';
import { Display, Eyebrow } from './Display';

export function Projects() {
  const { projects } = PORTFOLIO_CONFIG;
  return (
    <section id="work" className="panel panel--night" aria-labelledby="work-title">
      <div className="fireflies" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ '--i': i, left: `${(i * 37) % 100}%`, top: `${(i * 53 + 11) % 100}%` } as CSSProperties} />
        ))}
      </div>
      <div className="wrap">
        <header className="sec-head">
          <div>
            <Eyebrow index="02">Selected work</Eyebrow>
            <div id="work-title">
              <Display text="Things I've built." accent={1} />
            </div>
          </div>
          <div className="sec-head__aside">
            <p className="lede" data-reveal>
              Three end-to-end projects across machine learning, applied NLP and full-stack web — each one taken
              from first idea to working software.
            </p>
          </div>
        </header>

        <div className="rail projects">
          {projects.map((p, i) => (
            <article key={p.id} className="project" data-reveal>
              <header className="project__head">
                <span className="project__index">{String(i + 1).padStart(2, '0')}</span>
                <span className="project__meta">
                  {p.category} · {p.year}
                </span>
                {p.featured && <span className="project__flag">Featured</span>}
              </header>
              <h3 className="project__title">{p.title}</h3>
              <p className="project__subtitle">{p.subtitle}</p>
              <p className="project__summary">{p.summary}</p>
              <details className="project__story">
                <summary>Challenge &amp; outcome</summary>
                <dl>
                  <div>
                    <dt>Challenge</dt>
                    <dd>{p.challenge}</dd>
                  </div>
                  <div>
                    <dt>Outcome</dt>
                    <dd>{p.outcome}</dd>
                  </div>
                </dl>
              </details>
              <ul className="chips chips--night">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="project__foot">
                <span>{p.role}</span>
                {(p.liveUrl || p.repoUrl) && (
                  <span className="project__links">
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noreferrer">
                        Live ↗
                      </a>
                    )}
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noreferrer">
                        Code ↗
                      </a>
                    )}
                  </span>
                )}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
