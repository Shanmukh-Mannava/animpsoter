import type { CategoryWord, Locale } from '../game/types'

export type CategoryMeta = { name: string; description: string; emoji: string }

export type LocaleBundle = {
  ui: Record<string, string>
  categories: Record<string, CategoryMeta>
  words: Record<string, CategoryWord[]>
}

export const AVAILABLE_LOCALES: { code: Locale; label: string }[] = [
  { code: 'en', label: 'English' },
]

export const CATEGORY_IDS = [
  'shonen',
  'seinen',
  'isekai',
  'romance',
  'sports',
  'ghibli_movies',
  'characters',
  'powers_items',
] as const

/** Legacy single-deck id, migrated to `ai:legacy`. */
export const AI_CUSTOM_CATEGORY_ID = 'ai_custom'
export const AI_DECK_PREFIX = 'ai:'
export const aiDeckCategoryId = (deckId: string) => `${AI_DECK_PREFIX}${deckId}`
export const isAiDeckCategory = (id: string) => id.startsWith(AI_DECK_PREFIX)

export async function loadLocaleBundle(locale: Locale): Promise<LocaleBundle> {
  const ui = (await import(`../locales/${locale}/ui.json`)).default as Record<string, string>
  const categories = (await import(`../locales/${locale}/categories.json`)).default as Record<string, CategoryMeta>
  const wordEntries = await Promise.all(
    CATEGORY_IDS.map(async (id) => {
      const list = (await import(`../locales/${locale}/words/${id}.json`)).default as CategoryWord[]
      return [id, list] as const
    }),
  )
  return { ui, categories, words: Object.fromEntries(wordEntries) }
}

export function detectLocale(): Locale {
  return 'en'
}
