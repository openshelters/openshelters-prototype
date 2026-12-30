import { expect, test } from '@playwright/test'

test.use({ hasTouch: true })

test('the search stays visible and the bottom bar is hidden', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'Only a phone has this bar')
  const { width, height } = page.viewportSize()!
  // Playwright has no keyboard on the screen. On Android it makes the page
  // lower (index.html), so this does the same.
  const openKeyboard = () =>
    page.setViewportSize({ width, height: height - 380 })
  const closeKeyboard = () => page.setViewportSize({ width, height })
  const bottomBar = page.getByRole('navigation', { name: 'Main navigation' })
  const search = page.getByRole('searchbox')
  const animals = page.getByRole('main').getByRole('listitem')
  const isSearchAtTheBottom = () =>
    page
      .getByRole('search')
      .evaluate(
        (bar) => bar.getBoundingClientRect().bottom === window.innerHeight,
      )

  await page.goto('/animals')
  await search.tap()
  await expect(bottomBar).toBeVisible()
  await openKeyboard()
  await expect(bottomBar).toBeHidden()
  for (const [text, count] of [
    ['S', 3],
    ['Szzz', 0],
  ] as const) {
    await search.fill(text)
    await expect(animals).toHaveCount(count)
    await expect.poll(isSearchAtTheBottom).toBe(true)
  }
  await page.getByRole('button', { name: 'Clear the search text' }).tap()
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
  await expect(bottomBar).toBeHidden()

  // The user closes the keyboard, and the field keeps the focus.
  await closeKeyboard()
  await expect(bottomBar).toBeVisible()

  // A tap takes the focus away before the keyboard closes.
  await openKeyboard()
  await expect(bottomBar).toBeHidden()
  await page.getByRole('button', { name: 'Filter' }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await closeKeyboard()
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
  await expect(bottomBar).toBeVisible()
})
