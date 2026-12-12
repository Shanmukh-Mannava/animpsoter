import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { Check } from '../components/PickList'
import { ScreenHeader } from '../components/ScreenHeader'
import { useLocale, useT } from '../i18n/LocaleProvider'
import { CATEGORY_IDS, aiDeckCategoryId, isAiDeckCategory } from '../i18n/locales'
import type { CustomAiPack } from '../game/types'
import { generateAnimeDeckWithGemini } from '../lib/gemini'
import { todayISO } from '../game/persistence'
import { LEVELS, filterByLevel } from '../game/difficulty'
import type { Level } from '../game/difficulty'

type Props = {
  selected: string[]
  customDecks: CustomAiPack[]
  geminiApiKey: string
  geminiModel: string
  level: Level
  onLevel: (l: Level) => void
  onToggle: (id: string) => void
  onSelectMany: (ids: string[]) => void
  onAddDeck: (deck: CustomAiPack) => void
  onRemoveDeck: (id: string) => void
  onAddWord: (id: string, word: string, hint: string) => void
  onRemoveWord: (id: string, index: number) => void
  onContinue: () => void
  onBack: () => void
}

const PRESET_PROMPTS = [
  '2024–2026 New Gen Hits',
  'Studio Ghibli & Makoto Shinkai',
  '90s Classic Anime',
  'Iconic Anime Villains',
]

export function CategoriesScreen({
  selected,
  customDecks,
  geminiApiKey,
  geminiModel,
  level,
  onLevel,
  onToggle,
  onSelectMany,
  onAddDeck,
  onRemoveDeck,
  onAddWord,
  onRemoveWord,
  onContinue,
  onBack,
}: Props) {
  const t = useT()
  const { bundle } = useLocale()
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const advanced = level === 'advanced'
  const hasKey = advanced && geminiApiKey.trim().length > 0
  const eligible = selected.filter((id) => advanced || !isAiDeckCategory(id)).length
  const words = bundle ? filterByLevel(bundle.words, level) : {}
  const allIds: string[] = [...CATEGORY_IDS, ...customDecks.map((d) => aiDeckCategoryId(d.id))]
  const allSelected = allIds.every((id) => selected.includes(id))

  const handleGenerate = async (customTopic?: string) => {
    const query = (customTopic ?? topic).trim()
    if (!query || loading) return
    setLoading(true)
    setError(null)
    try {
      const words = await generateAnimeDeckWithGemini(geminiApiKey, query, geminiModel, 24)
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
      onAddDeck({ id, topic: query, words, createdAt: todayISO() })
      setTopic('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate anime deck.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen
      footer={
        <Button onClick={onContinue} disabled={eligible < 1 || loading}>
          <span className="flex items-center justify-between w-full">
            <span>{t('categories.continue')}</span>
            <span key={eligible} className="pop text-sm font-medium opacity-60">{loading ? 'Generating…' : t('categories.countSuffix', { count: eligible })}</span>
          </span>
        </Button>
      }
    >
      <ScreenHeader
        title={t('categories.title')}
        onBack={onBack}
        right={
          <button type="button" onClick={() => onSelectMany(allSelected ? [] : allIds)} className="text-sm font-semibold text-accent active:opacity-70">
            {allSelected ? t('categories.clearAll') : t('categories.selectAll')}
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-2 mb-3" role="radiogroup" aria-label="Difficulty">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={level === l.id}
            onClick={() => onLevel(l.id)}
            className={`panel px-2 py-2.5 text-center ${level === l.id ? 'panel-on' : ''}`}
          >
            <div className="font-bold text-sm">{l.label}</div>
            <div className="text-[0.6875rem] text-muted leading-tight mt-0.5">{l.blurb}</div>
          </button>
        ))}
      </div>

      <div className="stagger flex-1 scroll-y space-y-2.5 pb-2 pr-1">
        {hasKey && (
          <form
            onSubmit={(e) => { e.preventDefault(); handleGenerate() }}
            className={`ai-box p-4 space-y-3 ${loading ? 'ai-box--busy' : ''}`}
          >
            <div>
              <div className="font-semibold flex items-center gap-2">
                <span className="ai-tag">AI</span>
                {t('aiDeck.title')}
              </div>
              <div className="text-xs text-muted mt-0.5 leading-snug">{t('aiDeck.subtitle')}</div>
            </div>
            <div className="flex gap-2">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t('aiDeck.placeholder')}
                disabled={loading}
                maxLength={60}
                className="field ai-field flex-1 min-w-0 h-10 px-3.5 text-sm"
              />
              <button type="submit" disabled={!topic.trim() || loading} className="btn btn-ai btn-sm !w-auto shrink-0">
                {loading ? t('aiDeck.generating') : t('aiDeck.generate')}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_PROMPTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={loading}
                  onClick={() => { setTopic(preset); handleGenerate(preset) }}
                  className="ai-chip"
                >
                  {preset}
                </button>
              ))}
            </div>
            {error && <p className="text-xs text-bad">{error}</p>}
            {loading && <div className="ai-bar" aria-hidden />}
          </form>
        )}

        {advanced &&
          customDecks.map((deck) => (
            <AiDeck
              key={deck.id}
              deck={deck}
              on={selected.includes(aiDeckCategoryId(deck.id))}
              onToggle={() => onToggle(aiDeckCategoryId(deck.id))}
              onRemoveDeck={() => onRemoveDeck(deck.id)}
              onAddWord={(word, hint) => onAddWord(deck.id, word, hint)}
              onRemoveWord={(i) => onRemoveWord(deck.id, i)}
            />
          ))}

        {CATEGORY_IDS.map((id) => {
          const meta = bundle?.categories[id]
          if (!meta) return null
          return (
            <DeckRow
              key={id}
              on={selected.includes(id)}
              onClick={() => onToggle(id)}
              icon={<span className="text-2xl leading-none">{meta.emoji}</span>}
              name={meta.name}
              description={meta.description}
              count={words[id]?.length}
            />
          )
        })}
      </div>
    </Screen>
  )
}

