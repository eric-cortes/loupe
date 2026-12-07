import { useState } from 'react'
import type { Match } from '@/lib/types'
import { cn, type ClassValue } from '@/lib/cn'
import { colorClassFor } from '@/lib/color-class'
import { useChatStore } from '@/lib/stores/store'
import { useTranslations } from 'use-intl'

export function MatchCard({ match }: { match: Match }) {
  const t = useTranslations('match')
  const selectMatch = useChatStore(s => s.selectMatch)
  const selected = useChatStore(s => s.selectedMatch?.id === match.id)
  const [failed, setFailed] = useState(false)
  const label = match.collections?.[0] || match.camera_model || t('untitled')
  const fileName = match.file_path.split('/').pop()

  const pills = [
    match.camera_model,
    match.rating != null ? t('rating', { value: match.rating }) : null,
    match.similarity != null ? t('similarity', { value: match.similarity }) : null,
    ...(match.keywords || []).slice(0, 2),
  ].filter((p): p is string => Boolean(p))

  return (
    <button
      type="button"
      aria-label={t('matchCardLabel', { label })}
      aria-pressed={selected}
      onClick={() => selectMatch(selected ? null : match)}
      className={cn(
        'relative flex aspect-4/5 w-full cursor-pointer flex-col justify-end overflow-hidden rounded-xl p-4 text-left',
        'motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:scale-102',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action',
        selected && 'ring-2 ring-action',
        colorClassFor(match.id) as ClassValue
      )}
    >
      {!failed && (
        <img
          src={`/images/${match.id}/preview?size=thumb`}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent from-40% to-black/75"
      />
      <div className="absolute top-3.5 right-4 left-4 z-10 font-serif text-xl leading-tight font-medium text-white/90">
        {label}
      </div>
      <div className="relative z-10 mb-2 font-mono text-xs break-all text-white/50">{fileName}</div>
      <div className="relative z-10 mb-2 text-xs leading-snug text-white/90">
        {match.caption ? (
          match.caption
        ) : (
          <em className="text-white/55 not-italic">{t('noCaption')}</em>
        )}
      </div>
      <div className="relative z-10 flex flex-wrap gap-1">
        {pills.map((p, i) => (
          <span
            key={i}
            className={cn(
              'rounded-full border px-2 py-0.5 text-xs backdrop-blur-sm',
              i === 1
                ? 'border-action bg-action text-action-fg'
                : 'border-white/20 bg-black/35 text-white/85'
            )}
          >
            {p}
          </span>
        ))}
      </div>
    </button>
  )
}
