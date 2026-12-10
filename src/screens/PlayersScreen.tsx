import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  players: string[]
  lastPlayed: string | null
  onAdd: (name: string) => void
  onRemove: (index: number) => void
  onContinue: () => void
  onBack: () => void
  continueLabel: 'continue' | 'done'
}

const MIN_PLAYERS = 3

export function PlayersScreen({ players, lastPlayed, onAdd, onRemove, onContinue, onBack, continueLabel }: Props) {
  const t = useT()
  const [name, setName] = useState('')

  const submit = () => {
    if (!name.trim()) return
    onAdd(name)
    setName('')
  }

  const canContinue = players.length >= MIN_PLAYERS
  const today = new Date().toISOString().slice(0, 10)
  const isStale = lastPlayed !== null && lastPlayed !== today && canContinue

  return (
    <Screen
      footer={
        <Button onClick={onContinue} disabled={!canContinue}>
          <span className="flex items-center justify-between w-full">
            <span>{t(continueLabel === 'done' ? 'players.done' : 'players.continue')}</span>
            <span className="text-sm font-medium opacity-60">{t('players.countSuffix', { count: players.length })}</span>
          </span>
        </Button>
      }
    >
      <ScreenHeader title={t('players.title')} onBack={onBack} />

      {isStale && (
        <p className="text-sm text-muted leading-snug border-l-2 border-accent pl-3 mb-3">
          {t('players.staleHint', { date: lastPlayed })}
        </p>
      )}

      <div className="flex-1 scroll-y pb-2 space-y-2">
        {players.map((p, i) => (
          <div key={p} className="pop panel flex items-center gap-3 pl-4 pr-1.5 py-1.5">
            <span className="w-5 font-display text-sm text-accent tabular-nums">{i + 1}</span>
            <span className="flex-1 font-semibold truncate">{p}</span>
            <button type="button" onClick={() => onRemove(i)} className="h-10 w-10 flex items-center justify-center text-muted active:text-paper" aria-label={t('players.remove')}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        ))}

        <form onSubmit={(e) => { e.preventDefault(); submit() }} className="flex items-center gap-2 pt-1">
          <input
            name="playerName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('players.placeholder')}
            className="field flex-1 min-w-0 h-12 px-4"
            maxLength={20}
            autoCapitalize="words"
            autoCorrect="off"
          />
          <button type="submit" disabled={!name.trim()} className="icon-btn !h-12 !w-12 !border-accent !bg-accent text-ink disabled:!border-edge disabled:!bg-panel disabled:text-muted" aria-label={t('players.add')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </form>

        {!canContinue && (
          <p className="text-muted text-sm pt-3">{t('players.minHint', { min: MIN_PLAYERS })}</p>
        )}
      </div>
    </Screen>
  )
}
