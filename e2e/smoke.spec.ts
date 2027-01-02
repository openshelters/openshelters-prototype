import { expect, test, type Page } from '@playwright/test'

// Add every new route here.
const routes = [
  { name: 'start', path: '/' },
  { name: 'home', path: '/home' },
  { name: 'animals', path: '/animals' },
  { name: 'animal', path: '/animals/max' },
  { name: 'animal-medical-record', path: '/animals/max/medical-record' },
  { name: 'tasks', path: '/tasks' },
  { name: 'meds', path: '/meds' },
  { name: 'intake', path: '/intake' },
  { name: 'board', path: '/board' },
  { name: 'help', path: '/help' },
  { name: 'help-article', path: '/help/pull' },
  { name: 'task-help-article', path: '/tasks/walk-max/help/pull' },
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
      // A desktop shows a list and its nested screen: two headings.
      await expect(page.getByRole('heading', { level: 1 }).last()).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', code)
      await expect(page.locator('html')).toHaveAttribute('dir', dir)
      // The data is loaded.
      await expect(page.locator('[aria-busy=true]')).toHaveCount(0)
      await page.screenshot({
        path: `screenshots/${name}-${code}-${testInfo.project.name}.png`,
        fullPage: true,
      })

      expect(errors).toEqual([])
    })
  }
}

// docs/ui_rules.md → Phone ergonomics. The bar is the bottom bar or the rail; a
// desktop has all sections in the sidebar.
const roles = [
  {
    name: 'Volunteer',
    start: '/tasks',
    bar: ['Tasks', 'Animals', 'Help'],
    all: ['Tasks', 'Animals', 'Help', 'Board'],
  },
  {
    name: 'Staff',
    start: '/home',
    bar: ['Home', 'Animals', 'Tasks', 'Meds'],
    all: ['Home', 'Animals', 'Tasks', 'Meds', 'Intake', 'Board', 'Help'],
  },
]

async function openDemoPanel(page: Page, project: string) {
  if (project !== 'desktop') {
    await page.getByRole('button', { name: 'Menu' }).click()
  }
  await page.getByRole('button', { name: 'Demo' }).click()
}

for (const { name, start, bar, all } of roles) {
  test(`${name} sees and opens the sections of the role`, async ({
    page,
  }, testInfo) => {
    const project = testInfo.project.name
    const navigation = page.getByRole('navigation', { name: 'Main navigation' })
    const panel = page.getByRole('dialog')

    await page.goto('/')
    await openDemoPanel(page, project)
    // A new visitor is staff; the other role has to be chosen.
    await expect(panel.getByLabel('Role')).toHaveValue('staff')
    if (name !== 'Staff') {
      await panel.getByLabel('Role').selectOption(name)
    } else {
      await panel.getByRole('button', { name: 'Close' }).click()
    }
    await expect(panel).toBeHidden()
    await expect(page).toHaveURL(start)
    await expect(navigation.getByRole('link')).toHaveText(
      project === 'desktop' ? all : bar,
    )

    for (const section of all) {
      const isInMenu = project !== 'desktop' && !bar.includes(section)
      if (isInMenu) {
        await page.getByRole('button', { name: 'Menu' }).click()
        await expect(panel.getByRole('link')).toHaveText(all)
        await panel.getByRole('link', { name: section }).click()
        await expect(panel).toBeHidden()
      } else {
        await navigation.getByRole('link', { name: section }).click()
      }
      // Home greets the user in place of its name.
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        section === 'Home' ? /^Good .+James/ : section,
      )
      if (!isInMenu) {
        await expect(
          navigation.getByRole('link', { name: section }),
        ).toHaveAttribute('aria-current', 'page')
      }
    }

    await page.reload()
    await expect(navigation.getByRole('link')).toHaveText(
      project === 'desktop' ? all : bar,
    )
  })
}

test('the panel closes with its button and with a tap outside', async ({
  page,
}, testInfo) => {
  const isDesktop = testInfo.project.name === 'desktop'
  const opener = page.getByRole('button', { name: isDesktop ? 'Demo' : 'Menu' })
  const panel = page.getByRole('dialog')
  await page.goto('/')

  await opener.click()
  await panel.getByRole('button', { name: 'Close' }).click()
  await expect(panel).toBeHidden()

  await opener.click()
  // In the first milliseconds, while it opens, the panel ignores taps outside.
  await panel.evaluate((element) =>
    Promise.all(element.getAnimations().map(({ finished }) => finished)),
  )
  // The top corner at the end side: the panel is at the bottom or at the start.
  const { width } = page.viewportSize()!
  await page.mouse.click(width - 10, 10)
  await expect(panel).toBeHidden()
})

