import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Screen } from '../components/Screen'
import { SplitChars } from '../components/SplitChars'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { useT } from '../i18n/LocaleProvider'
import { COLORS, REVEAL_AT, focusLines, motionOK, shake } from '../lib/fx'

type Props = {
  name: string
  index: number
  total: number
  variant: 'reveal' | 'vote'
  onContinue: () => void
  onAbort: () => void
}

export function HandoffScreen({ name, index, total, variant, onContinue, onAbort }: Props) {
  const t = useT()
  const nameRef = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const el = nameRef.current
    if (!el || !motionOK()) return
    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll('[data-char]')
      gsap
        .timeline({ delay: REVEAL_AT + 0.1 })
        .from(chars, {
          y: -160,
          scale: 2.6,
          rotation: () => gsap.utils.random(-35, 35),
          opacity: 0,
          duration: 0.5,
          ease: 'power4.in',
          stagger: 0.045,
        })
        .call(() => {
          shake('#root', 9, 0.4)
          focusLines(COLORS.paper, 0.22)
        })
        .to(chars, { y: -10, duration: 0.09, stagger: 0.02, ease: 'power2.out' })
        .to(chars, { y: 0, duration: 0.6, stagger: 0.02, ease: 'elastic.out(1, 0.55)' }, '<0.09')
    }, el)
    return () => ctx.revert()
  }, [name])

  return (
    <Screen footer={<Button onClick={onContinue}>{t(`handoff.${variant}.tap`)}</Button>}>
      <ExitRoundButton onConfirm={onAbort} />
      <div key={name} className="stagger flex-1 flex flex-col justify-center gap-3">
        <p className="eyebrow text-accent tabular-nums">{t('handoff.progress', { current: index + 1, total })}</p>
        <p className="eyebrow">{t('handoff.passTo')}</p>
        <h1 ref={nameRef} data-fx className="font-display text-5xl leading-[1.05] break-words">
          <SplitChars text={name} />
        </h1>
        <p className="text-muted leading-relaxed max-w-xs">{t(`handoff.${variant}.subtitle`)}</p>
      </div>
    </Screen>
  )
}
