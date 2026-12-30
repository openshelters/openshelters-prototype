import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { queryClient } from '@/api/queries'
import { Toaster } from '@/components/Toaster'
import { AnimalPage } from '@/pages/AnimalPage'
import { AnimalsPage } from '@/pages/AnimalsPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { ExampleNestedPage } from '@/pages/ExampleNestedPage'
import { ExamplesPage } from '@/pages/ExamplesPage'
import { MedicalRecordPage } from '@/pages/MedicalRecordPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StartPage } from '@/pages/StartPage'
import { AppShell } from '@/shell/AppShell'
import { RoleProvider } from '@/shell/RoleProvider'
import { sections, type SectionId } from '@/shell/sections'

// A section moves out of this list when its real page is ready.
const comingSoon: SectionId[] = [
  'shift',
  'home',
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
            path: sections.animals.path,
            Component: AnimalsPage,
            children: [
              { path: ':animalId', Component: AnimalPage },
              {
                path: ':animalId/medical-record',
                Component: MedicalRecordPage,
              },
            ],
          },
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
    <QueryClientProvider client={queryClient}>
      <RoleProvider>
        <RouterProvider router={router} />
        <Toaster />
      </RoleProvider>
    </QueryClientProvider>
  )
}
