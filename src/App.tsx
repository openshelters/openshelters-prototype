import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from '@/components/Toaster'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { ExampleNestedPage } from '@/pages/ExampleNestedPage'
import { ExamplesPage } from '@/pages/ExamplesPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StartPage } from '@/pages/StartPage'
import { AppShell } from '@/shell/AppShell'
import { RoleProvider } from '@/shell/RoleProvider'
import { sections, type SectionId } from '@/shell/sections'

// A section moves out of this list when its real page is ready.
const comingSoon: SectionId[] = [
  'shift',
  'home',
  'animals',
  'tasks',
  'meds',
  'intake',
  'board',
  'help',
]

// Add every new route to e2e/smoke.spec.ts too.
const router = createBrowserRouter([
  {
    Component: AppShell,
    // For an error in the shell itself.
    ErrorBoundary: ErrorPage,
    children: [
      {
        // For an error on a page: the navigation stays, so the user can also
        // open another section.
        ErrorBoundary: ErrorPage,
        children: [
          { path: '/', Component: StartPage },
          ...comingSoon.map((section) => ({
            path: sections[section].path,
            element: <ComingSoonPage section={section} />,
          })),
          {
            path: '/examples',
            Component: ExamplesPage,
            children: [{ path: 'nested', Component: ExampleNestedPage }],
          },
          // Every other address.
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])

export function App() {
  return (
    <RoleProvider>
      <RouterProvider router={router} />
      <Toaster />
    </RoleProvider>
  )
}
