import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { gsap } from 'gsap'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { SecretTrigger } from '../components/SecretTrigger'
import { useT } from '../i18n/LocaleProvider'
import { COLORS, STAR, focusLines, motionOK } from '../lib/fx'

type Props = {
  onStart: () => void
  onOpenSettings: () => void
  onOpenApiSettings: () => void
  banner?: ReactNode
}

export function HomeScreen({ onStart, onOpenSettings, onOpenApiSettings, banner }: Props) {
  const t = useT()
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !motionOK()) return
    const ctx: gsap.Context = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')

      // The red line shrinks into a star, then circles the title block forever.
      const orbit = () => {
        const bar = root.querySelector<HTMLElement>('[data-bar]')
        const box = root.querySelector<HTMLElement>('[data-bar-box]')
        const h1 = root.querySelector<HTMLElement>('h1')
        const sub = root.querySelector<HTMLElement>('[data-sub]')
        if (!bar || !box || !h1 || !sub) return
        const SIZE = 16
        const base = -(SIZE / 2 - 2)
        const morph = gsap.timeline({
          onComplete: () => {
            const o = box.getBoundingClientRect()
            const ox = o.left + SIZE / 2
            const oy = o.top + 2
            const a = h1.getBoundingClientRect()
            const b = sub.getBoundingClientRect()
            const left = a.left - 14
            const right = Math.max(...Array.from(h1.querySelectorAll('[data-word]')).map((w) => w.getBoundingClientRect().left + (w as HTMLElement).scrollWidth), b.right) + 14
            const top = a.top - 14
            const bottom = b.bottom + 14
            const pts = [[left, oy], [left, top], [right, top], [right, bottom], [left, bottom], [left, oy]]
            const keyframes = pts.map(([x, y]) => ({ x: x - ox, y: y - oy + base, duration: 1.6, ease: 'none' }))
            ctx.add(() => {
              gsap.to(bar, { keyframes: [{ x: left - ox, y: base, duration: 0.7, ease: 'power2.inOut' }], onComplete: () => {
                gsap.to(bar, { keyframes: keyframes.slice(1), repeat: -1, ease: 'none' })
              } })
              gsap.to(bar, { rotation: '+=360', duration: 2.4, ease: 'none', repeat: -1 })
            })
          },
        })
        morph
          .to(bar, { width: SIZE, height: SIZE, y: base, borderRadius: '50%', duration: 0.45, ease: 'power3.inOut' })
          .set(bar, { borderRadius: 0, clipPath: STAR })
          .fromTo(bar, { scale: 0.5 }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' })
      }

      const START = 0.35 // let the curtain clear first
      gsap.from('[data-logo]', { scale: 0.5, opacity: 0, duration: 0.7, delay: START, ease: 'back.out(1.6)' })
      gsap.to('[data-logo]', { rotation: 4, y: -4, duration: 2.6, delay: START + 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 })

      // Title words rise out from behind a mask, one line at a time.
      const tl = gsap.timeline({ delay: START })
      tl.from('[data-eyebrow]', { x: -24, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .from(words, { yPercent: 115, duration: 0.8, ease: 'power4.out', stagger: 0.1 }, '-=0.35')
        // Speed lines punch in as the last word lands.
        .add(() => focusLines(COLORS.paper, 0.2), '-=0.5')
        // Red underline draws across.
        .from('[data-bar]', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.55, ease: 'power3.out' }, '<0.1')
        // One quick RGB-split glitch across the words.
        .to(words, { x: 3, textShadow: `-3px 0 ${COLORS.accent}, 3px 0 #5ce1e6`, duration: 0.05, yoyo: true, repeat: 3, ease: 'none', stagger: 0.04 }, '<0.15')
        .set(words, { clearProps: 'x,textShadow' })
        .from('[data-sub]', { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.5')
        .add(() => orbit(), '+=0.2')
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <Screen
      wipe={4}
      footer={
        <div className="space-y-3">
          {banner}
          <Button onClick={onStart}>{t('home.start')}</Button>
        </div>
      }
    >
      <div ref={rootRef} className="stagger flex-1 flex flex-col pt-4">
        <SecretTrigger onOpenSettings={onOpenSettings} onOpenApiSettings={onOpenApiSettings} />

        <div data-fx className="flex-1" />

        <div data-fx className="pb-6">
          <p data-eyebrow className="eyebrow text-accent">{t('home.edition')}</p>
          <h1 className="font-display text-[3.25rem] leading-[0.98] mt-3">
            {t('home.title').split(' ').map((word) => (
              <span key={word} className="block overflow-hidden pb-1 -mb-1">
                <span data-word className="block">{word}</span>
              </span>
            ))}
          </h1>
          <div data-bar-box className="relative h-1 w-16 mt-4"><div data-bar className="absolute left-0 top-0 h-1 w-16 bg-accent" /></div>
          <p data-sub className="text-muted mt-3 max-w-[17rem] leading-relaxed">{t('home.subtitle')}</p>
        </div>
      </div>
    </Screen>
  )
}
