import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';

export function Nav() {
  const { brand } = PORTFOLIO_CONFIG;
  return (
    <header className="nav">
      <a className="nav__brand" href="#home" aria-label={`${brand.name} — home`}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 21V11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M12 11c0-4 3-7 8-7 0 4.5-3.2 7-8 7Z" fill="currentColor" />
          <path d="M12 12.5C12 9 9.5 6.5 5 6.5c0 3.7 2.6 6 7 6Z" fill="currentColor" opacity=".7" />
        </svg>
        {brand.name}
      </a>
      <nav className="nav__links" aria-label="Sections">
        <a href="#about">About</a>
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="nav__cta" href={brand.resumePdfUrl} target="_blank" rel="noreferrer">
        Résumé
      </a>
    </header>
  );
}
