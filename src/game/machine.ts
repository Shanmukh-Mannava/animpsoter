import type { CategoryWord, CustomAiPack, GameState, Round, Settings, Winner } from './types'
import { startRound, tallyVotes } from './round'
import {
  loadCategories,
  loadCustomDecks,
  loadLastPlayed,
  loadPlayers,
  loadSettings,
  recommendedRoundSeconds,
  saveLastPlayed,
  todayISO,
} from './persistence'
import { aiDeckCategoryId, isAiDeckCategory } from '../i18n/locales'

type Action =
  | { type: 'goto'; phase: GameState['phase'] }
  | { type: 'openPlayers'; origin: 'home' | 'settings' }
  | { type: 'openSettings'; origin: 'home' | 'categories'; unlockApi?: boolean }
  | { type: 'addPlayer'; name: string }
  | { type: 'removePlayer'; index: number }
  | { type: 'toggleCategory'; id: string }
  | { type: 'addCustomDeck'; deck: CustomAiPack }
  | { type: 'removeCustomDeck'; id: string }
  | { type: 'addCustomWord'; id: string; word: string; hint: string }
  | { type: 'removeCustomWord'; id: string; index: number }
  | { type: 'setSettings'; settings: Settings }
  | { type: 'startRound'; words: Record<string, CategoryWord[]>; useCustomAi?: boolean }
  | { type: 'advanceReveal' }
  | { type: 'finishPlay' }
  | { type: 'castVote'; voter: number; target: number }
  | { type: 'castGroupVote'; target: number }
  | { type: 'imposterGuess'; word: string }
  | { type: 'reset' }
  | { type: 'abortRound' }

export type { Action }

function clampImposterCount(count: number, playerCount: number): number {
  if (playerCount < 3) return 1
  return Math.max(1, Math.min(count, playerCount - 1))
}

function clampSettings(settings: Settings, playerCount: number): Settings {
  return {
    ...settings,
    imposterCount: clampImposterCount(settings.imposterCount, playerCount),
    roundSeconds: settings.roundSecondsCustom
      ? settings.roundSeconds
      : recommendedRoundSeconds(playerCount),
  }
}

export function initialState(): GameState {
  const players = loadPlayers()
  const customDecks = loadCustomDecks()
  const selectedCategoryIds = loadCategories().filter(
    (id) => !isAiDeckCategory(id) || customDecks.some((d) => aiDeckCategoryId(d.id) === id),
  )
  return {
    phase: 'home',
    players,
    selectedCategoryIds,
    customDecks,
    settings: clampSettings(loadSettings(), players.length),
    cursor: 0,
    round: null,
    resultMostVoted: null,
    winner: null,
    lastPlayed: loadLastPlayed(),
    playersOrigin: 'home',
    settingsOrigin: 'home',
    showApiSettings: false,
  }
}

