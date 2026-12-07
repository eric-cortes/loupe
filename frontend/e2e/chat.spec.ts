import { expect, test } from '@playwright/test'

test.describe('chat shell', () => {
  test('renders the hero, composer, and send control', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Every frame ever shot, one brief away.'
    )
    await expect(page.getByRole('textbox')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send' })).toBeVisible()
    await expect(page).toHaveTitle('Loupe — Archive Curator')
  })

  test('keyboard users can reach the composer and submit', async ({ page }) => {
    let releaseResponse!: () => void
    const responseReady = new Promise<void>(resolve => {
      releaseResponse = resolve
    })
    await page.route('**/chat', async route => {
      await responseReady
      await route.fulfill({
        status: 200,
        json: { answer: 'Warm frames found.', structured_calls: [], matches: [] },
      })
    })
    await page.goto('/')
    const textarea = page.getByRole('textbox')
    await textarea.click()
    await textarea.fill('warm travel campaign')
    await textarea.press('Tab')
    await expect(page.getByRole('button', { name: 'Send' })).toBeFocused()
    await page.keyboard.press('Enter')
    try {
      await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled()
    } finally {
      releaseResponse()
    }
    await expect(page.getByText('Warm frames found.', { exact: true })).toBeVisible()
  })

  test('shows a successful answer and archive match', async ({ page }) => {
    await page.route('**/chat', route =>
      route.fulfill({
        status: 200,
        json: {
          answer: 'Warm frames found.',
          structured_calls: [],
          matches: [
            {
              id: 0,
              file_path: 'x/a.jpg',
              caption: 'A road at dusk',
              camera_model: null,
              capture_time: null,
              rating: null,
              similarity: null,
              keywords: [],
              collections: ['travel'],
            },
          ],
        },
      })
    )
    await page.goto('/')
    await page.getByRole('textbox').fill('warm travel campaign')
    await page.getByRole('button', { name: 'Send', exact: true }).click()
    await expect(page.getByText('Warm frames found.', { exact: true })).toBeVisible()
    await expect(page.getByLabel('Archive match: travel', { exact: true })).toBeVisible()
  })

  test('shows a friendly server error without the raw message', async ({ page }) => {
    await page.route('**/chat', route => route.fulfill({ status: 500, json: { detail: 'boom' } }))
    await page.goto('/')
    await page.getByRole('textbox').fill('warm travel campaign')
    await page.getByRole('button', { name: 'Send', exact: true }).click()
    const alert = page.getByRole('alert')
    await expect(alert).toContainText("The curator couldn't answer (error 500). Please try again.")
    await expect(alert).not.toContainText('boom')
  })

  test('shows a friendly network error', async ({ page }) => {
    await page.route('**/chat', route => route.abort())
    await page.goto('/')
    await page.getByRole('textbox').fill('warm travel campaign')
    await page.getByRole('button', { name: 'Send', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText(
      "Couldn't reach the curator. Check your connection and try again."
    )
  })

  test('content is visible under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send' })).toBeVisible()
  })
})
