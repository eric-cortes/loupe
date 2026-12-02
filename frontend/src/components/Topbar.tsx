import { useTranslations } from 'use-intl'

export function Topbar() {
  const tNav = useTranslations('nav')
  const tMetadata = useTranslations('metadata')
  const tA11y = useTranslations('a11y')
  return (
    <header className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-10">
      <div className="font-serif text-lg font-semibold tracking-tight">
        {tMetadata('appTitle')}
        <span aria-hidden="true" className="text-brand">
          .
        </span>
      </div>
      <nav
        aria-label={tA11y('topnavLabel')}
        className="flex gap-5 text-xs uppercase tracking-wider text-ink-muted"
      >
        <span>{tNav('archive')}</span>
        <span>{tNav('curator')}</span>
      </nav>
    </header>
  )
}
