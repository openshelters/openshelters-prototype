import { registerSW } from 'virtual:pwa-register'

/**
 * Starts the service worker and keeps the app up to date. When a new version is
 * ready, `registerSW` reloads the page by itself.
 *
 * An installed app can stay open for days, so this looks for a new version when
 * the app is opened and also each time the user comes back to it. There is no
 * timer: a reload must not come in the middle of work. Forms keep the typed
 * text: docs/ui_rules.md → Phone ergonomics.
 */
export function startAutoUpdate() {
  registerSW({
    immediate: true,
    onRegisteredSW: (_url, registration) => {
      const checkForUpdate = () => {
        // Fails without a network. The next return to the app tries again.
        registration?.update().catch(() => {})
      }
      checkForUpdate()
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate()
      })
    },
  })
}
