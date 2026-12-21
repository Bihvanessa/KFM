import type { ReactNode } from 'react';

interface SplitWordsProps {
  text: string;
  /** ms before the first word */
  delay?: number;
  /** ms between words */
  stagger?: number;
  className?: string;
  /** Words (exact match, punctuation included) rendered with `accentClassName` */
  accentWords?: string[];
  accentClassName?: string;
}

/** Headline whose words rise into place one after another. Screen readers get the plain sentence. */
export const SplitWords = ({
  text,
  delay = 0,
  stagger = 90,
  className = '',
  accentWords = [],
  accentClassName = '',
}: SplitWordsProps): ReactNode => {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
          <span
            className={`inline-block animate-word-rise ${accentWords.includes(word) ? accentClassName : ''}`}
            style={{ animationDelay: `${delay + i * stagger}ms` }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
};
