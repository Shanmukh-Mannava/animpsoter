import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { useT } from '../i18n/LocaleProvider'
import type { Settings } from '../game/types'
import { GEMINI_FREE_MODELS } from '../lib/gemini'

type Props = {
  settings: Settings
  onChange: (s: Settings) => void
  onBack: () => void
}

/** Opened only through the secret "senpai" command. Contains nothing but the Gemini setup. */
export function ApiSettingsScreen({ settings, onChange, onBack }: Props) {
  const t = useT()
  const [reveal, setReveal] = useState(false)
  const hasKey = settings.geminiApiKey.trim().length > 0

  return (
    <Screen footer={<Button variant="ghost" onClick={onBack}>{t('settings.done')}</Button>}>
      <ScreenHeader title={t('settings.gemini.title')} onBack={onBack} />

      <div className="stagger flex-1 scroll-y space-y-5 pb-3">
        <p className="text-sm text-muted leading-relaxed">{t('settings.gemini.subtitle')}</p>

        <div className="space-y-2">
          <label htmlFor="gemini-key" className="eyebrow block">{t('settings.gemini.keyLabel')}</label>
          <div className="flex items-center gap-2">
            <input
              id="gemini-key"
              type={reveal ? 'text' : 'password'}
              value={settings.geminiApiKey}
              onChange={(e) => onChange({ ...settings, geminiApiKey: e.target.value })}
              placeholder={t('settings.gemini.placeholder')}
              autoComplete="off"
              spellCheck={false}
              className="field flex-1 min-w-0 h-12 px-3.5 font-mono text-sm"
            />
            {hasKey && (
              <>
                <button type="button" onClick={() => setReveal((v) => !v)} className="btn btn-ghost btn-sm !w-auto">
                  {reveal ? t('settings.gemini.hide') : t('settings.gemini.show')}
                </button>
                <button type="button" onClick={() => onChange({ ...settings, geminiApiKey: '' })} className="btn btn-ghost btn-sm !w-auto !text-bad">
                  {t('settings.gemini.clear')}
                </button>
              </>
            )}
          </div>
          <p className="text-xs text-muted">
            {hasKey ? <span className="text-good">{t('settings.gemini.saved')}</span> : t('settings.gemini.notSaved')}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="gemini-model" className="eyebrow block">{t('settings.gemini.modelLabel')}</label>
          <select
            id="gemini-model"
            value={settings.geminiModel}
            onChange={(e) => onChange({ ...settings, geminiModel: e.target.value })}
            className="field w-full h-12 px-3.5 text-sm"
          >
            {GEMINI_FREE_MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm font-semibold text-accent underline underline-offset-4"
        >
          {t('settings.gemini.getKeyLink')} ↗
        </a>
      </div>
    </Screen>
  )
}
