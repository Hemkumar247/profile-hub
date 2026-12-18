import type { CSSProperties, ReactNode } from 'react';

/**
 * Big condensed headline whose words sharpen out of a blur one after another.
 * The last `accent` words get the highlight colour.
 */
export function Display({
  text,
  accent = 1,
  as: Tag = 'h2',
  className = '',
}: {
  text: string;
  accent?: number;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={`display ${className}`} data-reveal aria-label={text}>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`display__word${i >= words.length - accent ? ' is-accent' : ''}`}
          style={{ '--i': i } as CSSProperties}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

export function Eyebrow({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="eyebrow" data-reveal>
      <span className="eyebrow__index">{index}</span>
      <span className="eyebrow__rule" />
      {children}
    </p>
  );
}
