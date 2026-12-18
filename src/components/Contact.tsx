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
        <span>
          © {new Date().getFullYear()} {brand.name}
        </span>
        <span>{brand.location}</span>
      </footer>
    </section>
  );
}
