import { expect, test, type Page } from '@playwright/test'

// The example notification of the demo panel. Playwright cannot see or tap a
// notification of the system, so the tests ask the service worker.

// The default headless browser of Playwright has no notifications.
test.use({ channel: 'chromium' })

const panel = (page: Page) => page.getByRole('dialog')

async function pressExample(page: Page, project: string) {
  if (project !== 'desktop') {
    await page.getByRole('button', { name: 'Menu' }).click()
  }
  await page.getByRole('button', { name: 'Demo' }).click()
  await panel(page)
    .getByRole('button', { name: 'Show an example notification' })
    .click()
}

const getNotifications = (page: Page) =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    const notifications = await registration.getNotifications()
    return notifications.map(({ title, body }) => ({ title, body }))
  })

for (const { role, name, body } of [
  { role: 'volunteer', name: /Walk.*Max/, body: /^Late: .*\nYour task$/ },
  {
    role: 'staff',
    name: /Give medicine.*Daisy/,
    body: /^Do it at .*\nNobody has taken this task yet\.$/,
  },
]) {
  test(`a tap on the notification for ${role} opens the task`, async ({
    page,
    context,
  }, testInfo) => {
    await context.grantPermissions(['notifications'])
    await page.addInitScript(
      (value) => localStorage.setItem('role', value),
      role,
    )
    await page.goto('/board')
    await page.evaluate(() => navigator.serviceWorker.ready)
    await pressExample(page, testInfo.project.name)
    await expect(
      panel(page).getByText('The notification was sent'),
    ).toBeVisible()
    const [notification] = await getNotifications(page)
    expect(notification.title).toMatch(name)
    expect(notification.body).toMatch(body)

    const [worker] = context.serviceWorkers()
    await worker.evaluate(async () => {
      const scope = self as unknown as {
        registration: ServiceWorkerRegistration
        NotificationEvent: new (type: string, init: object) => Event
      }
      const [tapped] = await scope.registration.getNotifications()
      self.dispatchEvent(
        new scope.NotificationEvent('notificationclick', {
          notification: tapped,
        }),
      )
    })
    await expect(panel(page)).toBeHidden()
    await expect(page).toHaveURL(/\/tasks#/)
    const card = page.locator(new URL(page.url()).hash)
    await expect(card).toBeInViewport()
    await expect(card.getByRole('heading')).toHaveText(
      role === 'staff' ? 'Give medicine' : 'Walk',
    )
    expect(await getNotifications(page)).toEqual([])

    // The sheet is not in the history any more.
    await page.goBack()
    await expect(page).toHaveURL('/board')
    await expect(panel(page)).toBeHidden()
  })
}

test('the panel says when notifications are not allowed', async ({
  page,
}, testInfo) => {
  // Without the permission of the test, the browser refuses.
  await page.goto('/board')
  await pressExample(page, testInfo.project.name)
  await expect(
    panel(page).getByText('Notifications are not allowed'),
  ).toBeVisible()
})

test('the panel says when the browser has no notifications', async ({
  page,
}, testInfo) => {
  // As in Safari on an iPhone when the app is not installed.
  await page.addInitScript(() => {
    delete (window as { Notification?: unknown }).Notification
  })
  await page.goto('/board')
  await pressExample(page, testInfo.project.name)
  await expect(
    panel(page).getByText('Notifications do not work here'),
  ).toBeVisible()
})
