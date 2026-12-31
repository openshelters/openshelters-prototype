import { useTranslation } from 'react-i18next'
import { useSetTaskResult } from '@/api/queries'
import {
  taskResultTypes,
  type NewTaskResult,
  type Person,
  type Task,
} from '@/api/types'
import { showToast, toaster } from '@/components/toast'
import { useDraft } from '@/components/useDraft'
import { useSheet } from '@/components/useSheet'
import { TaskReleaseSheet } from '@/pages/TaskReleaseSheet'
import { TaskResultSheet, type ResultChoice } from '@/pages/TaskResultSheet'
import { useChangeTaskOwner } from '@/pages/useChangeTaskOwner'

const resultChoices: ResultChoice[] = [...taskResultTypes, 'removed']

/**
 * Everything that the user can do with a task. `sheets` must be on the page once
 * for each task, for `openResult` and `openRelease`.
 */
export function useTaskActions(task: Task, user: Person) {
  const { t } = useTranslation()
  const { id, result } = task
  const sheet = useSheet(
    `result:${id}`,
    ...resultChoices.map((choice) => `${choice}:${id}` as const),
  )
  const draft = useDraft(`result:${id}`)
  const setResult = useSetTaskResult(id, user)
  const releaseSheet = useSheet(`release:${id}`)
  const owner = useChangeTaskOwner(task)

  /** Returns false when the result was not sent. */
  const saveResult = async (next: NewTaskResult | null) => {
    try {
      await setResult.mutateAsync(next)
    } catch {
      return false
    }
    const { comment } = next ?? { comment: '' }
    if (comment) draft.setText('')
    showToast(t(`task.saved.${next?.type ?? 'removed'}`), () => {
      // The text is not lost: it is in the form again.
      if (comment) draft.setText(comment)
      setResult.mutateAsync(result).catch(showError)
    })
    return true
  }

  const showError = () => showToast(t('task.notSaved'))

  /** For a result without a form, which could show the error. */
  const saveAtOnce = async (next: NewTaskResult | null) => {
    if (!(await saveResult(next))) showError()
  }

  const openSheet = () => {
    // The message of the last action would cover a result in the sheet.
    toaster.dismiss()
    // An error of an earlier attempt.
    setResult.reset()
    // The saved comment is there to be changed.
    if (!draft.text && result?.comment) draft.setText(result.comment)
    sheet.open(`${result?.type ?? 'result'}:${id}`)
  }

  const openReleaseSheet = () => {
    toaster.dismiss()
    setResult.reset()
    owner.resetError()
    releaseSheet.open(`release:${id}`)
  }

  const release = async () => {
    if (await owner.change(null, 'released')) releaseSheet.close()
  }

  const saveDoseGiven = async () => {
    if (await saveResult({ type: 'done', comment: '' })) releaseSheet.close()
  }

  const sheets = (
    <>
      <TaskResultSheet
        task={task}
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        choice={
          resultChoices.find((choice) => sheet.content === `${choice}:${id}`) ??
          null
        }
        onChoose={(choice) => sheet.open(`${choice}:${id}`)}
        draft={draft}
        isSaving={setResult.isPending}
        hasError={setResult.isError}
        onSave={saveResult}
      />
      <TaskReleaseSheet
        task={task}
        isOpen={releaseSheet.isOpen}
        onClose={releaseSheet.close}
        isSaving={owner.isSaving || setResult.isPending}
        hasError={owner.hasError || setResult.isError}
        onRelease={() => void release()}
        onDoseGiven={() => void saveDoseGiven()}
      />
    </>
  )

  return {
    isSavingOwner: owner.isSaving,
    take: () => void owner.changeAtOnce(user, 'taken'),
    giveBack: () => void owner.changeAtOnce(null, 'returned'),
    markDone: () => void saveAtOnce({ type: 'done', comment: '' }),
    openResult: openSheet,
    openRelease: openReleaseSheet,
    sheets,
  }
}
