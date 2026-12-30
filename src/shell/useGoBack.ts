import { useNavigate } from 'react-router'

/**
 * Back in the app: opens the previous screen. After a direct link there is no
 * previous screen, so it opens the parent section.
 */
export function useGoBack(parentPath: string) {
  const navigate = useNavigate()
  return () => {
    // React Router saves the position of each page in the history here; the
    // first page of the app has 0. It is not in the documentation of React
    // Router, so e2e/nested.spec.ts checks it.
    const hasPrevious = window.history.state?.idx > 0
    if (hasPrevious) void navigate(-1)
    else void navigate(parentPath, { replace: true })
  }
}
