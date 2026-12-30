import { expect, test, type Page } from '@playwright/test'

// The tasks of volunteers and staff. A new visitor is a volunteer. A dot next to a value is
// an invisible direction mark (src/i18n/format.ts).

const panel = (page: Page) => page.getByRole('dialog')
const task = (page: Page, name: string, text = '') =>
  page.getByRole('listitem', { name, exact: true }).filter({ hasText: text })
const walk = (page: Page) => task(page, 'Walk')
const button = (from: Page | ReturnType<typeof walk>, name: string) =>
  from.getByRole('button', { name, exact: true })

test('each result can be set, changed and undone', async ({ page }) => {
  await page.goto('/tasks')
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeVisible()

  await button(walk(page), 'Done').click()
  await expect(page.getByText(/^.3. of .6. tasks finished$/)).toBeVisible()
  await expect(page.getByText(/^.1. task is overdue$/)).toBeHidden()
  await button(page, 'Undo').click()
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()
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
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()
})

test('a task shows the safety warnings of its animal', async ({ page }) => {
  await page.goto('/tasks')
  await expect(walk(page).getByText(/^Allergy: .chicken.$/)).toBeVisible()
  await expect(
    page
      .getByRole('listitem', { name: 'Clean' })
      .getByText('Bites', { exact: true }),
  ).toBeVisible()
})

test('without a network no result is saved and the text is kept', async ({
  page,
  context,
}) => {
  const option = (name: RegExp) => panel(page).getByRole('button', { name })
  const save = button(panel(page), 'Save')
  const notSaved = page.getByText('The result was not saved')
  await page.goto('/tasks')
  await expect(walk(page)).toBeVisible()
  await context.setOffline(true)

  await button(walk(page), 'Done').click()
  await expect(notSaved).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()

  for (const { name, label } of [
    { name: /^Not needed/, label: 'Comment (optional)' },
    { name: /^Cannot be done/, label: 'Why can it not be done?' },
  ]) {
    await button(walk(page), 'Not done').click()
    await option(name).click()
    await panel(page).getByLabel(label).fill('Heavy rain')
    await save.click()
    await expect(panel(page).getByText('The result was not sent')).toBeVisible()
    await expect(panel(page).getByLabel(label)).toHaveValue('Heavy rain')
    await button(panel(page), 'Cancel').click()
    await expect(panel(page)).toBeHidden()
    await expect(button(walk(page), 'Done')).toBeVisible()
  }

  // The first task has the result "Done" from the start.
  const food = page.getByRole('listitem', { name: 'Give food' }).first()
  await button(food, 'Change result').click()
  await option(/^Remove the result/).click()
  await expect(notSaved).toBeVisible()
  await expect(button(food, 'Change result')).toBeVisible()
  await button(food, 'Change result').click()
  await option(/^Not needed/).click()
  await save.click()
  await expect(panel(page).getByText('The result was not sent')).toBeVisible()
  await button(panel(page), 'Cancel').click()
  await expect(food.getByText('Done', { exact: true })).toBeVisible()
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()

  await context.setOffline(false)
  await button(walk(page), 'Not done').click()
  await option(/^Cannot be done/).click()
  await save.click()
  await expect(panel(page)).toBeHidden()
  await expect(walk(page).getByText('Heavy rain')).toBeVisible()
})

test('the reset of the demo data restores the tasks', async ({
  page,
}, testInfo) => {
  await page.goto('/tasks')
  await button(walk(page), 'Done').click()
  await expect(page.getByText(/^.3. of .6. tasks finished$/)).toBeVisible()
  if (testInfo.project.name !== 'desktop') await button(page, 'Menu').click()
  await button(page, 'Demo').click()
  await button(panel(page), 'Reset demo data').click()
  await button(panel(page), 'Reset').click()
  await expect(panel(page)).toBeHidden()
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()
})

const openAsStaff = async (page: Page) => {
  await page.addInitScript(() => localStorage.setItem('role', 'staff'))
  await page.goto('/tasks')
  await expect(walk(page)).toBeVisible()
}

