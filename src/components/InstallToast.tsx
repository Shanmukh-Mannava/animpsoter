import { useEffect } from 'react'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  isIOS: boolean
  onInstall: () => void
  onDismiss: () => void
  autoHideMs?: number
}

export function InstallToast({ isIOS, onInstall, onDismiss, autoHideMs = 10000 }: Props) {
  const t = useT()

  useEffect(() => {
    if (!autoHideMs) return
    const id = window.setTimeout(onDismiss, autoHideMs)
    return () => clearTimeout(id)
  }, [autoHideMs, onDismiss])

  return (
    <div className="toast panel flex items-center gap-3 px-3.5 py-2.5" role="status" aria-live="polite">
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-tight">
          {isIOS ? t('install.toast.iosTitle') : t('install.toast.title')}
        </p>
        <p className="text-xs text-muted leading-snug mt-0.5">
          {isIOS ? t('install.toast.iosSubtitle') : t('install.toast.subtitle')}
        </p>
      </div>
      {!isIOS && (
        <button type="button" onClick={onInstall} className="btn btn-primary btn-sm !w-auto">
          {t('install.toast.cta')}
        </button>
      )}
      <button type="button" onClick={onDismiss} aria-label={t('install.toast.dismiss')} className="text-muted active:text-paper p-1">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  )
}
