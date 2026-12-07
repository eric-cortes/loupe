import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { AppIntlProvider } from '@/providers/IntlProvider'

export function renderWithIntl(ui: ReactElement) {
  return render(ui, { wrapper: AppIntlProvider })
}
