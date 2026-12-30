import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SettingsPage } from '@/pages/SettingsPage'

// Add every new route to e2e/smoke.spec.ts too.
const router = createBrowserRouter([
  { path: '/', Component: HomePage },
  { path: '/settings', Component: SettingsPage },
  // Every other address.
  { path: '*', Component: NotFoundPage },
])

export function App() {
  return <RouterProvider router={router} />
}
