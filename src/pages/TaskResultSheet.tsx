import { Box, Button, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import {
  taskResultTypes,
  type NewTaskResult,
  type Task,
  type TaskResultType,
} from '@/api/types'
import { DraftField } from '@/components/DraftField'
import { Sheet } from '@/components/Sheet'
import { StatusAlert } from '@/components/StatusAlert'
import type { Draft } from '@/components/useDraft'
import { ChoiceCards } from '@/pages/ChoiceCards'
import { taskButtonStyle } from '@/pages/taskButtonStyle'

/** The chosen answer. `removed` removes a saved result. */
export type ResultChoice = TaskResultType | 'removed'

/**
 * The results that are not the button "Done" of a task, with a comment. It also
 * changes or removes a saved result.
 */
export function TaskResultSheet({
  task: { type, animal, result },
  isOpen,
  onClose,
  choice,
  onChoose,
  draft,
  isSaving,
  hasError,
  onSave,
}: {
  task: Task
  isOpen: boolean
  onClose: () => void
  /** null: nothing is chosen yet. */
  choice: ResultChoice | null
  onChoose: (choice: ResultChoice) => void
  draft: Draft
  isSaving: boolean
  hasError: boolean
  /** Returns false when the result was not sent. */
  onSave: (result: NewTaskResult | null) => Promise<boolean>
}) {
  const { t } = useTranslation()
  const taskName = t(`task.type.${type}`)
  const title = t(result ? 'task.change' : 'task.notDone')
  const hasComment = choice === 'notNeeded' || choice === 'cannotBeDone'
  const comment = hasComment ? draft.text.trim() : ''

  const options = [
    // "Done" is on the card of a task without a result.
    ...taskResultTypes
      .filter((option) => option !== 'done' || result)
      .map((option) => ({
        value: option,
        title: t(`task.result.${option}`),
        description: t(`task.resultDescription.${option}`),
      })),
    ...(result
      ? [
          {
            value: 'removed' as const,
            title: t('task.removeResult'),
            description: t('task.removeResultDescription'),
          },
        ]
      : []),
  ]

  const canSave =
    choice !== null &&
    (choice !== 'cannotBeDone' || comment !== '') &&
    // Something has changed.
    (choice !== result?.type || comment !== result.comment)

  const save = async () => {
    if (!choice) return
    const isSaved = await onSave(
      choice === 'removed' ? null : { type: choice, comment },
    )
    if (isSaved) onClose()
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      // The answers and the comment need more than 60% of a phone.
      isFull
      action={
        <Button
          {...taskButtonStyle}
          flex="1"
          disabled={!canSave}
          loading={isSaving}
          onClick={() => void save()}
        >
          {t('action.save')}
        </Button>
      }
    >
      <Stack gap="4">
        <Text color="fg.muted">
          {animal
            ? t('task.about', { task: taskName, name: animal.name })
            : taskName}
        </Text>
        <Stack gap={hasError ? '4' : '0'}>
          <Box role="alert">
            {hasError && (
              <StatusAlert status="warning">
                {t(hasComment ? 'task.notSent' : 'task.notSaved')}
              </StatusAlert>
            )}
          </Box>
          <ChoiceCards
            label={title}
            isLabelHidden
            options={options}
            value={choice}
            onChange={onChoose}
            isDisabled={isSaving}
          />
        </Stack>
        {hasComment && (
          <DraftField label={t(`task.comment.${choice}`)} draft={draft} />
        )}
      </Stack>
    </Sheet>
  )
}
