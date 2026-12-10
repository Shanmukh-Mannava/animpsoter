import { useEffect, useRef, useState } from 'react'

type Props = {
  onOpenSettings: () => void
  onOpenApiSettings: () => void
}

const COMMANDS = ['settings', 'senpai'] as const

/**
 * The logo doubles as a hidden keyboard: tap it, then type "settings" for the
 * game settings or "senpai" for the Gemini key screen.
 */
export function SecretTrigger({ onOpenSettings, onOpenApiSettings }: Props) {
  const [armed, setArmed] = useState(false)
  const [buffer, setBuffer] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const disarm = () => {
    setArmed(false)
    setBuffer('')
  }

  const arm = () => {
    setArmed(true)
    setBuffer('')
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
  }

  const handleChar = (nextChar: string) => {
    setBuffer((prev) => {
      const candidate = (prev + nextChar).slice(-12)

      if (candidate.endsWith('settings')) {
        window.setTimeout(() => {
          disarm()
          onOpenSettings()
        }, 120)
        return 'settings'
      }

      if (candidate.endsWith('senpai')) {
        window.setTimeout(() => {
          disarm()
          onOpenApiSettings()
        }, 120)
        return 'senpai'
      }

      for (let len = candidate.length; len > 0; len--) {
        const suffix = candidate.slice(-len)
        if (COMMANDS.some((cmd) => cmd.startsWith(suffix))) return suffix
      }
      return ''
    })
  }

  useEffect(() => {
    if (!armed) return

    const timer = window.setTimeout(disarm, 10000)

    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement
      if (
        active &&
        active !== inputRef.current &&
        (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')
      ) {
        return
      }

      if (e.key === 'Escape') {
        disarm()
        return
      }

      if (e.key === 'Backspace') {
        setBuffer((prev) => prev.slice(0, -1))
        return
      }

      if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
        if (document.activeElement === inputRef.current) return
        handleChar(e.key.toLowerCase())
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [armed])

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="text"
        value={buffer}
        onChange={(e) => {
          const val = e.target.value.toLowerCase().replace(/[^a-z]/g, '')
          if (!val) {
            setBuffer('')
            return
          }
          handleChar(val[val.length - 1])
        }}
        aria-label="Secret command input"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        tabIndex={-1}
        className="sr-only"
      />

      <button
        type="button"
        onClick={arm}
        aria-label="Anime Imposter"
        data-logo
        className={
          'h-16 w-16 rounded-2xl border-2 flex items-center justify-center bg-panel transition-[border-color,box-shadow] duration-150 ' +
          (armed ? 'border-accent shadow-[3px_3px_0_theme(colors.accent)]' : 'border-edge')
        }
      >
        <img src="/icon-192.png" alt="" aria-hidden className="h-11 w-11 rounded-lg pointer-events-none" />
      </button>

      {armed && (
        <span className="pop eyebrow tracking-[0.3em] text-accent" aria-live="polite">
          {buffer ? buffer.replace(/./g, '•') : '···'}
        </span>
      )}
    </div>
  )
}
