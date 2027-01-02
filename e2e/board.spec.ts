import { expect, test, type Page } from '@playwright/test'

// The notes on the board. A dot next to a value is an invisible direction mark
// (src/i18n/format.ts).

const panel = (page: Page) => page.getByRole('dialog')
const notes = (page: Page) => page.getByRole('main').getByRole('listitem')
const note = (page: Page, text: string) => notes(page).filter({ hasText: text })
const button = (from: Page | ReturnType<typeof notes>, name: string | RegExp) =>
  from.getByRole('button', { name, exact: true })
const divider = (page: Page, text: string) =>
  page.getByText(text, { exact: true })
const seenBelow = 'You have seen the notes below'
const seenAll = 'You have seen all notes'

const open = async (page: Page, role: 'staff' | 'volunteer' = 'staff') => {
  await page.addInitScript((value) => localStorage.setItem('role', value), role)
  await page.goto('/board')
  await expect(note(page, 'No water today')).toBeVisible()
}

/** The number of notes that are above the line. */
const countAbove = async (page: Page, text: string) => {
  const line = (await divider(page, text).boundingBox())!.y
  const tops = await notes(page).evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().top),
  )
  return tops.filter((top) => top < line).length
}

const isDesktop = () => test.info().project.name === 'desktop'
const isPhone = () => test.info().project.name === 'phone'

/** The form of a desktop is always open, next to the notes. */
const openForm = async (page: Page) => {
  if (!isDesktop()) await button(page, 'New note').click()
  const form = isDesktop() ? page.getByRole('complementary') : panel(page)
  await expect(form.getByRole('heading', { name: 'New note' })).toBeVisible()
  return form
}

/** Chooses a filter in the sheet of a phone or above the notes. */
const filter = async (page: Page, name: string) => {
  if (isPhone()) {
    await button(page, /^Filter/).click()
    await panel(page)
      .getByRole('button', { name: new RegExp(`^.?${name}`) })
      .click()
    await panel(page).getByRole('button', { name: /^Show/ }).click()
    await expect(panel(page)).toBeHidden()
  } else if (['All', 'Animals', 'General'].includes(name)) {
    await page
      .getByRole('radiogroup', { name: 'About' })
      .first()
      .getByText(name)
      .click()
  } else {
    await button(page, name).click()
  }
}

/** Opens another section and the board again, without a reload. */
const visitAgain = async (page: Page) => {
  const openSection = async (name: string) => {
    if (!isDesktop()) await button(page, 'Menu').click()
    await (isDesktop() ? page.getByRole('navigation') : panel(page))
      .getByRole('link', { name })
      .click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  }
  await openSection('Intake')
  await openSection('Board')
  await expect(notes(page).first()).toBeVisible()
}

test('the line is under the new notes and the unread important notes', async ({
  page,
}) => {
  await open(page)
  await expect(notes(page)).toHaveCount(10)
  expect(await countAbove(page, seenBelow)).toBe(3)

  // It does not move while the page is open.
  const water = note(page, 'No water today')
  await expect(water.getByText(/^Read by .3.$/)).toBeVisible()
  await button(water, 'I have read it').click()
  await expect(water.getByText('You have read it')).toBeVisible()
  await expect(water.getByText(/^Read by .4.$/)).toBeVisible()
  expect(await countAbove(page, seenBelow)).toBe(3)

  // The next time, everything is under the line.
  await expect(page.getByText('Marked as read')).toBeVisible()
  await visitAgain(page)
  expect(await countAbove(page, seenAll)).toBe(0)
})

test('an important note stays above the line until the user confirms it', async ({
  page,
}) => {
  await open(page)
  // The request that saves the visit.
  await page.waitForTimeout(600)
  await visitAgain(page)
  expect(await countAbove(page, seenBelow)).toBe(1)
  const water = note(page, 'No water today')
  await button(water, 'I have read it').click()
  await button(page, 'Undo').click()
  await expect(button(water, 'I have read it')).toBeVisible()
})

test('without a network, a note is not marked as read', async ({
  page,
  context,
}) => {
  await open(page)
  await context.setOffline(true)
  const water = note(page, 'No water today')
  await button(water, 'I have read it').click()
  await expect(page.getByText('The change was not saved')).toBeVisible()
  await expect(button(water, 'I have read it')).toBeVisible()
  await expect(water.getByText(/^Read by .3.$/)).toBeVisible()
})

