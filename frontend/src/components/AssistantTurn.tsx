import type { Turn } from '@/lib/types'
import { useTranslations } from 'use-intl'
import { MatchCard } from './MatchCard'

function Dots() {
  const t = useTranslations('error')
  return (
    <span role="status" aria-live="polite" className="inline-flex h-3.5 items-center gap-1">
      <span className="sr-only">{t('loadingAnnouncement')}</span>
      <span
        aria-hidden="true"
        className="motion-safe:animate-dot h-1.5 w-1.5 rounded-full bg-ink-muted"
      />
      <span
        aria-hidden="true"
        className="motion-safe:animate-dot-2 h-1.5 w-1.5 rounded-full bg-ink-muted"
      />
      <span
        aria-hidden="true"
        className="motion-safe:animate-dot-3 h-1.5 w-1.5 rounded-full bg-ink-muted"
      />
    </span>
  )
}

export function AssistantTurn({ turn }: { turn: Turn }) {
  const tInspector = useTranslations('inspector')
  const tMatch = useTranslations('match')
  const tError = useTranslations('error')

  if (turn.loading) {
    return (
      <div className="motion-safe:animate-rise">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <Dots />
        </div>
      </div>
    )
  }

  if (turn.error) {
    return (
      <div className="motion-safe:animate-rise">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span role="alert">
            <span className="sr-only">{tError('errorAnnouncement')}</span>
            <span className="text-sm text-danger">
              {turn.error.status === 0
                ? tError('network')
                : tError('server', { status: turn.error.status })}
            </span>
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="motion-safe:animate-rise">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="mb-5 max-w-prose font-serif text-xl leading-relaxed font-normal">
          {turn.content}
        </div>
      </div>

      {turn.matches && turn.matches.length > 0 && (
        <div className="px-6 sm:px-10">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {turn.matches.map(m => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </div>
      )}

      {turn.structured_calls && turn.structured_calls.length > 0 && (
        <div className="mx-auto mt-5 max-w-6xl px-6 sm:px-10">
          <div className="rounded-lg border border-brand-soft bg-brand/5 px-3 py-2.5 font-mono text-xs whitespace-pre-wrap text-brand-ink">
            {tInspector('title')}
            {'\n'}
            {JSON.stringify(turn.structured_calls, null, 2)}
          </div>
        </div>
      )}
      <span className="sr-only">
        {turn.matches && turn.matches.length > 0
          ? tMatch('matchesFound', { count: turn.matches.length })
          : ''}
      </span>
    </div>
  )
}
