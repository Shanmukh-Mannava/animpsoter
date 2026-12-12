import { useCallback, useEffect, useReducer, useState } from 'react'
import { useInstallPrompt } from '@mattiasgeniar/pwa-install-prompt'
import { LocaleProvider, useLocale, useT } from './i18n/LocaleProvider'
import { arePlayersStale, initialState, reducer } from './game/machine'
import type { Action } from './game/machine'
import {
  saveCategories,
  saveCustomDecks,
  savePlayers,
  saveSettings,
} from './game/persistence'
import { filterByLevel, loadLevel, saveLevel } from './game/difficulty'
import type { Level } from './game/difficulty'
import { withTransition } from './lib/navigate'
import { installGlobalFx } from './lib/fx'
import { Button } from './components/Button'
import { Backdrop } from './components/Backdrop'
import { InstallToast } from './components/InstallToast'
import { HomeScreen } from './screens/HomeScreen'
import { PlayersScreen } from './screens/PlayersScreen'
import { CategoriesScreen } from './screens/CategoriesScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { ApiSettingsScreen } from './screens/ApiSettingsScreen'
import { HandoffScreen } from './screens/HandoffScreen'
import { RevealScreen } from './screens/RevealScreen'
import { PlayScreen } from './screens/PlayScreen'
import { VoteScreen } from './screens/VoteScreen'
import { ResultScreen } from './screens/ResultScreen'
import { ImposterGuessScreen } from './screens/ImposterGuessScreen'
import { RoundEndScreen } from './screens/RoundEndScreen'

