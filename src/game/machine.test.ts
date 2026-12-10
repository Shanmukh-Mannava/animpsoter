import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { initialState, reducer } from './machine'

const WORDS = {
  shonen: [
    { word: 'Naruto', hint: 'Hidden village ninja' },
    { word: 'Bleach', hint: 'Soul Reapers' },
  ],
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Anime Imposter state machine', () => {
  it('plays through setup, reveal, group vote, imposter guess, and round end', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    let s = initialState()
    s = reducer(s, { type: 'addPlayer', name: 'Luffy' })
    s = reducer(s, { type: 'addPlayer', name: 'Zoro' })
    s = reducer(s, { type: 'addPlayer', name: 'Nami' })
    s = reducer(s, { type: 'toggleCategory', id: 'shonen' })
    s = reducer(s, { type: 'startRound', words: WORDS })

    expect(s.phase).toBe('handoff')
    expect(s.round?.word).toBe('Naruto')

    s = reducer(s, { type: 'advanceReveal' })
    s = reducer(s, { type: 'advanceReveal' })
    s = reducer(s, { type: 'advanceReveal' })
    expect(s.phase).toBe('play')

    s = reducer(s, { type: 'finishPlay' })
    expect(s.phase).toBe('vote')

    const imposterIdx = s.round!.imposterIndices[0]
    s = reducer(s, { type: 'castGroupVote', target: imposterIdx })
    expect(s.phase).toBe('result')
    expect(s.winner).toBeNull()

    s = reducer(s, { type: 'imposterGuess', word: 'naruto' })
    expect(s.phase).toBe('roundEnd')
    expect(s.winner).toBe('imposter')
  })
})
