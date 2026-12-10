import type { ReactNode } from 'react'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  title: string
  onBack: () => void
  right?: ReactNode
}

export function ScreenHeader({ title, onBack, right }: Props) {
  const t = useT()
  return (
    <header className="flex items-center gap-3 py-3">
      <button type="button" onClick={onBack} className="icon-btn" aria-label={t('common.back')}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <h1 className="flex-1 min-w-0 font-display text-xl leading-snug truncate">{title}</h1>
      {right}
    </header>
  )
}
