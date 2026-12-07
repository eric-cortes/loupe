import type { ReactNode } from 'react'
import { IntlProvider } from 'use-intl'
import { locale, messages } from '../i18n/messages'

export function AppIntlProvider({ children }: { children: ReactNode }) {
  return (
    <IntlProvider locale={locale} messages={messages} onError={() => {}}>
      {children}
    </IntlProvider>
  )
}
