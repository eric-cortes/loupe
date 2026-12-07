import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useTranslations } from 'use-intl'
import { AppIntlProvider } from './IntlProvider'

function Message() {
  const t = useTranslations('composer')
  return <p>{t('instructions')}</p>
}

describe('AppIntlProvider', () => {
  it('provides the real English messages', () => {
    render(
      <AppIntlProvider>
        <Message />
      </AppIntlProvider>
    )
    expect(screen.getByText('Press Enter to send, Shift+Enter for a new line.')).toBeInTheDocument()
  })
})
