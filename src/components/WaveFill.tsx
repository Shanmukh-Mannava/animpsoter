type Props = {
  /** 0..100 — height of the fill as a percentage of the container. */
  percent: number
  /** Smoothing for the height update between progress ticks. */
  transitionMs?: number
}

/**
 * A rising fill with two drifting wave edges. Absolutely positioned and
 * pointer-transparent, so any `relative` parent can use it as a background.
 */
export function WaveFill({ percent, transitionMs = 300 }: Props) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <div
        className="absolute inset-x-0 bottom-0 ease-linear"
        style={{
          height: `${percent}%`,
          transitionProperty: 'height',
          transitionDuration: `${transitionMs}ms`,
        }}
      >
        <svg className="wave wave--back" viewBox="0 0 200 20" preserveAspectRatio="none">
          <path d="M0 12 Q 25 4, 50 12 T 100 12 T 150 12 T 200 12 V 20 H 0 Z" fill="#ff5577" fillOpacity="0.25" />
        </svg>
        <svg className="wave wave--front" viewBox="0 0 200 20" preserveAspectRatio="none">
          <path d="M0 10 Q 25 18, 50 10 T 100 10 T 150 10 T 200 10 V 20 H 0 Z" fill="#ff5577" fillOpacity="0.45" />
        </svg>
        <div className="absolute inset-x-0 top-5 bottom-0 bg-accent/30" />
      </div>
    </div>
  )
}
