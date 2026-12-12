type Props = {
  label: string
  options: { value: number; label: string }[]
  selected: number | null
  onSelect: (value: number) => void
}

/** Single-choice list of names, used by both vote screens. */
export function PickList({ label, options, selected, onSelect }: Props) {
  return (
    <div role="group" aria-label={label} className="stagger flex-1 scroll-y space-y-2.5 pb-2 pr-1">
      {options.map((o) => {
        const on = selected === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(o.value)}
            className={`panel w-full text-left px-4 py-4 font-semibold flex items-center justify-between ${on ? 'panel-on' : ''}`}
          >
            <span className="truncate">{o.label}</span>
            <Check on={on} />
          </button>
        )
      })}
    </div>
  )
}

export function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={
        'h-6 w-6 shrink-0 rounded-md border-2 flex items-center justify-center ' +
        (on ? 'check-stamp bg-accent border-accent text-ink' : 'border-edge')
      }
    >
      {on && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
    </span>
  )
}
