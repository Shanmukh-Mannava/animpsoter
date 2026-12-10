import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { WaveFill } from '../components/WaveFill'
import { useLocale, useT } from '../i18n/LocaleProvider'
import { formatTime } from '../game/format'
import { playRoundEndCue, preloadRoundEndCue } from '../lib/sound'
import { COLORS, REVEAL_AT, flash, focusLines, motionOK, shake, slam } from '../lib/fx'

type Props = {
  totalSeconds: number
  categoryId: string
  categoryLabel?: string
  categoryEmoji?: string
  starterName: string
  onFinish: () => void
  onAbort: () => void
}

type WakeLockSentinel = {
  released: boolean
  release: () => Promise<void>
  addEventListener: (type: 'release', listener: () => void) => void
  removeEventListener: (type: 'release', listener: () => void) => void
}
type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinel> }
}

export function PlayScreen({
  totalSeconds,
  categoryId,
  categoryLabel,
  categoryEmoji,
  starterName,
  onFinish,
  onAbort,
}: Props) {
  const t = useT()
  const { bundle } = useLocale()
  const meta = bundle?.categories[categoryId]
  const [remaining, setRemaining] = useState(totalSeconds)

  useEffect(() => {
    preloadRoundEndCue()

    let stopped = false
    const startedAt = performance.now()
    const id = window.setInterval(() => {
      if (stopped) return
      const elapsed = (performance.now() - startedAt) / 1000
      const left = Math.max(0, totalSeconds - elapsed)
      setRemaining(left)
      if (left <= 0) {
        stopped = true
        clearInterval(id)
        playRoundEndCue()
      }
    }, 250)
    return () => { stopped = true; clearInterval(id) }
  }, [totalSeconds])

  const sentinelRef = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    let cancelled = false
    const nav = navigator as NavigatorWithWakeLock
    if (!nav.wakeLock) return

    const onSentinelReleased = () => {
      sentinelRef.current = null
      if (!cancelled && document.visibilityState === 'visible') acquire()
    }

    const acquire = async () => {
      try {
        const sentinel = await nav.wakeLock!.request('screen')
        if (cancelled) {
          sentinel.release().catch(() => {})
          return
        }
        sentinel.addEventListener('release', onSentinelReleased)
        sentinelRef.current = sentinel
      } catch {
        /* ignore */
      }
    }

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      if (sentinelRef.current && !sentinelRef.current.released) return
      acquire()
    }

    acquire()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      const sentinel = sentinelRef.current
      sentinelRef.current = null
      if (sentinel) {
        sentinel.removeEventListener('release', onSentinelReleased)
        sentinel.release().catch(() => {})
      }
    }
  }, [])

  const expired = remaining <= 0

  // Every new second: the digits punch. The last ten turn red and get angrier.
  const digitsRef = useRef<HTMLDivElement>(null)
  const secs = Math.ceil(remaining)
  const lastSecs = useRef(secs)
  useEffect(() => {
    const el = digitsRef.current
    if (!el || !motionOK() || secs === lastSecs.current) {
      lastSecs.current = secs
      return
    }
    lastSecs.current = secs
    const urgent = secs <= 10
    gsap.fromTo(
      el,
      { scale: urgent ? 1.22 : 1.08, y: urgent ? -8 : -3 },
      { scale: 1, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)', transformOrigin: '0% 100%' },
    )
    if (urgent) {
      gsap.to(el, { color: COLORS.accent, duration: 0.15 })
      if (secs <= 5) {
        shake('#root', 4, 0.25)
        flash(COLORS.accent, 0.12, 0.35)
      }
    }
  }, [secs])

  if (expired) return <TimeUp onFinish={onFinish} />

  const filledPercent = Math.min(100, Math.max(0, ((totalSeconds - remaining) / totalSeconds) * 100))

  return (
    <Screen key="running">
      <WaveFill percent={filledPercent} />

      <ExitRoundButton onConfirm={onAbort} />

      <div className="stagger relative z-10 flex-1 flex flex-col pt-4">
        <p className="eyebrow pr-12">
          <span className="mr-1.5" aria-hidden>{categoryEmoji ?? meta?.emoji}</span>
          {categoryLabel ?? meta?.name ?? categoryId}
        </p>

        <div className="flex-1" />

        <div className="pb-6 space-y-6">
          {/* System font on purpose: its digits are equal-width, so the timer doesn't jitter each second. */}
          <div ref={digitsRef} className="text-[6.5rem] font-black leading-none tracking-tighter tabular-nums">
            {formatTime(Math.ceil(remaining))}
          </div>
          <div className="border-l-4 border-accent pl-4 max-w-xs">
            <p className="font-display text-2xl leading-tight break-words">{t('play.starter', { name: starterName })}</p>
            <p className="text-paper/70 text-sm leading-relaxed mt-2">{t('play.instructions')}</p>
          </div>
        </div>
      </div>
    </Screen>
  )
}

function TimeUp({ onFinish }: { onFinish: () => void }) {
  const t = useT()
  const titleRef = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const el = titleRef.current
    if (!el || !motionOK()) return
    const ctx = gsap.context(() => {
      slam(el, {
        delay: REVEAL_AT + 0.1,
        from: 4.5,
        onImpact: () => {
          shake('#root', 18, 0.7)
          flash(COLORS.accent, 0.5, 0.6)
          focusLines(COLORS.paper, 0.45)
        },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <Screen key="expired" footer={<Button onClick={onFinish}>{t('play.startVote')}</Button>}>
      <div className="stagger flex-1 flex flex-col justify-end pb-6 gap-3">
        <p className="eyebrow text-accent tabular-nums">0:00</p>
        <h1 ref={titleRef} data-fx className="font-display text-5xl leading-[1.05] origin-left">{t('play.timeUp')}</h1>
        <p className="text-muted leading-relaxed max-w-xs">{t('play.timeUpSubtitle')}</p>
      </div>
    </Screen>
  )
}
