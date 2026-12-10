import { describe, expect, it } from 'vitest'
import { CATEGORY_IDS, detectLocale } from './locales'

describe('detectLocale', () => {
  it('always returns en for Anime Imposter', () => {
    expect(detectLocale()).toBe('en')
  })

  it('defines strictly the 8 anime categories', () => {
    expect(CATEGORY_IDS).toEqual([
      'shonen',
      'seinen',
      'isekai',
      'romance',
      'sports',
      'ghibli_movies',
      'characters',
      'powers_items',
    ])
  })
})
