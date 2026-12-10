import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Screen } from '../components/Screen'
import { SplitChars } from '../components/SplitChars'
import { Button } from '../components/Button'
import { useT } from '../i18n/LocaleProvider'
import { COLORS, REVEAL_AT, burst, flash, focusLines, motionOK, shake } from '../lib/fx'
import type { Winner } from '../game/types'

type Props = {
  winner: Winner
  word: string
  imposterNames: string[]
  onPlayAgain: () => void
  onHome: () => void
}

export function RoundEndScreen({ winner, word, imposterNames, onPlayAgain, onHome }: Props) {
  const t = useT()
  const rootRef = useRef<HTMLDivElement>(null)
  const crew = winner === 'crew'

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !motionOK()) return
    const color = crew ? COLORS.good : COLORS.accent
    const ctx: gsap.Context = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>('[data-char]')
      const title = root.querySelector<HTMLElement>('[data-title]')
      const tl = gsap.timeline({ delay: REVEAL_AT })

      tl.from(chars, {
        scale: 4,
        opacity: 0,
        rotation: () => gsap.utils.random(-40, 40),
        y: () => gsap.utils.random(-120, -40),
        duration: 0.32,
        ease: 'power4.in',
        stagger: 0.04,
      })
        .call(() => {
          shake('#root', crew ? 12 : 18, 0.7)
          flash(color, 0.45, 0.7)
          focusLines(crew ? COLORS.paper : COLORS.accent, 0.4)
          if (title) {
            burst(title, { colors: [color, COLORS.paper, COLORS.accent], count: 60, power: 1.5, direction: crew ? 'up' : 'all', gravity: 260 })
          }
        })
        .to(chars, { y: -14, duration: 0.1, stagger: 0.02, ease: 'power2.out' })
        .to(chars, { y: 0, duration: 0.7, stagger: 0.02, ease: 'elastic.out(1, 0.5)' }, '<0.1')

      if (!crew) {
        // Imposter win: a short glitch on the title.
        tl.add(
          gsap
            .timeline()
            .to(title, { x: 8, skewX: 18, duration: 0.05 })
            .to(title, { x: -10, skewX: -14, duration: 0.05 })
            .to(title, { x: 4, skewX: 6, duration: 0.05 })
            .to(title, { x: 0, skewX: 0, duration: 0.08 }),
          '-=0.5',
        )
      } else {
        // Crew win: a second round of confetti from the top.
        tl.call(() => burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.2 }, { colors: [COLORS.good, COLORS.paper, COLORS.accent], count: 50, power: 1.4, direction: 'up', gravity: 360 }), [], '-=0.4')
      }

      tl.from('[data-word-panel]', { rotationX: -100, transformPerspective: 700, transformOrigin: '50% 0%', opacity: 0, y: 30, duration: 0.9, ease: 'back.out(1.4)' }, '-=0.5')
        .from('[data-word-panel] [data-word]', { scale: 0.4, opacity: 0, duration: 0.6, ease: 'back.out(3)' }, '-=0.35')
        .from('[data-imposters]', { x: -40, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
        .add(() => {
          // Idle: the headline keeps a slow heartbeat.
          if (title) ctx.add(() => gsap.to(title, { scale: 1.025, transformOrigin: '0% 50%', duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }))
        })
    }, root)
    return () => ctx.revert()
  }, [crew])

  return (
    <Screen
      footer={
        <div className="space-y-3">
          <Button onClick={onPlayAgain}>{t('roundEnd.playAgain')}</Button>
          <Button variant="ghost" onClick={onHome}>{t('roundEnd.home')}</Button>
        </div>
      }
    >
      <div ref={rootRef} className="stagger flex-1 flex flex-col justify-center gap-6">
        <h1 data-fx data-title className={`font-display text-4xl leading-[1.1] ${crew ? 'text-good' : 'text-accent'}`}>
          <SplitChars text={crew ? t('roundEnd.crewWins') : t('roundEnd.imposterWins')} />
        </h1>

        <div data-fx data-word-panel className="panel p-5">
          <p className="eyebrow">{t('roundEnd.theWord')}</p>
          <p data-word className="font-display text-2xl leading-tight mt-2 break-words">{word}</p>
        </div>

        {imposterNames.length > 0 && (
          <p data-fx data-imposters className="text-muted">{t('roundEnd.imposterWas', { names: imposterNames.join(', ') })}</p>
        )}
      </div>
    </Screen>
  )
}
