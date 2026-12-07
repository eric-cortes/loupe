import { render, screen } from '@testing-library/react'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { describe, it, expect } from 'vitest'
import { useTranslations } from 'use-intl'
import { AppLayout } from './AppLayout'

function Child() {
  const t = useTranslations('metadata')
  return <p>{t('appTitle')}</p>
}

describe('AppLayout', () => {
  it('renders the child route inside its themed wrapper and intl provider', async () => {
    const root = createRootRoute({ component: AppLayout })
    const child = createRoute({ getParentRoute: () => root, path: '/', component: Child })
    const router = createRouter({
      routeTree: root.addChildren([child]),
      history: createMemoryHistory({ initialEntries: ['/'] }),
    })
    render(<RouterProvider router={router} />)
    const content = await screen.findByText('loupe')
    expect(content.parentElement).toHaveClass('min-h-dvh', 'bg-canvas', 'text-ink')
  })
})
