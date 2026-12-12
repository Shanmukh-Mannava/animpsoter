import type { CategoryWord } from '../game/types'

export const GEMINI_FREE_MODELS = [
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Best quality, Free tier)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Fast & high RPM, Free tier)' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Ultra-fast, Free tier)' },
] as const

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash'

export async function generateAnimeDeckWithGemini(
  apiKey: string,
  topic: string,
  model: string = DEFAULT_GEMINI_MODEL,
  count: number = 24,
): Promise<CategoryWord[]> {
  const cleanKey = apiKey.trim()
  if (!cleanKey) {
    throw new Error('Missing Gemini API key. Add your free AI Studio key in Settings.')
  }

  const cleanTopic = topic.trim() || 'Popular Anime & Manga'
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`

  const prompt = [
    `Generate ${count} distinct anime-related secret words/titles/characters/terms for the social deduction party game "Imposter".`,
    `Theme / Focus: "${cleanTopic}".`,
    `Strict rules:`,
    `1. Every item MUST be strictly about Japanese anime, manga, anime characters, anime studios, or anime powers/lore.`,
    `2. Each item needs a "word" (the secret anime term) and a "hint" (a subtle 2-to-5-word clue for the Imposter that relates to the vibe/genre without giving away the exact name).`,
    `3. Avoid duplicates and keep names recognizable to anime fans.`,
    `Return ONLY a JSON array of objects with "word" and "hint" string keys.`,
  ].join('\n')

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 25000)
  let response: Response
  try {
    response = await fetch(endpoint, {
      signal: ctrl.signal,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': cleanKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.85,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              word: { type: 'STRING' },
              hint: { type: 'STRING' },
            },
            required: ['word', 'hint'],
          },
        },
      },
    }),
  })
  } catch (err) {
    throw new Error(
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Gemini took too long. Check your connection and try again.'
        : 'Could not reach Gemini. Check your connection and try again.',
    )
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      throw new Error('Invalid Gemini API key or unsupported request. Double-check your Google AI Studio key.')
    }
    if (response.status === 429) {
      throw new Error('Gemini Free Tier rate limit reached (RPM/RPD). Wait a few seconds or switch to Flash-Lite in Settings.')
    }
    throw new Error(`Gemini API error (${response.status}). Try again in a moment.`)
  }

  const data = await response.json()
  const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try another anime prompt.')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    const match = rawText.match(/\[[\s\S]*\]/)
    if (!match) throw new Error('Could not parse Gemini response as a word list.')
    parsed = JSON.parse(match[0])
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected Gemini response format.')
  }

  const seen = new Set<string>()
  const cleaned: CategoryWord[] = []
  for (const item of parsed) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as CategoryWord).word === 'string' &&
      typeof (item as CategoryWord).hint === 'string'
    ) {
      const w = (item as CategoryWord).word.trim()
      const h = (item as CategoryWord).hint.trim()
      if (w && h && !seen.has(w.toLowerCase())) {
        seen.add(w.toLowerCase())
        cleaned.push({ word: w, hint: h })
      }
    }
  }

  if (cleaned.length < 4) {
    throw new Error('Not enough valid anime words were generated. Try a broader anime topic.')
  }

  return cleaned
}
