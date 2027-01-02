import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, replace } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { queryClient } from '@/api/queries'
import { Toaster } from '@/components/Toaster'
import { AnimalPage } from '@/pages/AnimalPage'
import { AnimalsPage } from '@/pages/AnimalsPage'
import { BoardPage } from '@/pages/BoardPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { HelpArticlePage } from '@/pages/HelpArticlePage'
import { HelpPage } from '@/pages/HelpPage'
import { HomePage } from '@/pages/HomePage'
import { MedicalRecordPage } from '@/pages/MedicalRecordPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { TasksPage } from '@/pages/TasksPage'
import { AppShell } from '@/shell/AppShell'
import { RoleProvider } from '@/shell/RoleProvider'
import { loadRole } from '@/shell/role'
import { getStartPath, sections, type SectionId } from '@/shell/sections'

// A section moves out of this list when its real page is ready.
const comingSoon: SectionId[] = ['meds', 'intake']

// Add every new route to e2e/smoke.spec.ts too.
const router = createBrowserRouter([
  {
    Component: AppShell,
    // For an error in the shell itself.
    ErrorBoundary: ErrorPage,
    // Nothing is on the screen until the address "/" has opened the start page.
    HydrateFallback: () => null,
    children: [
      {
        // For an error on a page: the navigation stays, so the user can also
        // open another section.
        ErrorBoundary: ErrorPage,
        children: [
          {
            path: '/',
            // Opens the start page of the role. It is a loader and not a
            // component, so that it runs before the navigation is on the screen:
            // a later redirect closes a sheet that the user has just opened.
            // `replace`, so that Back does not return to "/" and open it again.
            loader: () => replace(getStartPath(loadRole())),
          },
          ...comingSoon.map((section) => ({
            path: sections[section].path,
            element: <ComingSoonPage section={section} />,
          })),
          { path: sections.home.path, Component: HomePage },
          {
            path: sections.tasks.path,
            Component: TasksPage,
            children: [
              { path: ':taskId/help/:articleId', Component: HelpArticlePage },
            ],
          },
          {
            path: sections.help.path,
            Component: HelpPage,
            children: [{ path: ':articleId', Component: HelpArticlePage }],
          },
          { path: sections.board.path, Component: BoardPage },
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
