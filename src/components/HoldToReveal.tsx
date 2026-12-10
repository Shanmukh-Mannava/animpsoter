import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { gsap } from 'gsap'
import { WaveFill } from './WaveFill'
import { COLORS, burst, flash, focusLines, motionOK, shake } from '../lib/fx'

const HOLD_MS = 800
const RELEASE_MS = 120

type Props = {
  prompt: string
  children: ReactNode
  /** Colour of the reveal burst: crew word = good, imposter = bad. */
  tone?: 'good' | 'bad'
  onFullyRevealed?: () => void
}

export function HoldToReveal({ prompt, children, tone = 'good', onFullyRevealed }: Props) {
  const [revealed, setRevealed] = useState(false)
  const [holding, setHolding] = useState(false)
  const timeoutRef = useRef<number | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<SVGSVGElement>(null)

  const clearPending = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const cancel = () => {
    clearPending()
    setHolding(false)
    setRevealed(false)
  }

  useEffect(() => () => clearPending(), [])

  // Idle: the fingerprint icon breathes.
  useEffect(() => {
    const icon = iconRef.current
    if (!icon || !motionOK()) return
    const tween = gsap.to(icon, { scale: 1.12, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    return () => void tween.kill()
  }, [revealed])

  // Holding: the panel squeezes and rumbles harder and harder. Letting go: it springs back.
  const wasHolding = useRef(false)
  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !motionOK()) return
    if (holding) {
      wasHolding.current = true
      const amp = { v: 0 }
      const squeeze = gsap.to(panel, { scale: 0.96, duration: HOLD_MS / 1000, ease: 'power2.in' })
      const rumble = gsap.to(amp, {
        v: 7,
        duration: HOLD_MS / 1000,
        ease: 'power2.in',
        onUpdate: () => void gsap.set(panel, { x: gsap.utils.random(-amp.v, amp.v), y: gsap.utils.random(-amp.v, amp.v) }),
      })
      return () => {
        squeeze.kill()
        rumble.kill()
      }
    }
    if (wasHolding.current) {
      wasHolding.current = false
      const back = gsap.to(panel, { x: 0, y: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' })
      return () => void back.kill()
    }
  }, [holding])

  // The reveal itself: flash, burst, content slams in.
  useLayoutEffect(() => {
    const content = contentRef.current
    if (!revealed || !content || !motionOK()) return
    const color = tone === 'bad' ? COLORS.bad : COLORS.good
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .from(content.firstElementChild?.children ?? content.children, {
          scale: tone === 'bad' ? 3 : 0,
          rotation: tone === 'bad' ? -10 : -20,
          opacity: 0,
          duration: tone === 'bad' ? 0.3 : 0.7,
          ease: tone === 'bad' ? 'power4.in' : 'back.out(2.6)',
          stagger: 0.12,
        })
        .call(() => {
          if (tone === 'bad') shake('#root', 14, 0.55)
          else shake('#root', 5, 0.3)
          if (tone === 'bad') focusLines(COLORS.bad, 0.4)
        }, [], 0.3)
    }, content)
    // One-shot effects live outside the context so letting go doesn't revert them mid-flight.
    flash(color, tone === 'bad' ? 0.35 : 0.2, 0.5)
    if (panelRef.current) {
      burst(panelRef.current, { colors: [color, COLORS.paper, COLORS.accent], count: tone === 'bad' ? 40 : 30, power: 1.1 })
    }
    return () => ctx.revert()
  }, [revealed, tone])

  const onDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    clearPending()
    setHolding(true)
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null
      setRevealed(true)
      onFullyRevealed?.()
    }, HOLD_MS)
  }

  return (
    <div
      ref={panelRef}
      data-intro
      onPointerDown={onDown}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      className="panel relative flex-1 overflow-hidden flex items-center justify-center select-none touch-none"
    >
      <WaveFill percent={holding ? 100 : 0} transitionMs={holding ? HOLD_MS : RELEASE_MS} />
      {revealed ? (
        <div ref={contentRef} className="relative z-10 w-full px-6 text-center">{children}</div>
      ) : (
        <div className="relative z-10 px-8 text-center flex flex-col items-center gap-4 text-paper">
          <svg ref={iconRef} viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 11c0-1.66 1.34-3 3-3s3 1.34 3 3v3" />
            <path d="M9 11a6 6 0 0 1 12 0v2" />
            <path d="M6 12a9 9 0 0 1 17.5-3" />
            <path d="M12 14v5" />
            <path d="M9 15v4" />
            <path d="M15 16v3" />
          </svg>
          <p className="font-display text-2xl leading-tight">{prompt}</p>
        </div>
      )}
    </div>
  )
}
