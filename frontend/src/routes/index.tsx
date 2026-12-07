import { useEffect, useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useChatStore } from '@/lib/stores/store'
import { useReducedMotion } from 'motion/react'
import { useTranslations } from 'use-intl'
import { Topbar } from '@/components/Topbar'
import { Hero } from '@/components/Hero'
import { Thread } from '@/components/Thread'
import { DetailPane } from '@/components/DetailPane'
import { Composer } from '@/components/Composer'

export const Route = createFileRoute('/')({ component: ChatPage })

function ChatPage() {
  const endRef = useRef<HTMLDivElement>(null)
  const turns = useChatStore(s => s.turns)
  const reducedMotion = useReducedMotion()
  const tMetadata = useTranslations('metadata')
  const tA11y = useTranslations('a11y')

  useEffect(() => {
    endRef.current?.scrollIntoView({
      block: 'end',
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [turns, reducedMotion])

  return (
    <main aria-label={tA11y('mainLabel')} className="pb-10">
      <title>{tMetadata('title')}</title>
      <meta name="description" content={tMetadata('description')} />
      <Topbar />
      <Hero />
      <div className="pb-40">
        <Thread />
        <Composer />
        <div ref={endRef} aria-hidden="true" />
      </div>
      <DetailPane />
    </main>
  )
}
