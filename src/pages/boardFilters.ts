import type { BoardNote } from '@/api/types'

export const noteSubjects = ['all', 'animals', 'general'] as const
export const noteKinds = ['important', 'unread', 'mine'] as const
export const noteTimes = ['current', 'past'] as const

export type BoardFilters = {
  about: (typeof noteSubjects)[number]
  /** Notes of at least one of these kinds. Empty: all notes. */
  show: (typeof noteKinds)[number][]
  when: (typeof noteTimes)[number]
}

export const noFilters: BoardFilters = {
  about: 'all',
  show: [],
  when: 'current',
}

export const isPast = ({ showUntil }: BoardNote, now: Date) =>
  new Date(showUntil) < now

/** The user still has to confirm that they have read this important note. */
export const needsConfirmation = (
  { isImportant, author, readBy }: BoardNote,
  userId: string,
) =>
  isImportant &&
  author.id !== userId &&
  !readBy.some((reader) => reader.id === userId)

/** The notes that match the search text and every group of filters. */
export function findNotes(
  notes: BoardNote[],
  search: string,
  { about, show, when }: BoardFilters,
  {
    userId,
    now,
    isUnread,
    generalName,
  }: {
    userId: string
    now: Date
    isUnread: (note: BoardNote) => boolean
    /** The title of a general note in the language of the user. */
    generalName: string
  },
) {
  const text = search.trim().toLowerCase()
  return notes.filter((note) => {
    const { animal, author, isImportant } = note
    return (
      [note.text, animal?.name ?? generalName, author.name].some((value) =>
        value.toLowerCase().includes(text),
      ) &&
      (about === 'all' || (about === 'animals') === (animal !== null)) &&
      (show.length === 0 ||
        (show.includes('important') && isImportant) ||
        (show.includes('unread') && isUnread(note)) ||
        (show.includes('mine') && author.id === userId)) &&
      (when === 'past') === isPast(note, now)
    )
  })
}
