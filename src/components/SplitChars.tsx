import { Fragment } from 'react'

/**
 * Renders text as one span per character (grouped by word so wrapping still
 * happens between words). GSAP targets `[data-char]` for per-letter motion.
 */
export function SplitChars({ text, className = '' }: { text: string; className?: string }) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text}>
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(word).map((c, ci) => (
              <span key={ci} data-char className="inline-block will-change-transform">
                {c}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  )
}
