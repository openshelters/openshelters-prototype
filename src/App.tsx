import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { queryClient } from '@/api/queries'
import { Toaster } from '@/components/Toaster'
import { AnimalPage } from '@/pages/AnimalPage'
import { AnimalsPage } from '@/pages/AnimalsPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { MedicalRecordPage } from '@/pages/MedicalRecordPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StartPage } from '@/pages/StartPage'
import { TasksPage } from '@/pages/TasksPage'
import { CardGallery } from '@/pages/variants/CardGallery'
import { TaskVariantPage } from '@/pages/variants/TaskVariantPage'
import { AppShell } from '@/shell/AppShell'
import { RoleProvider } from '@/shell/RoleProvider'
import { sections, type SectionId } from '@/shell/sections'

// A section moves out of this list when its real page is ready.
const comingSoon: SectionId[] = ['home', 'meds', 'intake', 'board', 'help']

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
          { path: sections.tasks.path, Component: TasksPage },
          // Variants of the desktop layout, until the owner chooses one.
          { path: '/tasks/a1', element: <TaskVariantPage rows="lines" /> },
          { path: '/tasks/a2', element: <TaskVariantPage rows="cards" /> },
          { path: '/tasks/k', element: <TaskVariantPage rows="k" /> },
          {
            path: '/tasks/k-panel',
            element: <TaskVariantPage rows="kPanel" />,
          },
          {
            path: '/tasks/k-beside',
            element: <TaskVariantPage rows="kBeside" />,
          },
          { path: '/tasks/cards', Component: CardGallery },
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
