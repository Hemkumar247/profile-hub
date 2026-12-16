import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Projects', href: '#projects' },
  { label: 'Resume', href: '#resume-download' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 rounded-2xl px-4 sm:px-6 transition-all duration-300 ${
          scrolled
            ? 'glass-surface shadow-[0_12px_36px_-10px_rgba(23,22,20,0.12)]'
            : 'bg-white/44 backdrop-blur-md border border-white/68 shadow-[0_6px_24px_-12px_rgba(154,82,24,0.14)]'
        }`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#171614] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C25E18] rounded-md"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M4.5 4.2L10.2 9.4H13.8L19.5 4.2L20.6 13.4C20.9 16.5 17.5 19.8 12 21C6.5 19.8 3.1 16.5 3.4 13.4L4.5 4.2Z"
              fill="#C85D19"
            />
            <path
              d="M7.8 13.2C8.9 15.6 10.5 17.7 12 18.7C13.5 17.7 15.1 15.6 16.2 13.2L12 15.6L7.8 13.2Z"
              fill="#FFF8EB"
            />
            <circle cx="12" cy="17.8" r="1.35" fill="#171614" />
          </svg>
          <span>{PORTFOLIO_CONFIG.brand.name}</span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F3B36]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#171614] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-[#C25E18] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C25E18] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#171614] px-4 py-2 text-xs font-semibold text-[#FDFCFA] shadow-[0_4px_14px_rgba(23,22,20,0.18)] transition-all duration-150 hover:bg-[#2E2B27] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
          >
            Get in Touch
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#171614] hover:bg-white/60 transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="mx-auto mt-2 max-w-6xl rounded-2xl glass-surface p-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-4 text-sm font-medium text-[#171614] hover:bg-white/70 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 flex min-h-11 items-center justify-center rounded-xl bg-[#171614] px-4 text-sm font-semibold text-white"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
