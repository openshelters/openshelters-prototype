import { Box, Heading, Progress, Skeleton, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useMyTasks } from '@/api/queries'
import type { Task } from '@/api/types'
import { StatusAlert } from '@/components/StatusAlert'
import { useNow } from '@/components/useNow'
import { useFormat } from '@/i18n/format'
import { TaskCard } from '@/pages/TaskCard'

/** The tasks of a volunteer for today, in the order of their time. */
export function ShiftPage() {
  const { t } = useTranslation()
  const { formatDate } = useFormat()
  const { data: tasks } = useMyTasks()
  const now = useNow()

  const isOverdue = ({ dueAt, result }: Task) =>
    !result && new Date(dueAt) < now
  const overdueCount = tasks?.filter(isOverdue).length ?? 0

  return (
    <Stack
      as="main"
      flex="1"
      minW="0"
      maxW="3xl"
      gap="4"
      p="4"
      aria-busy={!tasks}
    >
      <Box>
        <Heading as="h1" size="2xl">
          {t('section.shift')}
        </Heading>
        <Text color="fg.muted">
          {formatDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </Box>
      {overdueCount > 0 && (
        <StatusAlert status="overdue">
          {t('shift.overdue', { count: overdueCount })}
        </StatusAlert>
      )}
      {tasks ? <ShiftProgress tasks={tasks} /> : <Skeleton height="12" />}
      <Stack as="ul" gap="3" listStyleType="none">
        {tasks
          ? tasks.map((task) => (
              <TaskCard key={task.id} task={task} isOverdue={isOverdue(task)} />
            ))
          : Array.from({ length: 4 }, (_, index) => (
              <Skeleton as="li" key={index} height="48" />
            ))}
      </Stack>
    </Stack>
  )
}

/** Every result finishes a task; the tasks that were not done are also counted. */
function ShiftProgress({ tasks }: { tasks: Task[] }) {
  const { t } = useTranslation()
  const total = tasks.length
  const count = (type: string) =>
    tasks.filter(({ result }) => result?.type === type).length
  const finished = tasks.filter(({ result }) => result).length
  const notNeeded = count('notNeeded')
  const cannotBeDone = count('cannotBeDone')
  const summary =
    finished === total
      ? t('shift.allFinished')
      : t('shift.progress', { finished, total })

  return (
    <Stack gap="2">
      <Box aria-live="polite">
        <Text fontWeight="semibold">{summary}</Text>
        {/* The place is always there: the tasks below do not move. */}
        <Text color="fg.muted" textStyle="sm" minH="5">
          {[
            notNeeded > 0 && t('shift.notNeeded', { count: notNeeded }),
            cannotBeDone > 0 &&
              t('shift.cannotBeDone', { count: cannotBeDone }),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </Box>
      <Progress.Root value={finished} max={total} colorPalette="green">
        <Progress.Track aria-label={summary}>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
    </Stack>
  )
}
