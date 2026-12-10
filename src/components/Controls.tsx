import type { ReactNode } from 'react'

/** A labelled settings row: title + optional hint on the left, control on the right. */
export function SettingRow({
  title,
  hint,
  children,
}: {
  title: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0">
        <div className="font-semibold">{title}</div>
        {hint && <div className="text-xs text-muted mt-0.5 leading-snug">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export function Switch({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={
        'relative h-8 w-14 rounded-full border-2 transition-colors duration-150 ' +
        (checked ? 'bg-accent border-accent' : 'bg-ink border-edge')
      }
    >
      <span
        className={
          'absolute top-0.5 left-0.5 h-6 w-6 rounded-full transition-transform duration-150 ' +
          (checked ? 'translate-x-6 bg-ink' : 'bg-muted')
        }
      />
    </button>
  )
}

type SegmentedProps<T> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-xl bg-ink border-2 border-edge">
      {options.map((opt) => {
        const selected = opt.value === value
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={
              'h-10 rounded-lg text-sm font-semibold transition-colors duration-150 ' +
              (selected ? 'bg-paper text-ink' : 'text-muted active:text-paper')
            }
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
