import { useTranslations } from 'use-intl'

export function Hero() {
  const t = useTranslations('hero')
  return (
    <div className="border-b border-line px-6 pb-10 pt-16 sm:px-10">
      <h1 className="mb-5 max-w-2xl font-serif text-5xl md:text-6xl lg:text-7xl font-normal leading-none tracking-tight">
        {t('title')}
      </h1>
      <div className="max-w-prose text-base leading-relaxed text-ink-muted">{t('lede')}</div>
    </div>
  )
}
