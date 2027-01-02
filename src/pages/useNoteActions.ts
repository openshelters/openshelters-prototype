import { useTranslation } from 'react-i18next'
import {
  useRemoveBoardNote,
  useRestoreBoardNote,
  useSetBoardNoteRead,
} from '@/api/queries'
import type { BoardNote, Person } from '@/api/types'
import { showToast } from '@/components/toast'

/** The changes of a note that happen at once, with a message and Undo. */
export function useNoteActions(user: Person | undefined) {
  const { t } = useTranslation()
  const setRead = useSetBoardNoteRead(user)
  const removeNote = useRemoveBoardNote()
  const restoreNote = useRestoreBoardNote()

  const showError = () => showToast(t('board.notSaved'))

  return {
    confirm: ({ id: noteId }: BoardNote) => {
      setRead
        .mutateAsync({ noteId, isRead: true })
        .then(() =>
          showToast(t('board.confirmSaved'), () => {
            setRead.mutateAsync({ noteId, isRead: false }).catch(showError)
          }),
        )
        .catch(showError)
    },
    /** Resolves after the note has disappeared. */
    remove: async (note: BoardNote, onUndo?: () => void) => {
      try {
        await removeNote.mutateAsync(note.id)
      } catch {
        showError()
        return
      }
      showToast(t('board.removed'), () => {
        restoreNote.mutateAsync(note).then(onUndo).catch(showError)
      })
    },
    /** Undo for a new note: no message, because the form has its text again. */
    removeAtOnce: (noteId: string, onRemoved: () => void) => {
      removeNote.mutateAsync(noteId).then(onRemoved).catch(showError)
    },
  }
}
