import { Pencil, Trash2 } from 'lucide-react'

/** What the author can do with a note. The phone has it in a sheet. */
export const noteActions = [
  { name: 'edit', Icon: Pencil },
  { name: 'remove', Icon: Trash2 },
] as const
export type NoteAction = (typeof noteActions)[number]['name']
