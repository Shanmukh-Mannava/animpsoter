import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  loadCategories,
  loadCustomAiPack,
  loadLastPlayed,
  loadLocale,
  loadPlayers,
  loadSettings,
  saveCategories,
  saveCustomAiPack,
  saveLastPlayed,
  saveLocale,
  savePlayers,
  saveSettings,
  todayISO,
} from './persistence'
import { AI_CUSTOM_CATEGORY_ID } from '../i18n/locales'

beforeEach(() => {
  localStorage.clear()
})

describe('loadPlayers', () => {
  it('round-trips a saved list', () => {
    savePlayers(['Gojo', 'Geto'])
    expect(loadPlayers()).toEqual(['Gojo', 'Geto'])
  })
})

describe('loadCategories', () => {
  it('keeps only anime category IDs and ai_custom', () => {
    saveCategories(['shonen', 'unknown', 'seinen', AI_CUSTOM_CATEGORY_ID])
    expect(loadCategories()).toEqual(['shonen', 'seinen', AI_CUSTOM_CATEGORY_ID])
  })
})

describe('customAiPack persistence', () => {
  it('round-trips a custom AI anime pack', () => {
    const pack = {
      topic: 'Studio Trigger',
      words: [{ word: 'Kill la Kill', hint: 'Life Fibers' }],
      createdAt: '2026-12-09',
    }
    saveCustomAiPack(pack)
    expect(loadCustomAiPack()).toEqual(pack)
  })
})

describe('loadSettings', () => {
  it('returns defaults including Gemini fields when nothing stored', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('round-trips Gemini API key and model', () => {
    saveSettings({
      ...DEFAULT_SETTINGS,
      geminiApiKey: 'AIzaTestKey123',
      geminiModel: 'gemini-3.5-flash-lite',
    })
    const loaded = loadSettings()
    expect(loaded.geminiApiKey).toBe('AIzaTestKey123')
    expect(loaded.geminiModel).toBe('gemini-3.5-flash-lite')
  })
})

describe('todayISO & locale', () => {
  it('formats dates and round-trips locale', () => {
    expect(todayISO(new Date(2026, 11, 9))).toBe('2026-12-09')
    saveLastPlayed('2026-12-09')
    expect(loadLastPlayed()).toBe('2026-12-09')
    saveLocale('en')
    expect(loadLocale()).toBe('en')
  })
})