test('the filters and the search work together', async ({ page }) => {
  await open(page)
  await filter(page, 'General')
  await expect(notes(page)).toHaveCount(4)
  await expect(
    page.getByText(/^Showing .4. of .10. · .+General/),
  ).toBeAttached()
  // The line also works with a filter.
  expect(await countAbove(page, seenBelow)).toBe(2)

  await filter(page, 'Not read')
  await expect(notes(page)).toHaveCount(2)
  await expect(divider(page, seenBelow)).toHaveCount(0)
  await filter(page, 'Not read')
  await filter(page, 'All')

  await filter(page, 'Important')
  await expect(notes(page)).toHaveCount(2)
  await page.getByRole('searchbox').fill('leash')
  await expect(notes(page)).toHaveCount(1)
  await page.getByRole('searchbox').fill('zzz')
  await expect(page.getByText('No notes found')).toBeVisible()
  await button(page, 'Clear search and filters').click()
  await expect(notes(page)).toHaveCount(10)
  // The name of the animal and the author are searched too.
  for (const [text, count] of [
    ['milo', 2],
    ['papadop', 2],
  ] as const) {
    await page.getByRole('searchbox').fill(text)
    await expect(notes(page)).toHaveCount(count)
  }
})

test('the past notes are the notes whose date has passed', async ({ page }) => {
  await open(page)
  await filter(page, 'Past notes')
  await expect(notes(page)).toHaveCount(3)
  await expect(note(page, 'The heating in the cat room')).toBeVisible()
  await expect(divider(page, seenBelow)).toHaveCount(0)
  await expect(divider(page, seenAll)).toHaveCount(0)

  // With a new date, a note is on the board again.
  await button(note(page, 'clean towels'), 'More').click()
  await page
    .getByRole(isPhone() ? 'button' : 'menuitem', { name: 'Edit', exact: true })
    .click()
  const form = isDesktop() ? page.getByRole('complementary') : panel(page)
  await expect(form.getByText('Choose today or a later date.')).toBeVisible()
  await button(form, '1 week').click()
  await button(form, 'Save').click()
  await expect(notes(page)).toHaveCount(2)
  await filter(page, isPhone() ? 'On the board now' : 'Past notes')
  await expect(notes(page)).toHaveCount(11)
})

test('a volunteer only reads the notes for volunteers', async ({ page }) => {
  await open(page, 'volunteer')
  await expect(notes(page)).toHaveCount(6)
  await expect(note(page, 'He stayed in his box')).toHaveCount(0)
  await expect(
    page.getByText('Did you notice something? Tell a staff member.'),
  ).toBeVisible()
  await expect(page.getByText('Volunteers see it')).toHaveCount(0)
  await expect(button(page, 'New note')).toHaveCount(0)
  await expect(button(page, 'Add note')).toHaveCount(0)
  await expect(button(page, 'More')).toHaveCount(0)
  await expect(
    button(note(page, 'No water today'), 'I have read it'),
  ).toBeVisible()
})

test('a new note needs only a text and appears at the top', async ({
  page,
}) => {
  await open(page)
  await filter(page, 'Animals')
  const form = await openForm(page)
  const field = form.getByLabel('What do other people need to know?')
  const add = button(form, 'Add note')
  await expect(add).toBeDisabled()
  await expect(form.getByRole('checkbox', { checked: true })).toHaveCount(3)
  await expect(form.getByLabel('Volunteers')).not.toBeChecked()
  await field.fill('   ')
  await expect(add).toBeDisabled()
  await field.fill('The gate is open')
  await add.click()

  await expect(page.getByText('Note added')).toBeVisible()
  await expect(panel(page)).toBeHidden()
  // The filter would hide it, so all notes are visible again.
  await expect(notes(page)).toHaveCount(11)
  const first = notes(page).first()
  await expect(first).toContainText('The gate is open')
  await expect(first.getByRole('heading')).toHaveText('General')
  await expect(first).toBeInViewport()
  // The default date and the default people are not shown.
  await expect(first.getByText(/^Until/)).toHaveCount(0)
  await expect(first.getByText('Volunteers see it')).toHaveCount(0)
  expect(await countAbove(page, seenBelow)).toBe(4)

  // Undo brings the text back to the form.
  await button(page, 'Undo').click()
  await expect(notes(page)).toHaveCount(10)
  await openForm(page)
  await expect(field).toHaveValue('The gate is open')
})

test('a note about an animal can use the list of all animals', async ({
  page,
}) => {
  await open(page)
  const form = await openForm(page)
  const add = button(form, 'Add note')
  await form.getByLabel('What do other people need to know?').fill('Likes fish')
  await form.getByText('Animal', { exact: true }).click()
  await expect(add).toBeDisabled()
  // The animals of the next tasks of the user are first.
  await expect(
    form.getByRole('button', { name: / (Max|Milo|Bim|Bella)$|^All$/ }),
  ).toHaveCount(5)

  await button(form, 'All').click()
  await expect(
    page.getByRole('heading', { name: 'Choose an animal' }),
  ).toBeVisible()
  await button(form, 'Cancel').click()
  await button(form, 'All').click()
  await form.getByRole('searchbox').fill('dom')
  await form.getByRole('button', { name: /Domino/ }).click()
  await expect(
    form.getByText(/^A note disappears later\. .+ profile of .Domino.\.$/),
  ).toBeVisible()
  await expect(
    form.getByLabel('What do other people need to know?'),
  ).toHaveValue('Likes fish')

  await form.getByText('Stays at the top until people read it.').click()
  await button(form, '2 weeks').click()
  await form.getByText('Volunteers', { exact: true }).click()
  await add.click()
  const added = notes(page).first()
  await expect(added.getByRole('heading')).toHaveText('Domino')
  await expect(added.getByText('Important')).toBeVisible()
  await expect(added.getByText(/^Until/)).toBeVisible()
  await expect(added.getByText('Volunteers see it')).toBeVisible()
  // The author does not have to confirm it.
  await expect(added.getByText('Nobody has read it yet')).toBeVisible()
  await expect(button(added, 'I have read it')).toHaveCount(0)
})

