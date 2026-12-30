import { useState } from 'react'
import { Box, Button, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import type { Task } from '@/api/types'
import { Sheet } from '@/components/Sheet'
import { StatusAlert } from '@/components/StatusAlert'
import { ChoiceCards } from '@/pages/ChoiceCards'
import { taskButtonStyle } from '@/pages/taskButtonStyle'

/**
 * Makes a task free that another person took. For a medication task, the user
 * first says whether the dose was given, because a second dose can harm the
 * animal.
 */
export function TaskReleaseSheet({
  task: { type, animal, takenBy },
  isOpen,
  onClose,
  isSaving,
  hasError,
  onRelease,
  onDoseGiven,
}: {
  task: Task
  isOpen: boolean
  onClose: () => void
  isSaving: boolean
  hasError: boolean
  onRelease: () => void
  /** Only for a medication task: the other person has given the dose. */
  onDoseGiven: () => void
}) {
  const { t } = useTranslation()
  const [answer, setAnswer] = useState<'given' | 'notGiven' | null>(null)
  // Every way to close the sheet clears the answer: the next time, the user has
  // to ask again.
  if (!isOpen && answer) setAnswer(null)

  // While the sheet closes, the task is already free: the last name stays.
  const [lastName, setLastName] = useState(takenBy?.name)
  if (takenBy && takenBy.name !== lastName) setLastName(takenBy.name)

  const isMedication = type === 'medication'
  const taskName = t(`task.type.${type}`)
  const name = lastName ?? ''

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('task.release')}
      action={
        <Button
          {...taskButtonStyle}
          flex="1"
          disabled={isMedication && !answer}
          loading={isSaving}
          onClick={answer === 'given' ? onDoseGiven : onRelease}
        >
          {t(isMedication ? 'action.save' : 'task.release')}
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
              <StatusAlert status="danger">
                {t('task.ownerNotSaved')}
              </StatusAlert>
            )}
          </Box>
          <StatusAlert status="warning">
            {isMedication
              ? t('task.releaseDoseWarning', { name })
              : t('task.releaseWarning', { name })}
          </StatusAlert>
        </Stack>
        {isMedication && (
          <ChoiceCards
            label={t('task.releaseDoseQuestion')}
            options={[
              {
                value: 'given',
                title: t('task.releaseDoseGiven'),
                description: t('task.releaseDoseGivenDescription'),
              },
              {
                value: 'notGiven',
                title: t('task.releaseDoseNotGiven'),
                description: t('task.releaseDoseNotGivenDescription'),
              },
            ]}
            value={answer}
            onChange={setAnswer}
            isDisabled={isSaving}
          />
        )}
      </Stack>
    </Sheet>
  )
}
