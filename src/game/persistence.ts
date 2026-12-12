import type { CustomAiPack, Locale, Settings } from './types'
import { AI_CUSTOM_CATEGORY_ID, CATEGORY_IDS, aiDeckCategoryId, isAiDeckCategory } from '../i18n/locales'
import { DEFAULT_GEMINI_MODEL } from '../lib/gemini'

const KEYS = {
  players: 'imposter:players',
  categories: 'imposter:categories',
  customAiPack: 'imposter:customAiPack',
  customDecks: 'imposter:customDecks',
  settings: 'imposter:settings',
  locale: 'imposter:locale',
  lastPlayed: 'imposter:lastPlayed',
} as const

export function todayISO(now: Date = new Date()): string {
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export const RECOMMENDED_SECONDS_PER_PLAYER = 30
const ROUND_TIME_MIN = 30
const ROUND_TIME_MAX = 600

export function recommendedRoundSeconds(playerCount: number): number {
  const raw = Math.max(0, playerCount) * RECOMMENDED_SECONDS_PER_PLAYER
  return Math.max(ROUND_TIME_MIN, Math.min(ROUND_TIME_MAX, raw))
}

export const DEFAULT_SETTINGS: Settings = {
  imposterCount: 1,
  randomImposters: false,
  roundSeconds: recommendedRoundSeconds(0),
  roundSecondsCustom: false,
  hintsEnabled: true,
  voteMode: 'group',
  geminiApiKey: '',
  geminiModel: DEFAULT_GEMINI_MODEL,
}

function safeGet(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return undefined
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}

function safeSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota / private mode */
  }
}

export function loadPlayers(): string[] {
  const v = safeGet(KEYS.players)
  if (!Array.isArray(v)) return []
  return v.filter((s): s is string => typeof s === 'string')
}
export function savePlayers(players: string[]) { safeSet(KEYS.players, players) }

const KNOWN_CATEGORIES = new Set<string>(CATEGORY_IDS)

export function loadCategories(): string[] {
  const v = safeGet(KEYS.categories)
  if (!Array.isArray(v)) return []
  return v
    .map((s) => (s === AI_CUSTOM_CATEGORY_ID ? aiDeckCategoryId('legacy') : s))
    .filter((s): s is string => typeof s === 'string' && (KNOWN_CATEGORIES.has(s) || isAiDeckCategory(s)))
}
export function saveCategories(ids: string[]) { safeSet(KEYS.categories, ids) }

function cleanDeck(raw: unknown, fallbackId: string): CustomAiPack | null {
  const v = raw as Partial<CustomAiPack> | undefined
  if (!v || typeof v !== 'object') return null
  if (typeof v.topic !== 'string' || !Array.isArray(v.words)) return null
  const words = v.words.filter(
    (w): w is { word: string; hint: string } =>
      Boolean(w) && typeof w === 'object' && typeof w.word === 'string' && typeof w.hint === 'string',
  )
  if (words.length === 0) return null
  return {
    id: typeof v.id === 'string' && v.id ? v.id : fallbackId,
    topic: v.topic,
    words,
    createdAt: typeof v.createdAt === 'string' ? v.createdAt : todayISO(),
  }
}

/** All saved AI decks. Migrates the old single-deck key on first read. */
export function loadCustomDecks(): CustomAiPack[] {
  const v = safeGet(KEYS.customDecks)
  if (Array.isArray(v)) {
    return v.map((d, i) => cleanDeck(d, `d${i}`)).filter((d): d is CustomAiPack => d !== null)
  }
  const old = cleanDeck(safeGet(KEYS.customAiPack), 'legacy')
  return old ? [{ ...old, id: 'legacy' }] : []
}

export function saveCustomDecks(decks: CustomAiPack[]) {
  safeSet(KEYS.customDecks, decks)
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(min, Math.min(max, Math.round(value)))
}

const LEGACY_DEFAULT_ROUND_SECONDS = 180

export function loadSettings(): Settings {
  const v = safeGet(KEYS.settings) as Partial<Settings> | undefined
  const roundSeconds = clampNumber(v?.roundSeconds, DEFAULT_SETTINGS.roundSeconds, ROUND_TIME_MIN, ROUND_TIME_MAX)
  const roundSecondsCustom = typeof v?.roundSecondsCustom === 'boolean'
    ? v.roundSecondsCustom
    : v?.roundSeconds !== undefined && roundSeconds !== LEGACY_DEFAULT_ROUND_SECONDS
  return {
    imposterCount: clampNumber(v?.imposterCount, DEFAULT_SETTINGS.imposterCount, 1, 99),
    randomImposters: v?.randomImposters === true,
    roundSeconds,
    roundSecondsCustom,
    hintsEnabled: typeof v?.hintsEnabled === 'boolean' ? v.hintsEnabled : DEFAULT_SETTINGS.hintsEnabled,
    voteMode: v?.voteMode === 'group' || v?.voteMode === 'individual'
      ? v.voteMode
      : DEFAULT_SETTINGS.voteMode,
    geminiApiKey: typeof v?.geminiApiKey === 'string' ? v.geminiApiKey : '',
    geminiModel: typeof v?.geminiModel === 'string' && v.geminiModel.trim()
      ? v.geminiModel
      : DEFAULT_GEMINI_MODEL,
  }
}
export function saveSettings(s: Settings) { safeSet(KEYS.settings, s) }

export function loadLocale(): Locale | null {
  const v = safeGet(KEYS.locale)
  if (v === 'en') return v
  return null
}
export function saveLocale(locale: Locale) { safeSet(KEYS.locale, locale) }

export function loadLastPlayed(): string | null {
  const v = safeGet(KEYS.lastPlayed)
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  return v
}
export function saveLastPlayed(date: string) { safeSet(KEYS.lastPlayed, date) }
