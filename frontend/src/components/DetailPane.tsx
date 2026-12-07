import { useState, type ReactNode } from 'react'
import type { Match } from '@/lib/types'
import { colorClassFor } from '@/lib/color-class'
import { useChatStore } from '@/lib/stores/store'
import { useFormatter, useTranslations } from 'use-intl'
import { Button } from './UI'
import { Dialog } from './UI'
import { cn, type ClassValue } from '@/lib/cn'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-1 text-xs uppercase tracking-wider text-ink-muted">{label}</div>
      {children}
    </div>
  )
}

function PreviewImage({ match }: { match: Match }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={cn('mb-5 overflow-hidden rounded-xl', colorClassFor(match.id) as ClassValue)}>
      {!failed ? (
        <img
          src={`/images/${match.id}/preview?size=full`}
          alt=""
          className="block h-auto max-h-96 w-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="h-40" />
      )}
    </div>
  )
}

export function DetailPane() {
  const t = useTranslations('pane')
  const tMatch = useTranslations('match')
  const format = useFormatter()
  const match = useChatStore(s => s.selectedMatch)
  const selectMatch = useChatStore(s => s.selectMatch)
  const isOpen = match !== null

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={open => {
        if (!open) selectMatch(null)
      }}
      modal={false}
      disablePointerDismissal
    >
      <Dialog.Popup className="fixed top-4 right-4 bottom-4 z-30 w-[calc(100%-2rem)] overflow-y-auto rounded-xl border border-line bg-canvas p-6 shadow-xl sm:w-1/2 sm:max-w-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <Dialog.Title className="font-mono text-sm break-all">
            {match ? match.file_path.split('/').pop() : ''}
          </Dialog.Title>
          <Button variant="ghost" onClick={() => selectMatch(null)}>
            {t('close')}
          </Button>
        </div>
        {match && (
          <>
            <PreviewImage key={match.id} match={match} />
            <Row label={t('path')}>
              <div className="font-mono text-xs break-all select-text">{match.file_path}</div>
            </Row>
            <Row label={t('caption')}>
              <div className="text-sm">
                {match.caption ? (
                  match.caption
                ) : (
                  <em className="not-italic">{tMatch('noCaption')}</em>
                )}
              </div>
            </Row>
            {match.camera_model && (
              <Row label={t('camera')}>
                <div className="text-sm">{match.camera_model}</div>
              </Row>
            )}
            {match.capture_time && (
              <Row label={t('captured')}>
                <div className="text-sm">
                  {format.dateTime(new Date(match.capture_time), {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </div>
              </Row>
            )}
            {match.rating != null && (
              <Row label={t('rating')}>
                <div className="text-sm">{tMatch('rating', { value: match.rating })}</div>
              </Row>
            )}
            {match.similarity != null && (
              <Row label={t('similarity')}>
                <div className="text-sm">{tMatch('similarity', { value: match.similarity })}</div>
              </Row>
            )}
            {match.keywords.length > 0 && (
              <Row label={t('keywords')}>
                <div className="flex flex-wrap gap-1">
                  {match.keywords.map(k => (
                    <span
                      key={k}
                      className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-ink"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </Row>
            )}
            {match.collections.length > 0 && (
              <Row label={t('collections')}>
                {match.collections.map(c => (
                  <div key={c} className="text-sm">
                    {c}
                  </div>
                ))}
              </Row>
            )}
          </>
        )}
      </Dialog.Popup>
    </Dialog.Root>
  )
}
