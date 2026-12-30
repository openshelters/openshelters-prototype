import { useTranslation } from 'react-i18next'
import { useSetTaskOwner } from '@/api/queries'
import type { Person, Task } from '@/api/types'
import { showToast } from '@/components/toast'

/** Takes, returns or releases a task, with a message and Undo. */
export function useChangeTaskOwner({ id, takenBy }: Task) {
  const { t } = useTranslation()
  const setOwner = useSetTaskOwner(id)

  const showError = () => showToast(t('task.ownerNotSaved'))

  /** Returns false when the change was not sent. */
  const change = async (
    next: Person | null,
    message: 'taken' | 'returned' | 'released',
  ) => {
    try {
      await setOwner.mutateAsync(next)
    } catch {
      return false
    }
    showToast(t(`task.${message}`), () => {
      setOwner.mutateAsync(takenBy).catch(showError)
    })
    return true
  }

  return {
    change,
    /** For a change without a sheet, which could show the error. */
    changeAtOnce: async (...args: Parameters<typeof change>) => {
      if (!(await change(...args))) showError()
    },
    isSaving: setOwner.isPending,
    hasError: setOwner.isError,
    /** Removes the error of an earlier attempt. */
    resetError: setOwner.reset,
  }
}
