import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { HoldToReveal } from '../components/HoldToReveal'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  playerName: string
  isImposter: boolean
  word: string
  hint: string
  hintsEnabled: boolean
  onContinue: () => void
  onAbort: () => void
}

export function RevealScreen({ playerName, isImposter, word, hint, hintsEnabled, onContinue, onAbort }: Props) {
  const t = useT()
  const [seen, setSeen] = useState(false)

  return (
    <Screen footer={<Button onClick={onContinue} disabled={!seen}>{t('reveal.continue')}</Button>}>
      <ExitRoundButton onConfirm={onAbort} />
      <div data-intro className="pt-4 pb-4 pr-12">
        <p className="eyebrow">{t('reveal.youAre')}</p>
        <h1 className="font-display text-3xl leading-tight mt-1 break-words">{playerName}</h1>
      </div>

      <HoldToReveal prompt={t('reveal.holdPrompt')} tone={isImposter ? 'bad' : 'good'} onFullyRevealed={() => setSeen(true)}>
        {isImposter ? (
          <div className="flex flex-col items-center gap-5">
            <div className="font-display text-4xl text-accent">{t('reveal.imposter')}</div>
            {hintsEnabled && hint && (
              <p className="text-paper">
                <span className="text-muted">{t('reveal.hintLabel')}: </span>
                <span className="font-semibold">{hint}</span>
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="eyebrow">{t('reveal.theWord')}</div>
            <div className="font-display text-4xl leading-tight break-words">{word}</div>
          </div>
        )}
      </HoldToReveal>

      <p data-intro className="text-muted text-xs text-center pt-3">{t('reveal.holdHint')}</p>
    </Screen>
  )
}
