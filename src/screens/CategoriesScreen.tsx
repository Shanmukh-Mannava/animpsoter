import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { Check } from '../components/PickList'
import { ScreenHeader } from '../components/ScreenHeader'
import { useLocale, useT } from '../i18n/LocaleProvider'
import { AI_CUSTOM_CATEGORY_ID, CATEGORY_IDS } from '../i18n/locales'
import type { CustomAiPack } from '../game/types'
import { generateAnimeDeckWithGemini } from '../lib/gemini'
import { todayISO } from '../game/persistence'
import { LEVELS, filterByLevel } from '../game/difficulty'
import type { Level } from '../game/difficulty'

type Props = {
  selected: string[]
  customAiPack: CustomAiPack | null
  geminiApiKey: string
  geminiModel: string
  level: Level
  onLevel: (l: Level) => void
  onToggle: (id: string) => void
  onSelectMany: (ids: string[]) => void
  onSetCustomAiPack: (pack: CustomAiPack | null) => void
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
  customAiPack,
  geminiApiKey,
  geminiModel,
  level,
  onLevel,
  onToggle,
  onSelectMany,
  onSetCustomAiPack,
  onContinue,
  onBack,
}: Props) {
  const t = useT()
  const { bundle } = useLocale()
  const [topic, setTopic] = useState(customAiPack?.topic ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const advanced = level === 'advanced'
  const hasKey = advanced && geminiApiKey.trim().length > 0
  const eligible = selected.filter((id) => advanced || id !== AI_CUSTOM_CATEGORY_ID).length
  const words = bundle ? filterByLevel(bundle.words, level) : {}
  const allIds: string[] = customAiPack ? [...CATEGORY_IDS, AI_CUSTOM_CATEGORY_ID] : [...CATEGORY_IDS]
  const allSelected = allIds.every((id) => selected.includes(id))

  const handleGenerate = async (customTopic?: string) => {
    const query = (customTopic ?? topic).trim()
    if (!query || loading) return
    setLoading(true)
    setError(null)
    try {
      const words = await generateAnimeDeckWithGemini(geminiApiKey, query, geminiModel, 24)
      onSetCustomAiPack({ topic: query, words, createdAt: todayISO() })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate anime deck.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen
      footer={
        <Button onClick={onContinue} disabled={eligible < 1}>
          <span className="flex items-center justify-between w-full">
            <span>{t('categories.continue')}</span>
            <span className="text-sm font-medium opacity-60">{t('categories.countSuffix', { count: eligible })}</span>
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
            className="panel p-4 space-y-3 border-dashed"
          >
            <div>
              <div className="font-semibold">{t('aiDeck.title')}</div>
              <div className="text-xs text-muted mt-0.5 leading-snug">{t('aiDeck.subtitle')}</div>
            </div>
            <div className="flex gap-2">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t('aiDeck.placeholder')}
                disabled={loading}
                maxLength={60}
                className="field flex-1 min-w-0 h-10 px-3.5 text-sm"
              />
              <button type="submit" disabled={!topic.trim() || loading} className="btn btn-primary btn-sm !w-auto shrink-0">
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
                  className="text-xs px-2.5 py-1 rounded-md border-2 border-edge text-muted active:text-paper active:border-accent disabled:opacity-40"
                >
                  {preset}
                </button>
              ))}
            </div>
            {error && <p className="text-xs text-bad">{error}</p>}
          </form>
        )}

        {advanced && customAiPack && (
          <DeckRow
            on={selected.includes(AI_CUSTOM_CATEGORY_ID)}
            onClick={() => onToggle(AI_CUSTOM_CATEGORY_ID)}
            icon={<span className="font-display text-sm text-accent">AI</span>}
            name={t('aiDeck.activeTitle', { topic: customAiPack.topic })}
            description={t('aiDeck.activeDesc', { count: customAiPack.words.length })}
          />
        )}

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
