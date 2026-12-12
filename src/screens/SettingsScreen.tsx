import type { UseInstallPromptResult } from '@mattiasgeniar/pwa-install-prompt'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { Stepper } from '../components/Stepper'
import { Segmented, SettingRow, Switch } from '../components/Controls'
import { useLocale, useT } from '../i18n/LocaleProvider'
import type { Locale, Settings } from '../game/types'
import { formatTime } from '../game/format'
import { recommendedRoundSeconds } from '../game/persistence'
import { forceRefresh } from '../lib/force-refresh'

type Props = {
  settings: Settings
  players: string[]
  categoryCount: number
  install: UseInstallPromptResult
  origin: 'home' | 'categories'
  onChange: (s: Settings) => void
  onEditPlayers: () => void
  onStart: () => void
  onBack: () => void
}

const TIME_STEP = 30
const TIME_MIN = 30
const TIME_MAX = 600
const MIN_PLAYERS = 3

export function SettingsScreen({
  settings,
  players,
  categoryCount,
  install,
  origin,
  onChange,
  onEditPlayers,
  onStart,
  onBack,
}: Props) {
  const t = useT()
  const playerCount = players.length
  const canStart = playerCount >= MIN_PLAYERS && categoryCount >= 1
  const suggested = recommendedRoundSeconds(playerCount)
  const showSuggestion = playerCount > 0 && settings.roundSeconds !== suggested

  return (
    <Screen
      footer={
        origin === 'categories' ? (
          <Button onClick={onStart} disabled={!canStart}>{t('settings.start')}</Button>
        ) : (
          <Button variant="ghost" onClick={onBack}>{t('settings.done')}</Button>
        )
      }
    >
      <ScreenHeader title={t('settings.title')} onBack={onBack} />

      <div className="stagger flex-1 scroll-y space-y-3 pb-3">
        <button type="button" onClick={onEditPlayers} className="panel w-full flex items-center gap-3 px-4 py-3.5 text-left">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold">{t('settings.players.title')}</span>
              <span className="text-xs text-muted tabular-nums">{playerCount}</span>
            </div>
            <div className="text-sm text-muted truncate mt-0.5">
              {playerCount === 0 ? t('settings.players.empty') : players.join(', ')}
            </div>
          </div>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-accent shrink-0" aria-hidden>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="panel divide-y-2 divide-edge">
          <SettingRow title={t('settings.imposters.title')}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={settings.randomImposters}
                aria-label="Random number of imposters"
                onClick={() => onChange({ ...settings, randomImposters: !settings.randomImposters })}
                className={`icon-btn ${settings.randomImposters ? '!border-accent !bg-accent' : ''}`}
              >
                🎲
              </button>
              {settings.randomImposters ? (
                <span className="text-sm font-semibold text-accent px-2">Random</span>
              ) : (
              <Stepper
                value={settings.imposterCount}
                min={1}
                max={Math.max(1, playerCount - 1)}
                decreaseLabel={t('settings.imposters.decrease')}
                increaseLabel={t('settings.imposters.increase')}
                onChange={(n) => onChange({ ...settings, imposterCount: n })}
              />
              )}
            </div>
          </SettingRow>

          <SettingRow
            title={t('settings.time.title')}
            hint={
              showSuggestion ? (
                <button
                  type="button"
                  className="text-accent font-semibold"
                  onClick={() => onChange({ ...settings, roundSeconds: suggested, roundSecondsCustom: false })}
                >
                  {t('settings.time.suggested', { time: formatTime(suggested) })}
                </button>
              ) : undefined
            }
          >
            <Stepper
              value={settings.roundSeconds}
              min={TIME_MIN}
              max={TIME_MAX}
              step={TIME_STEP}
              format={formatTime}
              decreaseLabel={t('settings.time.decrease')}
              increaseLabel={t('settings.time.increase')}
              onChange={(n) => onChange({ ...settings, roundSeconds: n, roundSecondsCustom: true })}
            />
          </SettingRow>

          <SettingRow title={t('settings.hints.title')} hint={t('settings.hints.subtitle')}>
            <Switch
              checked={settings.hintsEnabled}
              label={t('settings.hints.title')}
              onChange={(v) => onChange({ ...settings, hintsEnabled: v })}
            />
          </SettingRow>

          <div className="px-4 py-3.5 space-y-2.5">
            <div className="font-semibold">{t('settings.voteMode.title')}</div>
            <Segmented
              label={t('settings.voteMode.title')}
              value={settings.voteMode}
              options={[
                { value: 'individual', label: t('settings.voteMode.individual') },
                { value: 'group', label: t('settings.voteMode.group') },
              ]}
              onChange={(v) => onChange({ ...settings, voteMode: v })}
            />
          </div>
        </div>

        <InstallRow install={install} />
        <About installed={install.installed} />
      </div>
    </Screen>
  )
}

function InstallRow({ install }: { install: UseInstallPromptResult }) {
  const t = useT()
  if (install.installed) return null
  if (install.isIOS) {
    return <p className="text-sm text-muted leading-relaxed px-1">{t('settings.install.iosInstructions')}</p>
  }
  if (!install.hasPromptEvent) return null
  return (
    <div className="panel flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <div className="font-semibold">{t('settings.install.title')}</div>
        <div className="text-xs text-muted mt-0.5">{t('settings.install.subtitle')}</div>
      </div>
      <button type="button" onClick={() => install.promptInstall()} className="btn btn-primary btn-sm !w-auto shrink-0">
        {t('settings.install.button')}
      </button>
    </div>
  )
}

function About({ installed }: { installed: boolean }) {
  const t = useT()
  const { locale } = useLocale()
  return (
    <div className="pt-1 pb-1 text-center space-y-1 text-xs text-muted">
      <p>
        {t('settings.credits.builtBy')}{' '}
        <span className="text-paper font-semibold">{t('settings.credits.sourceLink')}</span>
      </p>
      <p className="tabular-nums opacity-70">
        {__APP_COMMIT__} · {formatBuildDate(__APP_COMMIT_DATE__, locale)}
        {installed && (
          <>
            {' · '}
            <button type="button" onClick={forceRefresh} className="underline underline-offset-2 active:text-paper">
              {t('settings.credits.forceRefresh')}
            </button>
          </>
        )}
      </p>
    </div>
  )
}

function formatBuildDate(iso: string, locale: Locale): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' })
}