function Game() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const { bundle, loadError } = useLocale()
  const t = useT()
  const install = useInstallPrompt()
  const [showInstallToast, setShowInstallToast] = useState(true)
  const [level, setLevel] = useState<Level>(loadLevel)
  useEffect(() => saveLevel(level), [level])

  useEffect(() => savePlayers(state.players), [state.players])
  useEffect(() => saveCategories(state.selectedCategoryIds), [state.selectedCategoryIds])
  useEffect(() => saveCustomDecks(state.customDecks), [state.customDecks])
  useEffect(() => saveSettings(state.settings), [state.settings])

  const navigate = useCallback(
    (action: Action, direction: 'forward' | 'back' = 'forward') => {
      withTransition(direction, () => dispatch(action))
    },
    [],
  )

  if (loadError) {
    return (
      <div className="relative z-10 min-h-dvh flex flex-col justify-center gap-4 px-6 max-w-md mx-auto">
        <h1 className="font-display text-2xl leading-tight">{t('common.loadError')}</h1>
        <Button onClick={() => window.location.reload()}>{t('common.retry')}</Button>
      </div>
    )
  }

  if (!bundle) return null

  const begin = (): Action => ({
    type: 'startRound',
    words: filterByLevel(bundle.words, level),
    useCustomAi: level === 'advanced',
  })

  const screen = (() => {
  switch (state.phase) {
    case 'home':
      return (
        <HomeScreen
          onStart={() => {
            if (arePlayersStale(state)) {
              navigate({ type: 'openPlayers', origin: 'home' })
            } else {
              navigate({ type: 'goto', phase: 'categories' })
            }
          }}
          onOpenSettings={() => navigate({ type: 'openSettings', origin: 'home', unlockApi: false })}
          onOpenApiSettings={() => navigate({ type: 'openSettings', origin: 'home', unlockApi: true })}
          banner={
            install.canInstall && showInstallToast ? (
              <InstallToast
                isIOS={install.isIOS}
                onInstall={async () => {
                  const outcome = await install.promptInstall()
                  if (outcome !== 'unavailable') setShowInstallToast(false)
                }}
                onDismiss={() => setShowInstallToast(false)}
              />
            ) : undefined
          }
        />
      )

    case 'players': {
      const fromSettings = state.playersOrigin === 'settings'
      return (
        <PlayersScreen
          players={state.players}
          lastPlayed={state.lastPlayed}
          onAdd={(name) => dispatch({ type: 'addPlayer', name })}
          onRemove={(i) => dispatch({ type: 'removePlayer', index: i })}
          onContinue={() =>
            navigate({ type: 'goto', phase: fromSettings ? 'settings' : 'categories' }, fromSettings ? 'back' : 'forward')
          }
          onBack={() =>
            navigate({ type: 'goto', phase: fromSettings ? 'settings' : 'home' }, 'back')
          }
          continueLabel={fromSettings ? 'done' : 'continue'}
        />
      )
    }

    case 'categories':
      return (
        <CategoriesScreen
          selected={state.selectedCategoryIds}
          customDecks={state.customDecks}
          geminiApiKey={state.settings.geminiApiKey}
          geminiModel={state.settings.geminiModel}
          level={level}
          onLevel={setLevel}
          onToggle={(id) => dispatch({ type: 'toggleCategory', id })}
          onSelectMany={(ids) => {
            for (const existing of state.selectedCategoryIds) {
              if (!ids.includes(existing)) dispatch({ type: 'toggleCategory', id: existing })
            }
            for (const id of ids) {
              if (!state.selectedCategoryIds.includes(id)) dispatch({ type: 'toggleCategory', id })
            }
          }}
          onAddDeck={(deck) => dispatch({ type: 'addCustomDeck', deck })}
          onRemoveDeck={(id) => dispatch({ type: 'removeCustomDeck', id })}
          onAddWord={(id, word, hint) => dispatch({ type: 'addCustomWord', id, word, hint })}
          onRemoveWord={(id, index) => dispatch({ type: 'removeCustomWord', id, index })}
          onContinue={() => navigate({ type: 'openSettings', origin: 'categories', unlockApi: false })}
          onBack={() => navigate({ type: 'goto', phase: 'home' }, 'back')}
        />
      )

    case 'settings': {
      const fromHome = state.settingsOrigin === 'home'
      const back = () => navigate({ type: 'goto', phase: fromHome ? 'home' : 'categories' }, 'back')
      if (state.showApiSettings) {
        return (
          <ApiSettingsScreen
            settings={state.settings}
            onChange={(s) => dispatch({ type: 'setSettings', settings: s })}
            onBack={back}
          />
        )
      }
      return (
        <SettingsScreen
          settings={state.settings}
          players={state.players}
          categoryCount={state.selectedCategoryIds.length}
          install={install}
          origin={state.settingsOrigin}
          onChange={(s) => dispatch({ type: 'setSettings', settings: s })}
          onEditPlayers={() => navigate({ type: 'openPlayers', origin: 'settings' })}
          onBack={back}
          onStart={() => navigate(begin())}
        />
      )
    }

    case 'handoff': {
      if (!state.round) return null
      const i = state.cursor
      return (
        <HandoffScreen
          name={state.players[i]}
          index={i}
          total={state.players.length}
          variant="reveal"
          onContinue={() => navigate({ type: 'goto', phase: 'reveal' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'reveal': {
      if (!state.round) return null
      const i = state.cursor
      const isImposter = state.round.imposterIndices.includes(i)
      return (
        <RevealScreen
          playerName={state.players[i]}
          isImposter={isImposter}
          word={state.round.word}
          hint={state.round.hint}
          hintsEnabled={state.settings.hintsEnabled}
          onContinue={() => navigate({ type: 'advanceReveal' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'play': {
      if (!state.round) return null
      return (
        <PlayScreen
          totalSeconds={state.settings.roundSeconds}
          categoryId={state.round.categoryId}
          categoryLabel={state.round.categoryLabel}
          categoryEmoji={state.round.categoryEmoji}
          starterName={state.players[state.round.starterIndex]}
          onFinish={() => navigate({ type: 'finishPlay' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'voteHandoff': {
      if (!state.round) return null
      const i = state.cursor
      return (
        <HandoffScreen
          name={state.players[i]}
          index={i}
          total={state.players.length}
          variant="vote"
          onContinue={() => navigate({ type: 'goto', phase: 'vote' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'vote': {
      if (!state.round) return null
      if (state.settings.voteMode === 'group') {
        return (
          <VoteScreen
            mode="group"
            players={state.players}
            onConfirm={(target) => navigate({ type: 'castGroupVote', target })}
          />
        )
      }
      const i = state.cursor
      return (
        <VoteScreen
          key={i}
          mode="individual"
          voterName={state.players[i]}
          voterIndex={i}
          players={state.players}
          candidateIndices={state.round.tieRevoteAmong ?? state.players.map((_, idx) => idx)}
          onConfirm={(target) => navigate({ type: 'castVote', voter: i, target })}
        />
      )
    }

    case 'result': {
      if (!state.round || !state.resultMostVoted || state.resultMostVoted.length === 0) {
        if (state.round) {
          const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
          return (
            <RoundEndScreen
              winner={state.winner ?? 'imposter'}
              word={state.round.word}
              imposterNames={imposterNames}
              onPlayAgain={() => navigate(begin())}
              onHome={() => navigate({ type: 'reset' }, 'back')}
            />
          )
        }
        return null
      }
      const eliminated = state.resultMostVoted[0]
      const wasImposter = state.round.imposterIndices.includes(eliminated)
      const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
      return (
        <ResultScreen
          eliminatedName={state.players[eliminated]}
          imposterNames={imposterNames}
          wasImposter={wasImposter}
          onContinue={() => {
            if (wasImposter) {
              navigate({ type: 'goto', phase: 'imposterGuess' })
            } else {
              navigate({ type: 'goto', phase: 'roundEnd' })
            }
          }}
        />
      )
    }

    case 'imposterGuess': {
      if (!state.round || !state.resultMostVoted || state.resultMostVoted.length === 0) return null
      const eliminated = state.resultMostVoted[0]
      return (
        <ImposterGuessScreen
          imposterName={state.players[eliminated]}
          words={state.round.categoryWords}
          onGuess={(word) => navigate({ type: 'imposterGuess', word })}
        />
      )
    }

    case 'roundEnd': {
      if (!state.round || !state.winner) return null
      const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
      return (
        <RoundEndScreen
          winner={state.winner}
          word={state.round.word}
          imposterNames={imposterNames}
          onPlayAgain={() => navigate(begin())}
          onHome={() => navigate({ type: 'reset' }, 'back')}
        />
      )
    }

    default:
      return null
  }
  })()

  return (
    <>
      <Backdrop phase={state.phase} />
      {screen}
    </>
  )
}

export default function App() {
  useEffect(() => installGlobalFx(), [])
  return (
    <LocaleProvider>
      <Game />
    </LocaleProvider>
  )
}
