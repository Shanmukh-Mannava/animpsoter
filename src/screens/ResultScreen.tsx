import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Screen } from '../components/Screen'
import { SplitChars } from '../components/SplitChars'
import { Button } from '../components/Button'
import { useT } from '../i18n/LocaleProvider'
import { COLORS, REVEAL_AT, burst, flash, focusLines, motionOK, shake } from '../lib/fx'

type Props = {
  eliminatedName: string
  imposterNames: string[]
  wasImposter: boolean
  onContinue: () => void
}

export function ResultScreen({ eliminatedName, imposterNames, wasImposter, onContinue }: Props) {
  const t = useT()
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !motionOK()) return
    const color = wasImposter ? COLORS.good : COLORS.bad
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>('[data-char]')
      const verdict = root.querySelector<HTMLElement>('[data-verdict]')
      const tl = gsap.timeline({ delay: REVEAL_AT })
      tl.from('[data-eyebrow]', { y: -20, opacity: 0, letterSpacing: '0.7em', duration: 0.6, ease: 'expo.out' })
        // Name: letters drop from above like a drumroll
        .from(chars, { y: -220, rotation: () => gsap.utils.random(-50, 50), scale: 2.2, opacity: 0, duration: 0.55, ease: 'power3.in', stagger: 0.06 }, '-=0.2')
        .call(() => shake('#root', 8, 0.35))
        .to({}, { duration: 0.55 }) // dramatic pause
        // Verdict: stamped on
        .fromTo(
          verdict,
          { scale: 5, opacity: 0, rotation: -14 },
          { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'power4.in' },
        )
        .call(() => {
          shake('#root', wasImposter ? 12 : 16, 0.6)
          flash(color, 0.4, 0.6)
          focusLines(color, 0.4)
          if (verdict) burst(verdict, { colors: [color, COLORS.paper], count: wasImposter ? 46 : 26, power: wasImposter ? 1.3 : 0.9 })
        })
        .to(verdict, { rotation: 0, scale: 1.08, duration: 0.1 })
        .to(verdict, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
        .from('[data-extra]', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
    }, root)
    return () => ctx.revert()
  }, [wasImposter])

  return (
    <Screen footer={<Button onClick={onContinue}>{t('result.continue')}</Button>}>
      <div ref={rootRef} className="stagger flex-1 flex flex-col justify-center gap-3">
        <p data-fx data-eyebrow className="eyebrow">{t('result.mostVoted')}</p>
        <h1 data-fx className="font-display text-5xl leading-[1.05] break-words">
          <SplitChars text={eliminatedName} />
        </h1>
        <p data-fx data-verdict className={`text-xl font-bold origin-left ${wasImposter ? 'text-good' : 'text-bad'}`}>
          {wasImposter ? t('result.wasImposter') : t('result.wasInnocent')}
        </p>
        {!wasImposter && imposterNames.length > 0 && (
          <p data-fx data-extra className="text-muted max-w-xs mt-2">{t('result.imposterWere', { names: imposterNames.join(', ') })}</p>
        )}
      </div>
    </Screen>
  )
}
