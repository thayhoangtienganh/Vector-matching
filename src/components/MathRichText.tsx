import React from 'react';

interface MathRichTextProps {
  text: string;
  className?: string;
}

/**
 * Renders text containing `vec(AB)`, `vec(a)`, `vec(0)` tokens with crisp
 * mathematical over-arrows above the vector letters.
 */
export const MathRichText: React.FC<MathRichTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(vec\([^)]+\))/g);

  return (
    <span className={`inline leading-relaxed ${className}`}>
      {parts.map((part, idx) => {
        const match = part.match(/^vec\(([^)]+)\)$/);
        if (match) {
          const inner = match[1];
          const isWide = inner.length >= 2;
          return (
            <span key={idx} className="vec-token font-math tracking-wide">
              <svg
                viewBox={isWide ? '0 0 34 10' : '0 0 22 10'}
                className="vec-arrow-svg"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                {isWide ? (
                  <path
                    d="M 1 6 L 31 6 M 26 2.2 L 32 6 L 26 9.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M 2 6 L 19 6 M 14.5 2.2 L 20 6 L 14.5 9.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              <span className={inner === '0' ? 'not-italic font-bold' : 'italic font-bold'}>
                {inner}
              </span>
            </span>
          );
        }

        if (!part) return null;
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
};
