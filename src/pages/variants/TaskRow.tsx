import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Span,
  Stack,
  Text,
} from '@chakra-ui/react'
import { Check, HandHeart } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Person, Task } from '@/api/types'
import { SafetyWarningIcons, SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import type { TaskAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { useTaskActions } from '@/pages/useTaskActions'
import { useRole } from '@/shell/role'

type RowProps = {
  task: Task
  user: Person
  alert: TaskAlert | null
  isSelected: boolean
  onSelect: () => void
}

/** a: one line with columns. The columns of all rows are aligned. */
export function TableRow({
  task,
  user,
  alert,
  isSelected,
  onSelect,
}: RowProps) {
  const { t } = useTranslation()
  const { role } = useRole()
  const { type, place, animal, takenBy, result } = task
  const warnings = animal?.warnings ?? []
  const status = alert ? (
    <TaskAlertLabel alert={alert} />
  ) : (
    result && <TaskResultLabel type={result.type} />
  )
  const owner = takenBy && (
    <Text color="fg.muted" textStyle="sm" overflowWrap="anywhere">
      {takenBy.id === user.id ? (
        t('task.ownerIsYou')
      ) : (
        <bdi>{takenBy.name}</bdi>
      )}
    </Text>
  )
  return (
    <Row isSelected={isSelected}>
      <Grid
        templateColumns={{
          base: '4.5rem minmax(0, 1fr) minmax(0, 1.3fr) 6.5rem',
          '2xl':
            '5rem minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 1.2fr) minmax(0, 1fr) 6.5rem',
        }}
        columnGap={{ base: '3', '2xl': '5' }}
        alignItems="center"
        minH="16"
        px="4"
        py="2"
      >
        <TaskTime task={task} />
        <Box minW="0">
          <HStack gap="2">
            <TaskName type={type} isSelected={isSelected} onSelect={onSelect} />
            {role === 'staff' && task.isForVolunteers && (
              <Box
                asChild
                flexShrink="0"
                color="fg.muted"
                role="img"
                aria-label={t('task.forVolunteers')}
              >
                <HandHeart size="16" />
              </Box>
            )}
          </HStack>
          <HStack hideFrom="2xl" columnGap="2" rowGap="1" wrap="wrap" mt="0.5">
            <Text color="fg.muted" textStyle="sm" dir="auto">
              {place}
            </Text>
            {status}
          </HStack>
        </Box>
        <HStack gap="3" minW="0">
          {animal && (
            <>
              <AnimalPhoto
                animal={animal}
                boxSize={{ base: '10', '2xl': '9' }}
                flexShrink="0"
              />
              <Stack gap={{ base: '1', '2xl': '0' }} minW="0">
                <Text overflowWrap="anywhere">
                  <bdi>{animal.name}</bdi>
                  {animal.cage && (
                    <Span
                      color="fg.muted"
                      textStyle="sm"
                      ms={{ base: '2', '2xl': '0' }}
                      display={{ base: 'inline', '2xl': 'block' }}
                    >
                      {t('animal.cage', { cage: animal.cage })}
                    </Span>
                  )}
                </Text>
                <Box hideFrom="2xl">
                  <SafetyWarnings warnings={warnings} />
                </Box>
              </Stack>
            </>
          )}
        </HStack>
        <Box hideBelow="2xl">
          <SafetyWarnings warnings={warnings} />
        </Box>
        <Text hideBelow="2xl" color="fg.muted" dir="auto">
          {place}
        </Text>
        <Stack hideBelow="2xl" gap="1" align="flex-start">
          {status}
          {owner}
        </Stack>
        <Flex justify="flex-end">
          <RowButton task={task} user={user} />
          {/* A task of another person has no button in the list. */}
          {takenBy && (takenBy.id !== user.id || result) && (
            <Box hideFrom="2xl" flex="1">
              {owner}
            </Box>
          )}
        </Flex>
      </Grid>
    </Row>
  )
}

/** c: two short lines, without buttons: the panel next to the list has them. */
export function InboxRow({
  task,
  user,
  alert,
  isSelected,
  onSelect,
}: RowProps) {
  const { type, place, animal, takenBy, result } = task
  return (
    <Row isSelected={isSelected}>
      <Grid
        templateColumns="4.5rem minmax(0, 1fr) auto"
        columnGap="3"
        alignItems="center"
        minH="15"
        px="4"
        py="2"
      >
        <TaskTime task={task} />
        <Box minW="0">
          <TaskName type={type} isSelected={isSelected} onSelect={onSelect} />
          <HStack gap="1.5" color="fg.muted" textStyle="sm">
            <Text overflowWrap="anywhere">
              <bdi>{animal?.name ?? place}</bdi>
              {takenBy && takenBy.id !== user.id && (
                <>
                  {' · '}
                  <bdi>{takenBy.name}</bdi>
                </>
              )}
            </Text>
            {animal && (
              <HStack
                gap="1"
                color="fg.error"
                flexShrink="0"
                css={{ '& svg': { boxSize: '4' } }}
              >
                <SafetyWarningIcons warnings={animal.warnings} />
              </HStack>
            )}
          </HStack>
        </Box>
        {alert && <TaskAlertLabel alert={alert} />}
        {result && <TaskResultLabel type={result.type} />}
      </Grid>
    </Row>
  )
}

/** A click anywhere in the row opens the task (TaskName). */
function Row({
  isSelected,
  children,
}: {
  isSelected: boolean
  children: ReactNode
}) {
  return (
    <Box
      as="li"
      position="relative"
      bg={isSelected ? 'bg.muted' : undefined}
      _hover={isSelected ? undefined : { bg: 'bg.subtle' }}
    >
      {isSelected && (
        <Box
          position="absolute"
          insetY="0"
          insetStart="0"
          width="1"
          bg="colorPalette.solid"
        />
      )}
      {children}
    </Box>
  )
}

function TaskTime({ task: { dueAt, result } }: { task: Task }) {
  const { formatTime } = useFormat()
  return (
    <Text
      fontWeight="semibold"
      whiteSpace="nowrap"
      color={result ? 'fg.muted' : undefined}
    >
      {formatTime(new Date(dueAt))}
    </Text>
  )
}

function TaskName({
  type,
  isSelected,
  onSelect,
}: {
  type: Task['type']
  isSelected: boolean
  onSelect: () => void
}) {
  const { t } = useTranslation()
  const Icon = taskIcons[type]
  return (
    <HStack
      as="button"
      gap="2"
      minW="0"
      cursor="pointer"
      textAlign="start"
      fontWeight="semibold"
      aria-current={isSelected}
      onClick={onSelect}
      outline="none"
      // The whole row is the button.
      _before={{ content: '""', position: 'absolute', inset: '0' }}
      _focusVisible={{
        _before: {
          outline: '2px solid',
          outlineColor: 'colorPalette.focusRing',
          outlineOffset: '-2px',
        },
      }}
    >
      <Box asChild flexShrink="0">
        <Icon size="18" />
      </Box>
      <Span overflowWrap="anywhere">{t(`task.type.${type}`)}</Span>
    </HStack>
  )
}

/** The one most frequent action. The panel has all of them. */
function RowButton({ task, user }: { task: Task; user: Person }) {
  const { t } = useTranslation()
  const actions = useTaskActions(task, user)
  const { takenBy, result } = task
  if (result || (takenBy && takenBy.id !== user.id)) return null
  return (
    <Button
      {...taskButtonStyle}
      variant="outline"
      bg="bg"
      width="full"
      // Above the button that fills the row.
      position="relative"
      loading={actions.isSavingOwner}
      onClick={takenBy ? actions.markDone : actions.take}
    >
      {takenBy && <Check />}
      {t(takenBy ? 'task.result.done' : 'task.take')}
    </Button>
  )
}