test('a volunteer sees only the allowed and chosen tasks', async ({ page }) => {
  await page.goto('/tasks')
  await expect(walk(page)).toBeVisible()
  await expect(task(page, 'Give medicine')).toHaveCount(0)
  await expect(task(page, 'Do the laundry')).toHaveCount(0)
  await expect(page.getByText('For volunteers')).toHaveCount(0)
  // The task of another person: visible, but without buttons.
  const food = task(page, 'Give food', 'Tom Baker')
  await expect(food.getByText(/^Taken by .Tom Baker.$/)).toBeVisible()
  await expect(food.getByRole('button')).toHaveCount(0)
})

test('the staff see all tasks and which ones are for volunteers', async ({
  page,
}) => {
  await openAsStaff(page)
  await expect(page.getByText(/^.2. of .10. tasks finished$/)).toBeVisible()
  await expect(task(page, 'Give medicine')).toHaveCount(2)
  await expect(
    task(page, 'Give medicine').getByText('For volunteers'),
  ).toHaveCount(0)
  await expect(
    task(page, 'Do the laundry').getByText('For volunteers'),
  ).toBeVisible()
})

test('a free task can be taken and returned', async ({ page, context }) => {
  await page.goto('/tasks')
  const play = task(page, 'Play')
  await expect(button(play, 'Done')).toHaveCount(0)
  await button(play, 'Take task').click()
  await expect(play.getByText('Your task')).toBeVisible()
  await expect(button(play, 'Done')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(button(play, 'Take task')).toBeVisible()

  await button(play, 'Take task').click()
  await button(play, 'Return task').click()
  await expect(button(play, 'Take task')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(play.getByText('Your task')).toBeVisible()

  await context.setOffline(true)
  await button(play, 'Return task').click()
  await expect(page.getByText('The change was not saved')).toBeVisible()
  await expect(play.getByText('Your task')).toBeVisible()
})

test('the staff can release a task of another person', async ({ page }) => {
  await openAsStaff(page)
  const food = task(page, 'Give food', 'Only the food from the box')
  await button(food, 'Release task').click()
  await expect(
    panel(page).getByText(/^Talk to .Tom Baker. first/),
  ).toBeVisible()
  await expect(panel(page).getByRole('checkbox')).toHaveCount(0)
  await button(panel(page), 'Cancel').click()
  await expect(panel(page)).toBeHidden()
  await expect(food.getByText('Tom Baker')).toBeVisible()

  await button(food, 'Release task').click()
  await button(panel(page), 'Release task').click()
  await expect(panel(page)).toBeHidden()
  await expect(button(food, 'Take task')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(food.getByText('Tom Baker')).toBeVisible()
})

test('a medication task is released only after the check of the dose', async ({
  page,
  context,
}) => {
  await openAsStaff(page)
  const medicine = task(page, 'Give medicine', 'Max')
  const release = button(panel(page), 'Release task')
  const checkbox = panel(page).getByRole('checkbox')
  const check = panel(page).getByText('I asked, the dose was not given')

  await button(medicine, 'Release task').click()
  await expect(release).toBeDisabled()
  await check.click()
  await expect(release).toBeEnabled()

  // The answer is not kept, however the sheet is closed.
  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await page.goForward()
  await expect(checkbox).not.toBeChecked()
  await expect(release).toBeDisabled()

  await context.setOffline(true)
  await check.click()
  await release.click()
  await expect(panel(page).getByText('The change was not saved')).toBeVisible()
  await context.setOffline(false)
  await release.click()
  await expect(panel(page)).toBeHidden()
  await expect(button(medicine, 'Take task')).toBeVisible()
})

test('a dose that another person gave is recorded as done', async ({
  page,
}) => {
  await openAsStaff(page)
  const medicine = task(page, 'Give medicine', 'Max')
  await button(medicine, 'Release task').click()
  await panel(page)
    .getByRole('button', { name: /^The dose was given/ })
    .click()
  await expect(panel(page)).toBeHidden()
  await expect(medicine.getByText('Done', { exact: true })).toBeVisible()
  await expect(medicine.getByText(/^Taken by .Omar Haddad.$/)).toBeVisible()
  await expect(
    medicine.getByText(/^Result recorded by .James Miller.$/),
  ).toBeVisible()
  await expect(button(medicine, 'Take task')).toHaveCount(0)
  // A mistake can be corrected, also after Undo has disappeared.
  await expect(button(medicine, 'Change result')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(button(medicine, 'Release task')).toBeVisible()
})
