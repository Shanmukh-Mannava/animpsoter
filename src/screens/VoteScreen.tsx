import { useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { PickList } from '../components/PickList'
import { useT } from '../i18n/LocaleProvider'

type Props =
  | {
      mode: 'individual'
      voterName: string
      voterIndex: number
      players: string[]
      candidateIndices: number[]
      onConfirm: (target: number) => void
    }
  | {
      mode: 'group'
      players: string[]
      onConfirm: (target: number) => void
    }

/** One screen for both voting styles: each player votes in turn, or the group votes once. */
export function VoteScreen(props: Props) {
  const t = useT()
  const { players, onConfirm } = props
  const individual = props.mode === 'individual'

  const options = individual
    ? props.candidateIndices.filter((i) => i !== props.voterIndex).map((i) => ({ value: i, label: players[i] }))
    : players.map((label, value) => ({ value, label }))

  // A tie sends everyone back to vote among the tied players only.
  const isRevote = individual && props.candidateIndices.length < players.length
  const [selected, setSelected] = useState<number | null>(options.length === 1 ? options[0].value : null)

  const prompt = individual ? (isRevote ? t('vote.revotePrompt') : t('vote.prompt')) : t('groupVote.prompt')

  return (
    <Screen
      footer={
        <Button disabled={selected === null} onClick={() => selected !== null && onConfirm(selected)}>
          {individual ? t('vote.confirm') : t('groupVote.confirm')}
        </Button>
      }
    >
      <div data-intro className="pt-4 pb-4">
        <p className={`eyebrow ${isRevote ? 'text-accent' : ''}`}>
          {isRevote ? t('vote.revote') : individual ? t('vote.youAre') : t('groupVote.title')}
        </p>
        {individual && <h1 className="font-display text-3xl leading-tight mt-1 break-words">{props.voterName}</h1>}
        <p className="text-muted mt-2 text-sm leading-relaxed max-w-xs">{prompt}</p>
      </div>

      <PickList label={prompt} options={options} selected={selected} onSelect={setSelected} />
    </Screen>
  )
}
