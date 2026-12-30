import { Box, Button, Span, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import {
  taskResultTypes,
  type Task,
  type TaskResult,
  type TaskResultType,
} from '@/api/types'
import { DraftField } from '@/components/DraftField'
import { Sheet } from '@/components/Sheet'
import { StatusAlert } from '@/components/StatusAlert'
import type { Draft } from '@/components/useDraft'
import type { useSheet } from '@/components/useSheet'

const buttonSize = { base: 'lg', md: 'md', _pointerCoarse: 'lg' } as const

type SheetContent = `${'result' | 'notNeeded' | 'cannotBeDone'}:${string}`

/**
 * The results that are not the button "Done" of a task: first the list of
 * results, then a comment. It also changes or removes a saved result.
 */
export function TaskResultSheet({
  task: { id, type, animal, result },
  sheet,
  draft,
  isSaving,
  hasError,
  onSave,
  onSaveAtOnce,
}: {
  task: Task
  sheet: ReturnType<typeof useSheet<SheetContent>>
  draft: Draft
  isSaving: boolean
  hasError: boolean
  /** Returns false when the result was not sent. */
  onSave: (result: TaskResult) => Promise<boolean>
  /** For a result without a comment. It shows the error itself. */
  onSaveAtOnce: (result: TaskResult | null) => Promise<void>
}) {
  const { t } = useTranslation()
  const content = sheet.content.split(':')[0] as
    'result' | 'notNeeded' | 'cannotBeDone'
  const taskName = t(`task.type.${type}`)

  const openForm = (next: 'notNeeded' | 'cannotBeDone') => {
    // The saved comment is there to be changed.
    if (!draft.text && result?.comment) draft.setText(result.comment)
    sheet.open(`${next}:${id}`)
  }

  const choose = (next: TaskResultType | null) => {
    if (next === 'notNeeded' || next === 'cannotBeDone') return openForm(next)
    sheet.close()
    void onSaveAtOnce(next && { type: next, comment: '' })
  }

  const saveForm = async () => {
    if (content === 'result') return
    const isSaved = await onSave({ type: content, comment: draft.text.trim() })
    if (isSaved) sheet.close()
  }

  // "Done" is on the card of a task without a result.
  const options = taskResultTypes.filter(
    (option) => option !== 'done' || (result && result.type !== 'done'),
  )

  return (
    <Sheet
      isOpen={sheet.isOpen}
      onClose={sheet.close}
      title={
        content === 'result'
          ? t(result ? 'task.change' : 'task.notDone')
          : t(`task.result.${content}`)
      }
      action={
        content !== 'result' && (
          <Button
            flex="1"
            size={buttonSize}
            disabled={content === 'cannotBeDone' && !draft.text.trim()}
            loading={isSaving}
            onClick={() => void saveForm()}
          >
            {t('action.save')}
          </Button>
        )
      }
    >
      <Stack gap="4">
        <Text color="fg.muted">
          {animal
            ? t('task.about', { task: taskName, name: animal.name })
            : taskName}
        </Text>
        {content === 'result' ? (
          <Stack gap="2">
            {options.map((option) => (
              <Option
                key={option}
                title={t(`task.result.${option}`)}
                description={t(`task.resultDescription.${option}`)}
                onClick={() => choose(option)}
              />
            ))}
            {result && (
              <Option
                title={t('task.removeResult')}
                description={t('task.removeResultDescription')}
                onClick={() => choose(null)}
              />
            )}
          </Stack>
        ) : (
          <>
            <Box role="alert">
              {hasError && (
                <StatusAlert status="warning">{t('task.notSent')}</StatusAlert>
              )}
            </Box>
            <DraftField label={t(`task.comment.${content}`)} draft={draft} />
          </>
        )}
      </Stack>
    </Sheet>
  )
}

function Option({
  title,
  description,
  onClick,
}: {
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <Button
      variant="outline"
      justifyContent="flex-start"
      textAlign="start"
      height="auto"
      minH="11"
      px="4"
      py="2.5"
      whiteSpace="normal"
      onClick={onClick}
    >
      <Stack gap="0.5">
        <Span>{title}</Span>
        <Span color="fg.muted" fontWeight="normal">
          {description}
        </Span>
      </Stack>
    </Button>
  )
}
