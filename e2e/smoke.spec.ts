import { expect, test } from '@playwright/test'

// Add every new route here.
const routes = [
  { name: 'home', path: '/' },
  { name: 'settings', path: '/settings' },
  { name: 'not-found', path: '/no-such-page' },
]

// Ukrainian is only for reading and is not tested: docs/ui_rules.md → i18n.
const languages = [
  { code: 'en', dir: 'ltr' },
  { code: 'ar', dir: 'rtl' },
  { code: 'en-XA', dir: 'ltr' },
]

for (const { name, path } of routes) {
  for (const { code, dir } of languages) {
    test(`${name} opens in ${code} without console errors`, async ({
      page,
    }, testInfo) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript(
        (language) => localStorage.setItem('language', language),
        code,
      )

      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', code)
      await expect(page.locator('html')).toHaveAttribute('dir', dir)
      await page.screenshot({
        path: `screenshots/${name}-${code}-${testInfo.project.name}.png`,
        fullPage: true,
      })

      expect(errors).toEqual([])
    })
  }
}

test('links and direct addresses open the right page', async ({ page }) => {
  const title = page.getByRole('heading', { level: 1 })

  await page.goto('/settings')
  await expect(title).toHaveText('Settings')
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(title).toHaveText('OpenShelters')
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(title).toHaveText('Settings')
  await page.goBack()
  await expect(title).toHaveText('OpenShelters')

  await page.goto('/no-such-page')
  await expect(title).toHaveText('Page not found')
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL('/')
})
