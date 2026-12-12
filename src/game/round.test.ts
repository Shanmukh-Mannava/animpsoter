import { afterEach, describe, expect, it, vi } from 'vitest'
import { startRound, tallyVotes } from './round'
import type { CategoryWord, Settings } from './types'
import { aiDeckCategoryId } from '../i18n/locales'

const SETTINGS: Settings = {
  imposterCount: 1,
  randomImposters: false,
  roundSeconds: 120,
  roundSecondsCustom: true,
  hintsEnabled: true,
  voteMode: 'individual',
  geminiApiKey: '',
  geminiModel: 'gemini-3.8-flash',
}

const SAMPLE_WORDS: Record<string, CategoryWord[]> = {
  shonen: [
    { word: 'Naruto', hint: 'Hidden village ninja' },
    { word: 'One Piece', hint: 'Grand Line pirates' },
  ],
  seinen: [
    { word: 'Death Note', hint: 'Shinigami notebook' },
  ],
  empty: [],
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('tallyVotes', () => {
  it('returns empty array when no votes were cast', () => {
    expect(tallyVotes([null, null, null], null)).toEqual([])
  })

  it('returns the single most-voted index', () => {
    expect(tallyVotes([1, 1, 0, 1], null)).toEqual([1])
  })

  it('returns all tied indices when multiple share the max', () => {
    expect(tallyVotes([1, 0, 1, 0], null)).toEqual([0, 1])
  })

  it('ignores null votes', () => {
    expect(tallyVotes([null, 2, null, 2, 0], null)).toEqual([2])
  })

  it('respects restrictTo and ignores votes outside it', () => {
    expect(tallyVotes([0, 0, 1, 2], [1, 2])).toEqual([1, 2])
  })
})

describe('startRound', () => {
  it('returns null when no selected category has any words', () => {
    expect(startRound(['A', 'B', 'C'], ['empty'], SAMPLE_WORDS, SETTINGS)).toBeNull()
  })

  it('only picks from categories that actually have words', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const r = startRound(['A', 'B', 'C'], ['empty', 'seinen'], SAMPLE_WORDS, SETTINGS)
    expect(r).not.toBeNull()
    expect(r!.categoryId).toBe('seinen')
    expect(r!.word).toBe('Death Note')
  })

  it('supports custom AI-generated anime decks', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const customPack = {
      id: 'm1',
      topic: '90s Mecha',
      words: [{ word: 'Gundam Wing', hint: 'Space colony mobile suits' }],
      createdAt: '2026-12-09',
    }
    const r = startRound(['A', 'B', 'C'], [aiDeckCategoryId('m1')], SAMPLE_WORDS, SETTINGS, [customPack])!
    expect(r.categoryId).toBe(aiDeckCategoryId('m1'))
    expect(r.categoryLabel).toBe('AI: 90s Mecha')
    expect(r.word).toBe('Gundam Wing')
  })
})

describe('random imposters', () => {
  it('ranges from 1 up to everyone', () => {
    const players = ['A', 'B', 'C', 'D', 'E', 'F']
    const seen = new Set<number>()
    for (let i = 0; i < 200; i++) {
      const r = startRound(players, ['seinen'], SAMPLE_WORDS, { ...SETTINGS, randomImposters: true })!
      expect(r.imposterIndices.length).toBeGreaterThanOrEqual(1)
      expect(r.imposterIndices.length).toBeLessThanOrEqual(6)
      seen.add(r.imposterIndices.length)
    }
    expect(seen.size).toBeGreaterThan(3)
    expect(seen.has(6)).toBe(true)
  })
})
