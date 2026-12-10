import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Button } from './Button'
import { useT } from '../i18n/LocaleProvider'
import { motionOK } from '../lib/fx'

type Props = {
  onConfirm: () => void
}

export function ExitRoundButton({ onConfirm }: Props) {
  const t = useT()
  const [confirming, setConfirming] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!confirming || !motionOK()) return
    const ctx = gsap.context(() => {
      gsap.from(overlayRef.current, { opacity: 0, duration: 0.25 })
      gsap.from(cardRef.current, { y: -120, scale: 0.8, rotation: -4, opacity: 0, duration: 0.6, ease: 'back.out(2)' })
      gsap.from('[data-exit-btn]', { y: 20, opacity: 0, duration: 0.4, ease: 'power3.out', stagger: 0.08, delay: 0.25 })
    })
    return () => ctx.revert()
  }, [confirming])

  return (
    <>
      <div className="absolute top-0 right-0 z-20 pt-safe pr-safe">
        <button type="button" onClick={() => setConfirming(true)} aria-label={t('play.exit')} className="icon-btn">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {confirming && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('play.exitConfirm.title')}
          className="fixed inset-0 z-30 flex items-start justify-center px-4 pt-safe bg-ink/80"
          onClick={() => setConfirming(false)}
        >
          <div ref={cardRef} className="panel mt-3 w-full max-w-sm p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl leading-tight">{t('play.exitConfirm.title')}</h2>
            <p className="text-sm text-muted leading-snug">{t('play.exitConfirm.body')}</p>
            <div className="flex gap-2 pt-1">
              <Button size="md" variant="ghost" data-exit-btn onClick={() => setConfirming(false)}>
                {t('play.exitConfirm.keep')}
              </Button>
              <Button size="md" variant="danger" data-exit-btn onClick={onConfirm}>
                {t('play.exitConfirm.quit')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
