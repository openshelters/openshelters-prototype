import { useState } from 'react'
import { Button } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { StatusAlert } from '@/components/StatusAlert'

/**
 * Deletes the saved files of the app and loads it again from the network. The
 * app updates by itself (src/autoUpdate.ts); this is for the case when it does
 * not. Settings and typed text stay, because they are in localStorage.
 */
export function LatestVersionButton() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle')

  const loadLatestVersion = async () => {
    setStatus('loading')
    try {
      await deleteSavedFiles()
      window.location.reload()
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      {/* Above the button: below it, the message is under the edge of the sheet. */}
      {status === 'failed' && (
        <StatusAlert status="warning">
          {t('demo.latestVersionFailed')}
        </StatusAlert>
      )}
      <Button
        variant="outline"
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        loading={status === 'loading'}
        onClick={() => void loadLatestVersion()}
      >
        {t('demo.latestVersion')}
      </Button>
    </>
  )
}

async function deleteSavedFiles() {
  // Without a network, the saved files are the only copy of the app. sw.js is
  // never saved, so this request always goes to the network.
  const response = await fetch('/sw.js', {
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`sw.js: ${response.status}`)

  // Browsers have service workers and caches only on https and localhost.
  if (!('serviceWorker' in navigator)) return
  const registrations = await navigator.serviceWorker.getRegistrations()
  await Promise.all(registrations.map((item) => item.unregister()))
  const cacheNames = await caches.keys()
  await Promise.all(cacheNames.map((name) => caches.delete(name)))
}
