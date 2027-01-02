import { useState } from 'react'
import type { BoardNote } from '@/api/types'
import { needsConfirmation } from '@/pages/boardFilters'

type Place = 'above' | 'below'

/**
 * The place of each note: above or below the line "You have seen the notes
 * below". It is decided once, when the note appears on the page, so that no note
 * moves while the page is open. A note that is added later is always above.
 */
export function useNotePlaces(
  notes: BoardNote[] | undefined,
  userId: string | undefined,
) {
  const [places, setPlaces] = useState<Record<string, Place> | null>(null)
  if (notes && userId) {
    const added = notes.filter(({ id }) => !places?.[id])
    if (!places || added.length > 0) {
      const getPlace = (note: BoardNote): Place =>
        places || note.isNew || needsConfirmation(note, userId)
          ? 'above'
          : 'below'
      setPlaces({
        ...places,
        ...Object.fromEntries(added.map((note) => [note.id, getPlace(note)])),
      })
    }
  }
  return (note: BoardNote) => places?.[note.id] ?? 'below'
}
