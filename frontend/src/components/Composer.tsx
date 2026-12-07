import { useRef, useState } from 'react'
import { useChatStore } from '@/lib/stores/store'
import { useTranslations } from 'use-intl'
import { Button } from './UI'
import { Textarea } from './UI'

export function Composer() {
  const t = useTranslations('composer')
  const [text, setText] = useState('')
  const sending = useChatStore(s => s.sending)
  const sendMessage = useChatStore(s => s.sendMessage)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed || sending) return
    setText('')
    await sendMessage(trimmed)
    textareaRef.current?.focus()
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 bg-linear-to-b from-transparent to-canvas to-30%">
      <form
        onSubmit={submit}
        aria-label={t('label')}
        className="mx-auto flex max-w-6xl gap-2.5 px-6 pt-5 pb-7 sm:px-10"
      >
        <Textarea
          ref={textareaRef}
          rows={2}
          name="brief"
          value={text}
          onValueChange={setText}
          onKeyDown={e => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }}
          placeholder={t('placeholder')}
          label={t('label')}
          instructions={t('instructions')}
          disabled={sending}
          className="flex-1"
        />
        <Button type="submit" size="lg" loadingLabel={t('sending')} loading={sending}>
          {t('send')}
        </Button>
      </form>
    </div>
  )
}
