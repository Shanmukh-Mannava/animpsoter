export type Locale = 'en'

export type VoteMode = 'individual' | 'group'

export type Settings = {
  imposterCount: number
  /** Pick the number of imposters at random each round, so nobody knows it. */
  randomImposters: boolean
  roundSeconds: number
  roundSecondsCustom: boolean
  hintsEnabled: boolean
  voteMode: VoteMode
  /** Optional user-provided Gemini API key (stored in localStorage only). */
  geminiApiKey: string
  /** Preferred free-tier Gemini model ID. */
  geminiModel: string
}

export type CategoryWord = { word: string; hint: string }

export type CustomAiPack = {
  id: string
  topic: string
  words: CategoryWord[]
  createdAt: string
}

export type Round = {
  categoryId: string
  categoryLabel?: string
  categoryEmoji?: string
  categoryWords: CategoryWord[]
  word: string
  hint: string
  imposterIndices: number[]
  starterIndex: number
  votes: (number | null)[]
  tieRevoteAmong: number[] | null
}

export type Phase =
  | 'home'
  | 'players'
  | 'categories'
  | 'settings'
  | 'handoff'
  | 'reveal'
  | 'play'
  | 'voteHandoff'
  | 'vote'
  | 'result'
  | 'imposterGuess'
  | 'roundEnd'

export type Winner = 'crew' | 'imposter'

export type GameState = {
  phase: Phase
  players: string[]
  selectedCategoryIds: string[]
  customDecks: CustomAiPack[]
  settings: Settings
  cursor: number
  round: Round | null
  resultMostVoted: number[] | null
  winner: Winner | null
  lastPlayed: string | null
  playersOrigin: 'home' | 'settings'
  settingsOrigin: 'home' | 'categories'
  /** Strictly true ONLY when opened via the secret "senpai" command. */
  showApiSettings: boolean
}
