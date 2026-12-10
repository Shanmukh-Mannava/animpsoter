type Props = {
  value: number
  min: number
  max: number
  step?: number
  decreaseLabel: string
  increaseLabel: string
  onChange: (n: number) => void
  format?: (n: number) => string
}

export function Stepper({ value, min, max, step = 1, decreaseLabel, increaseLabel, onChange, format }: Props) {
  const display = format ? format(value) : String(value)
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className="icon-btn text-xl"
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={value <= min}
        aria-label={decreaseLabel}
      >
        −
      </button>
      <div
        key={value}
        role="spinbutton"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={display}
        className="pop w-14 text-center text-lg font-bold tabular-nums"
      >
        {display}
      </div>
      <button
        type="button"
        className="icon-btn text-xl"
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={value >= max}
        aria-label={increaseLabel}
      >
        +
      </button>
    </div>
  )
}
