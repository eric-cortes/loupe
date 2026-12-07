import { Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import { AppIntlProvider } from '@/providers/IntlProvider'

export function AppLayout() {
  return (
    <AppIntlProvider>
      <MotionConfig reducedMotion="user">
        <div className="min-h-dvh bg-canvas font-sans text-ink">
          <Outlet />
        </div>
      </MotionConfig>
    </AppIntlProvider>
  )
}