test('the choices of the demo panel are saved on the device', async ({
  page,
}, testInfo) => {
  const html = page.locator('html')
  await page.goto('/')
  await openDemoPanel(page, testInfo.project.name)
  await page.getByLabel('Color mode').selectOption('Dark')
  await page.getByLabel('Accent color').selectOption('Teal')
  await page.getByLabel('Language').selectOption('العربية')

  await page.reload()
  await expect(html).toHaveAttribute('lang', 'ar')
  await expect(html).toHaveClass(/dark/)
  await expect(html).toHaveAttribute('data-accent', 'teal')
})

// The way back for a person who cannot read the language: only the icon of Menu
// and English words lead to it.
for (const { code } of languages) {
  test(`the settings can be reset to English from ${code}`, async ({
    page,
  }, testInfo) => {
    const html = page.locator('html')
    const navigation = page.getByRole('navigation')
    await page.goto('/')
    await page.evaluate((language) => {
      localStorage.setItem('language', language)
      localStorage.setItem('role', 'volunteer')
      localStorage.setItem('colorMode', 'dark')
      localStorage.setItem('accentColor', 'teal')
      localStorage.setItem('draft:test', 'My text')
    }, code)
    await page.goto('/meds')
    await expect(html).toHaveAttribute('lang', code)

    if (testInfo.project.name !== 'desktop') {
      await navigation.getByRole('button').last().click()
    }
    // Only the pseudo-locale changes the word "Demo".
    const demo =
      code === 'en-XA'
        ? page.getByRole('button', { name: /Ðéɱö/ })
        : page.getByRole('button', { name: 'Demo' })
    await demo.click()
    const reset = page.getByRole('button', {
      name: 'Reset settings and switch to English',
    })
    await expect(reset).toBeInViewport({ ratio: 1 })
    await reset.click()

    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(page).toHaveURL('/home')
    await expect(page.getByText('Settings reset')).toBeVisible()
    await expect(html).toHaveAttribute('lang', 'en')
    await expect(html).toHaveAttribute('dir', 'ltr')
    await expect(html).toHaveClass(/light/)
    await expect(html).toHaveAttribute('data-accent', 'gray')
    expect(await page.evaluate(() => localStorage.getItem('draft:test'))).toBe(
      'My text',
    )

    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(html).toHaveAttribute('lang', code)
    await expect(html).toHaveClass(/dark/)
    await expect(html).toHaveAttribute('data-accent', 'teal')
    expect(await page.evaluate(() => localStorage.getItem('role'))).toBe(
      'volunteer',
    )
  })
}

test('the reset of the demo data removes notes and typed text', async ({
  page,
}, testInfo) => {
  const project = testInfo.project.name
  const panel = page.getByRole('dialog')
  const addNote = page.getByRole('button', { name: 'Add note' })
  await page.goto('/animals')
  await page.evaluate(() => localStorage.setItem('role', 'volunteer'))
  await page.reload()
  await page.getByRole('link', { name: 'Max' }).click()
  await addNote.click()
  await panel.getByLabel('Note').fill('Saved note')
  await panel.getByRole('button', { name: 'Save' }).click()
  await expect(panel).toBeHidden()
  await expect(page.getByText('Saved note')).toBeVisible()
  await addNote.click()
  await panel.getByLabel('Note').fill('Typed text')
  await panel.getByRole('button', { name: 'Cancel' }).click()
  await expect(panel).toBeHidden()

  // On a phone, the action bar of the animal is in place of Menu.
  if (project === 'phone') {
    await page.getByRole('button', { name: 'Back' }).click()
  }
  await openDemoPanel(page, project)
  await panel.getByRole('button', { name: 'Reset demo data' }).click()
  await expect(panel.getByText('You cannot undo this')).toBeVisible()
  await panel.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(panel).toBeHidden()
  await expect(page.getByText('Demo data reset')).toBeVisible()
  if (project === 'phone') {
    await page.getByRole('link', { name: 'Max' }).click()
  }

  await expect(page).toHaveURL('/animals/max')
  await expect(page.getByText('Arrived at the shelter')).toBeVisible()
  await expect(page.getByText('Saved note')).toHaveCount(0)
  await addNote.click()
  await expect(panel.getByLabel('Note')).toHaveValue('')
  expect(await page.evaluate(() => localStorage.getItem('role'))).toBe(
    'volunteer',
  )
})

test('a wrong address leads back to the start page', async ({ page }) => {
  await page.goto('/no-such-page')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Page not found',
  )
  await page.getByRole('link', { name: 'Open the start page' }).click()
  await expect(page).toHaveURL('/home')
})
