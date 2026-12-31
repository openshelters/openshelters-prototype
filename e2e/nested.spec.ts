import { expect, test, type Locator, type Page } from '@playwright/test'

// Nested screens, sheets and toasts: docs/milestone-1.md → tasks 4–7. They are
// tested on the real screens that use them.

const panel = (page: Page) => page.getByRole('dialog')
const button = (page: Page | Locator, name: string) =>
  page.getByRole('button', { name, exact: true })

/** A panel ignores taps outside while it opens. */
const waitForAnimation = (locator: Locator) =>
  locator.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  )

const top = async (locator: Locator) => (await locator.boundingBox())!.y
const bottom = async (locator: Locator) => {
  const { y, height } = (await locator.boundingBox())!
  return y + height
}

test('Back opens the previous screen', async ({ page }) => {
  await page.goto('/tasks')
  await page.getByRole('link', { name: 'Max' }).first().click()
  await expect(page).toHaveURL('/animals/max')
  // A closed sheet must not change where Back leads.
  await button(page, 'Add note').click()
  await button(panel(page), 'Cancel').click()
  await expect(panel(page)).toBeHidden()

  await button(page, 'Back').click()
  await expect(page).toHaveURL('/tasks')
  await page.goForward()
  await expect(page).toHaveURL('/animals/max')
})

test('Back opens the parent section after a direct link', async ({ page }) => {
  await page.goto('/animals/max')
  await button(page, 'Back').click()
  await expect(page).toHaveURL('/animals')
})

test('the title stays visible in one line after a scroll', async ({ page }) => {
  // A low window, so that every screen size has a scroll.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 500 })
  await page.goto('/animals/max')
  // The first is the title; the list of a desktop also has this name.
  const title = page.getByRole('heading', { level: 1, name: 'Max' })
  const line = page.locator('[aria-hidden]').getByText('Max', { exact: true })
  await expect(title).toBeInViewport()
  await expect(line).toHaveCount(0)
  await page.getByText('Arrived at the shelter').scrollIntoViewIfNeeded()
  await page.getByText('Arrived at the shelter').hover()
  await page.mouse.wheel(0, 400)
  await expect(title).not.toBeInViewport()
  await expect(line).toBeInViewport()
})

test('the Back button of the device closes a panel and not the page', async ({
  page,
}, testInfo) => {
  const isDesktop = testInfo.project.name === 'desktop'
  await page.goto('/board')
  await page.goto('/animals/max')

  // Menu, and on a desktop the demo panel.
  if (isDesktop || testInfo.project.name === 'tablet') {
    await button(page, isDesktop ? 'Demo' : 'Menu').click()
    await expect(panel(page)).toBeVisible()
    await page.goBack()
    await expect(panel(page)).toBeHidden()
    await expect(page).toHaveURL('/animals/max')
  }

  await button(page, 'Add note').click()
  await expect(panel(page)).toBeVisible()
  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await expect(page).toHaveURL('/animals/max')
})

test('the Back button of the device closes Menu', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'desktop', 'A desktop has no Menu')
  await page.goto('/board')
  await button(page, 'Menu').click()
  await button(page, 'Demo').click()
  await expect(panel(page).getByLabel('Role')).toBeVisible()
  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await expect(page).toHaveURL('/board')
})

test('after a section is opened from Menu, Back returns to the page before', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === 'desktop', 'A desktop has no Menu')
  await page.goto('/tasks')
  await button(page, 'Menu').click()
  await panel(page).getByRole('link', { name: 'Board' }).click()
  await expect(page).toHaveURL('/board')
  await page.goBack()
  await expect(page).toHaveURL('/tasks')
  await expect(panel(page)).toBeHidden()
})

test('a light sheet closes with a tap outside, also on its second level', async ({
  page,
}, testInfo) => {
  await page.goto('/animals')
  await button(page, 'Filter').click()
  await waitForAnimation(panel(page))
  await page.mouse.click(10, 10)
  await expect(panel(page)).toBeHidden()

  // A desktop has no Menu, and no light sheet with a second level.
  if (testInfo.project.name === 'desktop') return
  await button(page, 'Menu').click()
  await waitForAnimation(panel(page))
  await button(panel(page), 'Demo').click()
  await expect(panel(page).getByLabel('Role')).toBeVisible()
  await expect(panel(page)).toHaveCount(1)
  // The panel is at the bottom of a phone and at the start of a tablet.
  await page.mouse.click(page.viewportSize()!.width - 10, 10)
  await expect(panel(page)).toBeHidden()
})

/** A finger moves down from the title of the sheet, and in it the page. */
const swipeDown = async (page: Page, distance: number) => {
  const title = panel(page).getByRole('heading')
  const box = (await title.boundingBox())!
  const [x, y] = [box.x + 5, box.y + 5]
  // Playwright has no swipe, so this uses the tools of the browser.
  const session = await page.context().newCDPSession(page)
  const send = (
    type: 'touchStart' | 'touchMove' | 'touchEnd',
    ...touchPoints: { x: number; y: number }[]
  ) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', { x, y })
  for (let step = 1; step <= 10; step++) {
    await send('touchMove', { x, y: y + (distance * step) / 10 })
    await page.waitForTimeout(30)
  }
  await send('touchEnd')
  // Time for the sheet to close, if it is going to.
  await page.waitForTimeout(500)
}

