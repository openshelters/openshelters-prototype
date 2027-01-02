import { expect, test, type Page } from '@playwright/test'

// The questions and answers in Help and in the tasks.

const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name })
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })
const region = (page: Page, name: RegExp) => page.getByRole('region', { name })
const pull = 'How do I walk a dog that pulls?'
const harness = 'How do I put on a harness?'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('role', 'staff'))
})

test('an answer opens from the list, and Back returns to the list', async ({
  page,
}, testInfo) => {
  await page.goto('/help')
  await region(page, /^.?Dogs/)
    .getByRole('link', { name: pull })
    .click()
  await expect(page).toHaveURL('/help/pull')
  await expect(title(page, pull)).toBeVisible()
  const call = page.getByRole('link', { name: 'Call' })
  await expect(page.getByText('Omar Haddad', { exact: true })).toBeVisible()
  if (testInfo.project.name === 'phone') {
    await expect(call).toHaveAttribute('href', 'tel:+12125550142')
  } else {
    await expect(call).toHaveCount(0)
  }

  // Another question takes the place of this one: Back still opens the list.
  await region(page, /Similar questions/)
    .getByRole('link', { name: harness })
    .click()
  await expect(title(page, harness)).toBeVisible()
  await button(page, 'All questions').click()
  await expect(page).toHaveURL('/help')
  await expect(title(page, 'Help')).toBeVisible()
})

test('on a phone, an emergency has a call as its main action', async ({
  page,
}, testInfo) => {
  await page.goto('/help')
  await page.getByRole('link', { name: 'An animal bit me' }).click()
  await expect(title(page, 'An animal bit me')).toBeVisible()
  await expect(page.getByText('Tell this person')).toBeVisible()
  // Invisible direction marks are around the name (src/i18n/format.ts).
  await expect(page.getByRole('link', { name: /^Call/ })).toHaveText(
    testInfo.project.name === 'phone' ? [/^Call .Omar Haddad.$/] : [],
  )
})

test('the search looks in questions, answers and categories', async ({
  page,
}) => {
  await page.goto('/help')
  const search = page.getByRole('searchbox')
  const results = region(page, /answers?$/).getByRole('link')
  await search.fill('carrier')
  // One has the word in its question, the other one in its answer.
  await expect(results).toHaveText([
    'How do I hold a scared cat?',
    'How do I put a cat into a carrier?',
  ])
  await search.fill('food and water')
  await expect(results.filter({ hasText: 'Which treats' })).toHaveCount(1)

  await search.fill('xyz')
  await expect(page.getByText('No answers found')).toBeVisible()
  await button(page, 'Clear the search text').last().click()
  await expect(search).toHaveValue('')
  await expect(region(page, /^.?Dogs/)).toBeVisible()
})

test('an answer that is opened for a task shows the task', async ({ page }) => {
  await page.goto('/help')
  await region(page, /For your tasks today/)
    .getByRole('link', { name: pull })
    .click()
  const article = page.getByRole('main')
  await expect(title(page, pull)).toBeVisible()
  await expect(article.getByText(/^Allergy: .chicken.$/)).toBeVisible()
  await button(page, 'All questions').click()
  await expect(page).toHaveURL('/help')
})

test('an answer opens from a task, and Back returns to the same list', async ({
  page,
}, testInfo) => {
  const isDesktop = testInfo.project.name === 'desktop'
  await page.goto('/tasks')
  await page.getByRole('searchbox').fill('a')
  await button(page, 'Filter').click()
  const panel = page.getByRole('dialog')
  await panel.getByRole('button', { name: /Your tasks/ }).click()
  await panel.getByRole('button', { name: 'Close' }).click()
  await expect(panel).toBeHidden()

  const walk = page.getByRole('listitem', { name: 'Walk', exact: true })
  if (isDesktop) await walk.getByRole('button', { name: 'Walk' }).click()
  const tasks = page.getByRole('listitem').filter({ has: page.locator('h3') })
  const count = await tasks.count()
  // So that the list has a position to return to.
  const clean = page.locator('#clean-bim')
  await clean.scrollIntoViewIfNeeded()
  const link = isDesktop
    ? page.getByRole('complementary').getByRole('link', { name: pull })
    : walk.getByRole('link', { name: pull })
  await link.scrollIntoViewIfNeeded()
  const scroll = await page.evaluate(() => window.scrollY)
  await link.click()
  await expect(page).toHaveURL('/tasks/walk-max/help/pull')
  await expect(title(page, pull)).toBeVisible()
  await expect(walk).toBeVisible({ visible: isDesktop })
  if (isDesktop) {
    expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
  }

  await region(page, /Similar questions/)
    .getByRole('link', { name: harness })
    .click()
  await expect(page).toHaveURL('/tasks/walk-max/help/harness')
  await button(page, 'Back to task').click()
  await expect(page).toHaveURL('/tasks')
  await expect(page.getByRole('searchbox')).toHaveValue('a')
  await expect(tasks).toHaveCount(count)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scroll)
  if (isDesktop) {
    await expect(
      page.getByRole('complementary').getByRole('heading', { level: 2 }),
    ).toHaveText('Walk')
  }
})

test('on a desktop, another task takes the place of the answer', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Only a desktop has a panel')
  await page.goto('/tasks/walk-max/help/pull')
  const panel = page.getByRole('complementary')
  // The sheets of the selected task also open while the panel has no task.
  const walk = page.getByRole('listitem', { name: 'Walk', exact: true })
  await walk.getByRole('button', { name: 'Not done' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()

  await page
    .locator('#feed-milo')
    .getByRole('button', { name: 'Give food' })
    .click()
  await expect(page).toHaveURL('/tasks')
  await expect(
    panel.getByRole('heading', { level: 2, name: 'Give food' }),
  ).toBeVisible()
  await expect(panel.getByText('Help for this task')).toBeVisible()
})
