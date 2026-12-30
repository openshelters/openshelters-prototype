import { expect, test } from '@playwright/test'

// Add every new route here. The languages (en, ar, pseudo-locale) are added
// together with the i18n pipeline.
const routes = [{ name: 'home', path: '/' }]

for (const { name, path } of routes) {
  test(`${name} opens without console errors`, async ({ page }, testInfo) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.screenshot({
      path: `screenshots/${name}-${testInfo.project.name}.png`,
      fullPage: true,
    })

    expect(errors).toEqual([])
  })
}
