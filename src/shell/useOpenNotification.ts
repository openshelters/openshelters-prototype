import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Opens the page of a notification that the user tapped (notification-click.js). */
export function useOpenNotification() {
  const navigate = useNavigate()
  const isSheetOpen = Boolean(useLocation().state?.sheet)

  useEffect(() => {
    // Browsers have service workers only on https and localhost.
    if (!('serviceWorker' in navigator)) return
    const open = ({ data }: MessageEvent) => {
      if (data?.type !== 'openNotification') return
      // The page takes the place of an open sheet: useSheet.ts.
      void navigate(data.url, { replace: isSheetOpen })
    }
    navigator.serviceWorker.addEventListener('message', open)
    return () => navigator.serviceWorker.removeEventListener('message', open)
  }, [navigate, isSheetOpen])
}
