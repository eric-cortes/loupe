import nav from '../../messages/en/nav.json'
import hero from '../../messages/en/hero.json'
import composer from '../../messages/en/composer.json'
import inspector from '../../messages/en/inspector.json'
import match from '../../messages/en/match.json'
import error from '../../messages/en/error.json'
import metadata from '../../messages/en/metadata.json'
import a11y from '../../messages/en/a11y.json'
import pane from '../../messages/en/pane.json'

export const locale = 'en'

export const messages = {
  nav,
  hero,
  composer,
  inspector,
  match,
  error,
  metadata,
  a11y,
  pane,
} as const

export type AppMessages = typeof messages

declare module 'use-intl' {
  interface AppConfig {
    Messages: AppMessages
  }
}
