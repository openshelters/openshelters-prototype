import { expect, test } from '@playwright/test'

// The home screen of the staff. A dot next to a value is an invisible direction
// mark (src/i18n/format.ts).

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('role', 'staff'))
  await page.goto('/home')
})

test('Home and Tasks show the same numbers', async ({ page }, testInfo) => {
  const main = page.getByRole('main')
  // The phone and the tablet have a bar with a text, the desktop has a ring.
  const progress =
    testInfo.project.name === 'desktop'
      ? main.getByRole('img', { name: /^.2. of .12. tasks finished$/ })
      : main.getByText(/^.2. of .12. tasks finished$/)
  await expect(progress).toBeVisible()
  await expect(main.getByText(/^.2. tasks need action now$/)).toBeVisible()
  for (const name of ['Overdue', 'Urgent', 'Late']) {
    // The number is above its name.
    await expect(
      main.getByText(name, { exact: true }).first().locator('..'),
    ).toHaveText(new RegExp(`^.1.${name}$`))
  }

  // The whole card is the link, not only its text.
  const box = (await progress.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page).toHaveURL('/tasks')
  await expect(page.getByText(/^.2. of .12. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeVisible()
  await expect(page.getByText(/^.1. urgent task:/)).toBeVisible()
  await expect(page.getByText(/^Late: .1./)).toBeVisible()
})

test('a row opens its task or its animal', async ({ page }) => {
  await page
    .getByRole('region', { name: /Your next tasks/ })
    .getByRole('link', { name: /Give food/ })
    .click()
  await expect(page).toHaveURL('/tasks#feed-milo')
  await expect(page.locator('#feed-milo')).toBeInViewport()

  await page.goBack()
  await page
    .getByRole('region', { name: /Animals to watch/ })
    .getByRole('link', { name: /Domino/ })
    .click()
  await expect(page).toHaveURL('/animals/domino')
})
