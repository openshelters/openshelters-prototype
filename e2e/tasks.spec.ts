import { expect, test, type Page } from '@playwright/test'

// The tasks of volunteers and staff. A new visitor is a volunteer. A dot next to a value is
// an invisible direction mark (src/i18n/format.ts).

const panel = (page: Page) => page.getByRole('dialog')
const task = (page: Page, name: string, text = '') =>
  page.getByRole('listitem', { name, exact: true }).filter({ hasText: text })
const walk = (page: Page) => task(page, 'Walk')
const button = (from: Page | ReturnType<typeof walk>, name: string) =>
  from.getByRole('button', { name, exact: true })
/** Chooses an answer in a sheet. The whole card of the answer can be tapped. */
const choose = (page: Page, name: string) =>
  panel(page).getByText(name, { exact: true }).click()
const answer = (page: Page, name: string) =>
  panel(page).getByRole('radio', { name })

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
  await expect(button(panel(page), 'Save')).toBeDisabled()
  await choose(page, 'Cannot be done')
  await expect(button(panel(page), 'Save')).toBeDisabled()
  await panel(page).getByLabel('Why can it not be done?').fill('Heavy rain')
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
  await expect(walk(page).getByText('Heavy rain')).toBeVisible()
  await expect(page.getByText(/Cannot be done: .1./)).toBeVisible()

  // The saved result is chosen. Without a change there is nothing to save.
  await button(walk(page), 'Change result').click()
  await expect(answer(page, 'Cannot be done')).toBeChecked()
  await expect(button(panel(page), 'Save')).toBeDisabled()
  await choose(page, 'Not needed')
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
  await choose(page, 'Remove the result')
  await button(panel(page), 'Save').click()
  await expect(panel(page)).toBeHidden()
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
  const save = button(panel(page), 'Save')
  const notSaved = page.getByText('The result was not saved')
  await page.goto('/tasks')
  await expect(walk(page)).toBeVisible()
  await context.setOffline(true)

  await button(walk(page), 'Done').click()
  await expect(notSaved).toBeVisible()
  await expect(button(walk(page), 'Done')).toBeVisible()

  for (const { name, label } of [
    { name: 'Not needed', label: 'Comment (optional)' },
    { name: 'Cannot be done', label: 'Why can it not be done?' },
  ]) {
    await button(walk(page), 'Not done').click()
    await choose(page, name)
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
  await choose(page, 'Remove the result')
  await save.click()
  await expect(panel(page).getByText('The result was not saved')).toBeVisible()
  await expect(answer(page, 'Remove the result')).toBeChecked()
  await button(panel(page), 'Cancel').click()
  await expect(food.getByText('Done', { exact: true })).toBeVisible()
  await expect(page.getByText(/^.2. of .6. tasks finished$/)).toBeVisible()

  await context.setOffline(false)
  await button(walk(page), 'Not done').click()
  await choose(page, 'Cannot be done')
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

test('a medication task is released only after the question about the dose', async ({
  page,
  context,
}) => {
  const notGiven = 'No, I asked and it was not given'
  await openAsStaff(page)
  const medicine = task(page, 'Give medicine', 'Max')
  const save = button(panel(page), 'Save')

  await button(medicine, 'Release task').click()
  await expect(save).toBeDisabled()
  await choose(page, notGiven)
  await expect(save).toBeEnabled()

  // The answer is not kept, however the sheet is closed.
  await page.goBack()
  await expect(panel(page)).toBeHidden()
  await page.goForward()
  await expect(answer(page, notGiven)).not.toBeChecked()
  await expect(save).toBeDisabled()

  await context.setOffline(true)
  await choose(page, notGiven)
  await save.click()
  await expect(panel(page).getByText('The change was not saved')).toBeVisible()
  await context.setOffline(false)
  await save.click()
  await expect(panel(page)).toBeHidden()
  await expect(button(medicine, 'Take task')).toBeVisible()
})

test('a dose that another person gave is recorded as done', async ({
  page,
}) => {
  await openAsStaff(page)
  const medicine = task(page, 'Give medicine', 'Max')
  await button(medicine, 'Release task').click()
  await choose(page, 'Yes, it was given')
  await button(panel(page), 'Save').click()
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
