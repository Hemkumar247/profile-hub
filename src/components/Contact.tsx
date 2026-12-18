import type { RefObject } from 'react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';
import { Display, Eyebrow } from './Display';

export function Contact({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const { contact, brand } = PORTFOLIO_CONFIG;
  return (
    <section id="contact" ref={sectionRef} className="contact" aria-labelledby="contact-title">
      <div className="contact__inner">
        <Eyebrow index="03">Contact</Eyebrow>
        <div id="contact-title">
          <Display text={contact.headline} accent={1} />
        </div>
        <div className="contact__card" data-reveal>
          <p className="contact__sub">{contact.subheadline}</p>
          <div className="contact__actions">
            <a className="btn btn--solid btn--lg" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            {contact.socials.map((s) => (
              <a key={s.label} className="btn btn--ghost" href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            ))}
          </div>
          <p className="contact__meta">
            <span>{contact.timezone}</span>
            <span>{contact.responseNote}</span>
          </p>
        </div>
      </div>
      {/* phones: a reserved patch of meadow where the creature stands, clear of all text */}
      <div className="contact__slot" aria-hidden="true" />
      <footer className="footer">
        <span>© {new Date().getFullYear()}</span>
        <span>{brand.location}</span>
      </footer>
      <div className="ribbon">
        <a className="ribbon__link" href="https://github.com/Hemkumar247" target="_blank" rel="noreferrer">
          <svg className="ribbon__icon" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            <path
              fill="currentColor"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
            />
          </svg>
          Made by <strong>Hemkumar247</strong>
        </a>
      </div>
    </section>
  );
}
