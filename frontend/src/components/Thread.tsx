import { useChatStore } from '@/lib/stores/store'
import { useTranslations } from 'use-intl'
import { MessageBubble } from './MessageBubble'
import { AssistantTurn } from './AssistantTurn'

export function Thread() {
  const turns = useChatStore(s => s.turns)
  const t = useTranslations('a11y')

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label={t('threadLabel')}
      className="flex flex-col gap-7 py-8"
    >
      {turns.map(turn =>
        turn.role === 'user' ? (
          <MessageBubble key={turn.id} content={turn.content} />
        ) : (
          <AssistantTurn key={turn.id} turn={turn} />
        )
      )}
    </div>
  )
}
