import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { useT } from '../i18n/LocaleProvider'
import type { CategoryWord } from '../game/types'

type Props = {
  imposterName: string
  words: CategoryWord[]
  onGuess: (word: string) => void
}

export function ImposterGuessScreen({ imposterName, words, onGuess }: Props) {
  const t = useT()
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <Screen
      footer={
        <Button onClick={() => selected && onGuess(selected)} disabled={!selected}>
          {t('guess.confirm')}
        </Button>
      }
    >
      <div data-intro className="pt-4 pb-4">
        <p className="eyebrow text-accent">{t('guess.youAre')}</p>
        <h1 className="font-display text-3xl leading-tight mt-1 break-words">{imposterName}</h1>
        <p className="text-muted mt-2 text-sm leading-relaxed">{t('guess.prompt')}</p>
      </div>

      <div className="flex-1 scroll-y pb-2 pr-1">
        <div role="group" aria-label={t('guess.prompt')} className="stagger grid grid-cols-2 gap-2">
          {words.map(({ word }) => {
            const on = selected === word
            return (
              <button
                key={word}
                type="button"
                aria-pressed={on}
                onClick={() => setSelected(word)}
                className={`panel py-3 px-2.5 text-sm font-semibold ${on ? 'panel-on' : ''}`}
              >
                {word}
              </button>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}
