/* global self */

// A part of the service worker (vite.config.ts → importScripts): the browser runs
// it when the user taps a notification. The open app shows the page itself
// (src/shell/useOpenNotification.ts), because a reload would delete the demo data.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const { url } = event.notification.data
  const openApp = async () => {
    const [app] = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    })
    if (!app) return self.clients.openWindow(url)
    app.postMessage({ type: 'openNotification', url })
    return app.focus()
  }
  event.waitUntil(openApp())
})
