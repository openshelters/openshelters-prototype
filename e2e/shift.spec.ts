import { expect, test, type Page } from '@playwright/test'

// The shift of a volunteer: docs/milestone-1.md → task 12. A dot next to a value is
// an invisible direction mark (src/i18n/format.ts).

const panel = (page: Page) => page.getByRole('dialog')
const walk = (page: Page) => page.getByRole('listitem', { name: 'Walk' })
const button = (from: Page | ReturnType<typeof walk>, name: string) =>
  from.getByRole('button', { name, exact: true })

test('each result can be set, changed and undone', async ({ page }) => {
  await page.goto('/shift')
  await expect(page.getByText(/^.2. of .8. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeVisible()

  await button(walk(page), 'Done').click()
  await expect(page.getByText(/^.3. of .8. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeHidden()
  await button(page, 'Undo').click()
  await expect(page.getByText(/^.2. of .8. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeVisible()

  // A comment is required only for "Cannot be done".
  await button(walk(page), 'Not done').click()
  await panel(page)
    .getByRole('button', { name: /^Cannot be done/ })
    .click()
  await expect(button(panel(page), 'Save')).toBeDisabled()
  await panel(page).getByLabel('Why can it not be done?').fill('Heavy rain')
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
  await expect(walk(page).getByText('Heavy rain')).toBeVisible()
  await expect(page.getByText(/Cannot be done: .1./)).toBeVisible()

  await button(walk(page), 'Change result').click()
  await panel(page)
    .getByRole('button', { name: /^Not needed/ })
    .click()
  const comment = panel(page).getByLabel('Comment (optional)')
  await expect(comment).toHaveValue('Heavy rain')
  await comment.fill('')
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
  await expect(page.getByText(/Not needed: .2./)).toBeVisible()
  await expect(walk(page).getByText('Heavy rain')).toBeHidden()
  await button(page, 'Undo').click()
  await expect(walk(page).getByText('Heavy rain')).toBeVisible()

  await button(walk(page), 'Change result').click()
  await panel(page)
    .getByRole('button', { name: /^Remove the result/ })
    .click()
  await expect(page.getByText(/^.2. of .8. tasks finished$/)).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()
})

test('a task shows the safety warnings of its animal', async ({ page }) => {
  await page.goto('/shift')
  await expect(walk(page).getByText(/^Allergy: .chicken.$/)).toBeVisible()
  await expect(
    page
      .getByRole('listitem', { name: 'Clean' })
      .getByText('Bites', { exact: true }),
  ).toBeVisible()
})

test('without a network the task stays as it was and the text is kept', async ({
  page,
  context,
}) => {
  await page.goto('/shift')
  await expect(walk(page)).toBeVisible()
  await context.setOffline(true)

  await button(walk(page), 'Done').click()
  await expect(page.getByText('The result was not saved')).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()

  await button(walk(page), 'Not done').click()
  await panel(page)
    .getByRole('button', { name: /^Cannot be done/ })
    .click()
  const comment = panel(page).getByLabel('Why can it not be done?')
  await comment.fill('Heavy rain')
  await button(panel(page), 'Save').click()
  await expect(panel(page).getByText('The result was not sent')).toBeVisible()
  await expect(comment).toHaveValue('Heavy rain')

  await context.setOffline(false)
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
  await expect(walk(page).getByText('Heavy rain')).toBeVisible()
})

test('the reset of the demo data restores the tasks', async ({
  page,
}, testInfo) => {
  await page.goto('/shift')
  await button(walk(page), 'Done').click()
  await expect(page.getByText(/^.3. of .8. tasks finished$/)).toBeVisible()
  if (testInfo.project.name !== 'desktop') await button(page, 'Menu').click()
  await button(page, 'Demo').click()
  await button(panel(page), 'Reset demo data').click()
  await button(panel(page), 'Reset').click()
  await expect(panel(page)).toBeHidden()
  await expect(page.getByText(/^.2. of .8. tasks finished$/)).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()
})