export function arePlayersStale(state: Pick<GameState, 'players' | 'lastPlayed'>): boolean {
  if (state.players.length < 3) return true
  if (!state.lastPlayed) return true
  return state.lastPlayed !== todayISO()
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'goto':
      return { ...state, phase: action.phase, showApiSettings: false }

    case 'openPlayers':
      return { ...state, phase: 'players', playersOrigin: action.origin }

    case 'openSettings':
      return {
        ...state,
        phase: 'settings',
        settingsOrigin: action.origin,
        showApiSettings: Boolean(action.unlockApi),
      }

    case 'addPlayer': {
      const trimmed = action.name.trim()
      if (!trimmed) return state
      if (state.players.includes(trimmed)) return state
      const players = [...state.players, trimmed]
      return { ...state, players, settings: clampSettings(state.settings, players.length) }
    }

    case 'removePlayer': {
      const players = state.players.filter((_, i) => i !== action.index)
      return { ...state, players, settings: clampSettings(state.settings, players.length) }
    }

    case 'toggleCategory': {
      if (isAiDeckCategory(action.id) && !state.customDecks.some((d) => aiDeckCategoryId(d.id) === action.id)) return state
      const has = state.selectedCategoryIds.includes(action.id)
      const next = has
        ? state.selectedCategoryIds.filter((i) => i !== action.id)
        : [...state.selectedCategoryIds, action.id]
      return { ...state, selectedCategoryIds: next }
    }

    case 'addCustomDeck': {
      const customDecks = [...state.customDecks, action.deck].slice(-12)
      return {
        ...state,
        customDecks,
        selectedCategoryIds: Array.from(new Set([...state.selectedCategoryIds, aiDeckCategoryId(action.deck.id)])),
      }
    }

    case 'removeCustomDeck':
      return {
        ...state,
        customDecks: state.customDecks.filter((d) => d.id !== action.id),
        selectedCategoryIds: state.selectedCategoryIds.filter((id) => id !== aiDeckCategoryId(action.id)),
      }

    case 'addCustomWord': {
      const word = action.word.trim()
      if (!word) return state
      return {
        ...state,
        customDecks: state.customDecks.map((d) =>
          d.id !== action.id || d.words.some((w) => w.word.toLowerCase() === word.toLowerCase())
            ? d
            : { ...d, words: [...d.words, { word, hint: action.hint.trim() || 'Anime' }] },
        ),
      }
    }

    case 'removeCustomWord':
      return {
        ...state,
        customDecks: state.customDecks.map((d) =>
          d.id !== action.id || d.words.length <= 1
            ? d
            : { ...d, words: d.words.filter((_, i) => i !== action.index) },
        ),
      }

    case 'setSettings':
      return { ...state, settings: clampSettings(action.settings, state.players.length) }

    case 'startRound': {
      const round = startRound(
        state.players,
        state.selectedCategoryIds,
        action.words,
        state.settings,
        action.useCustomAi === false ? null : state.customDecks,
      )
      if (!round) return state
      const today = todayISO()
      saveLastPlayed(today)
      return {
        ...state,
        round,
        phase: 'handoff',
        cursor: 0,
        resultMostVoted: null,
        winner: null,
        lastPlayed: today,
        showApiSettings: false,
      }
    }

    case 'advanceReveal': {
      if (!state.round) return state
      const nextCursor = state.cursor + 1
      if (nextCursor >= state.players.length) {
        return { ...state, phase: 'play', cursor: 0 }
      }
      return { ...state, phase: 'handoff', cursor: nextCursor }
    }

    case 'finishPlay':
      if (state.settings.voteMode === 'group') {
        return { ...state, phase: 'vote', cursor: 0 }
      }
      return { ...state, phase: 'voteHandoff', cursor: 0 }

    case 'castVote': {
      if (!state.round) return state
      if (action.voter !== state.cursor) return state
      if (state.round.votes[action.voter] !== null) return state
      const candidates = state.round.tieRevoteAmong ?? state.players.map((_, i) => i)
      if (action.target === action.voter) return state
      if (!candidates.includes(action.target)) return state
      const votes = state.round.votes.slice()
      votes[action.voter] = action.target
      const nextVoter = action.voter + 1
      const round: Round = { ...state.round, votes }

      if (nextVoter < state.players.length) {
        return { ...state, round, phase: 'voteHandoff', cursor: nextVoter }
      }

      const top = tallyVotes(round.votes, round.tieRevoteAmong)

      if (top.length === 0) {
        return { ...state, round, resultMostVoted: [], winner: 'imposter', phase: 'result' }
      }

      if (top.length > 1) {
        if (round.tieRevoteAmong) {
          return { ...state, round, resultMostVoted: top, winner: 'imposter', phase: 'result' }
        }
        return {
          ...state,
          round: { ...round, tieRevoteAmong: top, votes: round.votes.map(() => null) },
          phase: 'voteHandoff',
          cursor: 0,
        }
      }

      const eliminated = top[0]
      const isImposter = round.imposterIndices.includes(eliminated)
      const winner: Winner | null = isImposter ? null : 'imposter'
      return { ...state, round, resultMostVoted: top, winner, phase: 'result' }
    }

    case 'castGroupVote': {
      if (!state.round) return state
      if (action.target < 0 || action.target >= state.players.length) return state
      const isImposter = state.round.imposterIndices.includes(action.target)
      const winner: Winner | null = isImposter ? null : 'imposter'
      return {
        ...state,
        resultMostVoted: [action.target],
        winner,
        phase: 'result',
      }
    }

    case 'imposterGuess': {
      if (!state.round) return state
      const correct = action.word.toLocaleLowerCase() === state.round.word.toLocaleLowerCase()
      return { ...state, winner: correct ? 'imposter' : 'crew', phase: 'roundEnd' }
    }

    case 'reset':
      return {
        ...state,
        phase: 'home',
        round: null,
        resultMostVoted: null,
        winner: null,
        cursor: 0,
        showApiSettings: false,
      }

    case 'abortRound':
      return {
        ...state,
        phase: 'settings',
        settingsOrigin: 'categories',
        round: null,
        resultMostVoted: null,
        winner: null,
        cursor: 0,
        showApiSettings: false,
      }

    default:
      return state
  }
}