test('the form needs a date that has not passed and a group of people', async ({
  page,
}) => {
  await open(page)
  const form = await openForm(page)
  const add = button(form, 'Add note')
  await form.getByLabel('What do other people need to know?').fill('Text')
  await expect(add).toBeEnabled()
  await button(form, 'Date').click()
  await expect(add).toBeEnabled()
  await form.getByLabel('Date').fill('2020-01-31')
  await expect(form.getByText('Choose today or a later date.')).toBeVisible()
  await expect(add).toBeDisabled()
  await button(form, '1 week').click()
  await expect(add).toBeEnabled()
  for (const name of ['Staff', 'Managers', 'Veterinarians']) {
    await form.getByText(name, { exact: true }).click()
  }
  await expect(form.getByText('Choose at least one group.')).toBeVisible()
  await expect(add).toBeDisabled()
})

test('the form keeps everything on the device, and Reset has Undo', async ({
  page,
  context,
}) => {
  await open(page)
  let form = await openForm(page)
  const field = () => form.getByLabel('What do other people need to know?')
  await field().fill('The gate is open')
  await button(form, '1 week').click()
  if (!isDesktop()) {
    await page.keyboard.press('Escape')
    await page.mouse.click(5, 5)
    await page.waitForTimeout(500)
    await expect(field()).toBeVisible()
    await button(form, 'Cancel').click()
    await expect(panel(page)).toBeHidden()
  }
  await page.reload()
  form = await openForm(page)
  await expect(field()).toHaveValue('The gate is open')
  await expect(button(form, '1 week')).toHaveAttribute('aria-pressed', 'true')

  await button(form, 'Reset').click()
  await expect(field()).toHaveValue('')
  await expect(button(form, 'Tomorrow')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Undo').click()
  await expect(field()).toHaveValue('The gate is open')

  await context.setOffline(true)
  await button(form, 'Add note').click()
  await expect(form.getByText('The note was not sent')).toBeVisible()
  await expect(field()).toHaveValue('The gate is open')
  await context.setOffline(false)
  await button(form, 'Add note').click()
  await expect(notes(page).first()).toContainText('The gate is open')
})

test('the author can change and remove a note', async ({ page, context }) => {
  await open(page)
  const act = async (text: string, action: string) => {
    await button(note(page, text), 'More').click()
    await page
      .getByRole(isPhone() ? 'button' : 'menuitem', {
        name: action,
        exact: true,
      })
      .click()
  }
  // Only the two notes of the user have actions.
  await expect(button(page, 'More')).toHaveCount(2)

  await act('He is calm when', 'Edit')
  const form = isDesktop() ? page.getByRole('complementary') : panel(page)
  await expect(form.getByRole('heading', { name: 'Edit note' })).toBeVisible()
  await expect(button(form, 'Save')).toBeDisabled()
  await form
    .getByLabel('What do other people need to know?')
    .fill('He is calm in the dark.')
  await context.setOffline(true)
  await button(form, 'Save').click()
  await expect(form.getByText('The note was not sent')).toBeVisible()
  await button(form, 'Cancel').click()
  await expect(page.getByText('The note was not sent')).toHaveCount(0)
  await context.setOffline(false)
  await act('He is calm when', 'Edit')
  await button(form, 'Save').click()
  await expect(note(page, 'He is calm in the dark.')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(note(page, 'He is calm when')).toBeVisible()

  await act('A school group', 'Remove from the board')
  await expect(notes(page)).toHaveCount(9)
  await button(page, 'Undo').click()
  await expect(notes(page)).toHaveCount(10)
  await expect(notes(page).last()).toContainText('A school group')
})

test('Home shows the important notes, then the newest, also after a visit to the board', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('role', 'staff'))
  await page.goto('/home')
  const card = page.getByRole('region', { name: /Notes from the board/ })
  const expected = [
    /^General.*No water today/,
    /^.?Max.*He pulls hard/,
    /^.?Milo.*He stayed in his box/,
  ]
  await expect(card.getByRole('listitem')).toHaveText(expected)
  await card.getByRole('link', { name: 'Open board' }).click()
  await expect(page).toHaveURL('/board')
  await expect(notes(page)).toHaveCount(10)

  // The request that saves the visit.
  await page.waitForTimeout(600)
  await page.goBack()
  await expect(page).toHaveURL('/home')
  await expect(card.getByRole('listitem')).toHaveText(expected)
})