function DeckRow({
  on,
  onClick,
  icon,
  name,
  description,
  count,
}: {
  on: boolean
  onClick: () => void
  icon: React.ReactNode
  name: string
  description: string
  count?: number
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={onClick}
      className={`panel w-full text-left px-3.5 py-3.5 flex items-center gap-3.5 ${on ? 'panel-on' : ''}`}
    >
      <div className="w-8 flex items-center justify-center shrink-0" aria-hidden>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-bold truncate">{name}</span>
          {count !== undefined && <span className="text-xs text-muted tabular-nums">{count}</span>}
        </div>
        <div className="text-sm text-muted mt-0.5 leading-snug">{description}</div>
      </div>
      <Check on={on} />
    </button>
  )
}

function AiDeck({
  deck,
  on,
  onToggle,
  onRemoveDeck,
  onAddWord,
  onRemoveWord,
}: {
  deck: CustomAiPack
  on: boolean
  onToggle: () => void
  onRemoveDeck: () => void
  onAddWord: (word: string, hint: string) => void
  onRemoveWord: (index: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [word, setWord] = useState('')
  const [hint, setHint] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const add = () => {
    if (!word.trim()) return
    onAddWord(word, hint)
    setWord('')
    setHint('')
  }

  return (
    <div className="space-y-1.5">
      <DeckRow
        on={on}
        onClick={onToggle}
        icon={<span className="font-display text-sm text-accent">AI</span>}
        name={deck.topic}
        description={`${deck.words.length} words`}
        count={undefined}
      />
      <div className="flex gap-4 px-1">
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-xs font-semibold text-accent active:opacity-70">
          {open ? 'Close' : '+ Add word / Edit'}
        </button>
        <button
          type="button"
          onClick={() => (confirmDelete ? onRemoveDeck() : setConfirmDelete(true))}
          onBlur={() => setConfirmDelete(false)}
          className="text-xs font-semibold text-muted active:opacity-70"
        >
          {confirmDelete ? 'Tap again to delete' : 'Delete deck'}
        </button>
      </div>
      {open && (
        <div className="panel p-3 space-y-2.5">
          <form onSubmit={(e) => { e.preventDefault(); add() }} className="space-y-2">
            <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Word (e.g. Kill la Kill)" maxLength={50} className="field w-full h-10 px-3.5 text-sm" />
            <div className="flex gap-2">
              <input value={hint} onChange={(e) => setHint(e.target.value)} placeholder="Hint (optional)" maxLength={40} className="field flex-1 min-w-0 h-10 px-3.5 text-sm" />
              <button type="submit" disabled={!word.trim()} className="btn btn-primary btn-sm !w-auto shrink-0">Add</button>
            </div>
          </form>
          <ul className="max-h-44 scroll-y space-y-1">
            {deck.words.map((w, i) => (
              <li key={`${w.word}-${i}`} className="flex items-center gap-2 text-sm">
                <span className="flex-1 min-w-0 truncate">{w.word}</span>
                <span className="text-xs text-muted truncate max-w-[40%]">{w.hint}</span>
                <button type="button" aria-label={`Remove ${w.word}`} disabled={deck.words.length <= 1} onClick={() => onRemoveWord(i)} className="text-muted px-1 active:text-bad disabled:opacity-30">✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