test.describe('a swipe down', () => {
  test.use({ hasTouch: true })

  test('closes a light sheet on a phone', async ({ page }, testInfo) => {
    const isPhone = testInfo.project.name === 'phone'
    const handle = page.locator('[data-swipe-handle]')
    await page.goto('/animals')
    // Menu is a sheet only on a phone.
    await button(page, isPhone ? 'Menu' : 'Filter').click()
    await waitForAnimation(panel(page))
    await expect(handle).toHaveCount(isPhone ? 1 : 0)
    await swipeDown(page, 40)
    await expect(panel(page)).toBeVisible()
    await swipeDown(page, 400)
    await expect(panel(page)).toBeVisible({ visible: !isPhone })
    await expect(page).toHaveURL('/animals')
  })

  test('does not close a form or a sheet with a scroll', async ({ page }) => {
    const handle = page.locator('[data-swipe-handle]')
    await page.goto('/animals/max')
    await button(page, 'Add note').click()
    await waitForAnimation(panel(page))
    await expect(handle).toHaveCount(0)
    await swipeDown(page, 400)
    await expect(panel(page)).toBeVisible()

    await page.setViewportSize({ width: 390, height: 500 })
    await page.goto('/board')
    await button(page, 'Menu').click()
    await button(panel(page), 'Demo').click()
    await waitForAnimation(panel(page))
    await expect(handle).toHaveCount(0)
    await swipeDown(page, 400)
    await expect(panel(page)).toBeVisible()
  })
})

test('a form closes only with its buttons and keeps its text', async ({
  page,
}) => {
  await page.goto('/animals/max')
  await button(page, 'Add note').click()
  const field = panel(page).getByLabel('Note')
  await waitForAnimation(panel(page))
  await field.fill('Ate well')

  await page.mouse.click(10, 10)
  await page.keyboard.press('Escape')
  // Time for the sheet to close, if it is going to.
  await page.waitForTimeout(500)
  await expect(field).toBeVisible()

  // The device can also reload the app, for example after a phone call.
  await page.reload()
  await expect(field).toHaveValue('Ate well')

  await button(panel(page), 'Cancel').click()
  await expect(panel(page)).toBeHidden()
  await button(page, 'Add note').click()
  await expect(field).toHaveValue('Ate well')

  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await button(page, 'Add note').click()
  await expect(field).toHaveValue('Ate well')
})

test('Reset empties a form and Undo brings the text back', async ({ page }) => {
  await page.goto('/animals/max')
  await button(page, 'Add note').click()
  const field = panel(page).getByLabel('Note')
  await field.fill('Ate well')
  await button(panel(page), 'Reset').click()
  await expect(field).toHaveValue('')

  // The toast is above the buttons of the sheet or below the dialog.
  const undo = button(page, 'Undo')
  await expect(undo).toBeEnabled()
  const toast = page.getByRole('status')
  await waitForAnimation(toast)
  const isAbove =
    (await bottom(toast)) <= (await top(button(panel(page), 'Cancel')))
  const isBelow = (await top(toast)) >= (await bottom(panel(page)))
  expect(isAbove || isBelow).toBe(true)
  // Reset is right under the field: the toast must not cover it either.
  expect(await bottom(button(panel(page), 'Reset'))).toBeLessThanOrEqual(
    await top(toast),
  )

  await undo.click()
  await expect(field).toHaveValue('Ate well')
  // The tap on the toast does not close the sheet.
  await expect(panel(page)).toBeVisible()
})

test('an early tap on Undo does nothing, a later tap reverts the action', async ({
  page,
}) => {
  await page.goto('/tasks')
  const walk = page.getByRole('listitem', { name: 'Walk' })
  await button(walk, 'Done').click()
  const undo = button(page, 'Undo')
  await expect(undo).toBeDisabled()
  await undo.click({ force: true })
  // The task is finished: it is in the closed group.
  await expect(walk).toHaveCount(0)

  await undo.click()
  await expect(button(walk, 'Done')).toBeVisible()
  await expect(undo).toBeHidden()
})

test('a toast is above the bar at the bottom of a phone', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'Only a phone has this bar')
  const toast = page.getByRole('status')
  const bar = page.getByRole('navigation', { name: 'Main navigation' })

  await page.goto('/tasks')
  await button(page, 'Done').first().click()
  await expect(button(page, 'Undo')).toBeEnabled()
  await waitForAnimation(toast)
  expect(await bottom(toast)).toBeLessThanOrEqual(await top(bar))

  await page.goto('/animals/max')
  await expect(bar).toBeHidden()
  await button(page, 'Add note').click()
  await panel(page).getByLabel('Note').fill('Ate well')
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
  await waitForAnimation(toast)
  expect(await bottom(toast)).toBeLessThanOrEqual(
    await top(button(page, 'Add note')),
  )
})

test('the buttons of a form stay above the keyboard', async ({ page }) => {
  await page.goto('/animals/max')
  await button(page, 'Add note').click()
  await waitForAnimation(panel(page))
  // Playwright has no keyboard on the screen, so this imitates one: it makes
  // the visible part of the page smaller, but not the page.
  const visibleHeight = await page.evaluate(() => {
    const height = Math.round(window.innerHeight * 0.55)
    Object.defineProperty(window.visualViewport, 'height', { value: height })
    window.visualViewport!.dispatchEvent(new Event('resize'))
    return height
  })
  await expect
    .poll(() => bottom(button(panel(page), 'Save')))
    .toBeLessThanOrEqual(visibleHeight)
  expect(await top(panel(page))).toBeGreaterThanOrEqual(0)
  await expect(panel(page).getByLabel('Note')).toBeInViewport()
})

test('the error page replaces a page with an error, and Reload repairs it', async ({
  page,
}) => {
  await page.goto('/board')
  // The fake API copies its data with this function: every request fails.
  await page.evaluate(() => {
    window.structuredClone = () => {
      throw new Error('The error of this test')
    }
  })
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Animals' })
    .click()
  // The app tries the request several times before it shows the error.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Something went wrong',
    { timeout: 20_000 },
  )
  await page.getByRole('button', { name: 'Reload' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Animals')
})
