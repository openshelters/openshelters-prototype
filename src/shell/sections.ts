import {
  CalendarCheck,
  ClipboardPlus,
  House,
  LifeBuoy,
  PawPrint,
  Pill,
  Pin,
  SquareCheckBig,
} from 'lucide-react'
import type { Role } from '@/shell/role'

/** All sections of the app. The name of each one is the text `section.<id>`. */
export const sections = {
  shift: { path: '/shift', Icon: CalendarCheck },
  home: { path: '/home', Icon: House },
  animals: { path: '/animals', Icon: PawPrint },
  tasks: { path: '/tasks', Icon: SquareCheckBig },
  meds: { path: '/meds', Icon: Pill },
  intake: { path: '/intake', Icon: ClipboardPlus },
  board: { path: '/board', Icon: Pin },
  help: { path: '/help', Icon: LifeBuoy },
}

export type SectionId = keyof typeof sections

type RoleNavigation = {
  /** In the bottom bar and in the navigation rail, next to Menu. */
  main: SectionId[]
  /** Only in Menu and in the sidebar, after the main sections. */
  other: SectionId[]
  start: SectionId
}

// docs/milestone-1.md → Sections. The role changes only the navigation: every
// page opens for every role.
export const navigation: Record<Role, RoleNavigation> = {
  volunteer: {
    main: ['shift', 'animals', 'help'],
    other: ['board'],
    start: 'shift',
  },
  staff: {
    main: ['home', 'animals', 'tasks', 'meds'],
    other: ['intake', 'board', 'help'],
    // Until Home is built.
    start: 'animals',
  },
}

export const getStartPath = (role: Role) =>
  sections[navigation[role].start].path
