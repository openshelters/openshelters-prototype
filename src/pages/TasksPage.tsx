import { Box, Heading, Progress, Skeleton, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, useTasks } from '@/api/queries'
import type { Task } from '@/api/types'
import { StatusAlert } from '@/components/StatusAlert'
import { useNow } from '@/components/useNow'
import { useFormat } from '@/i18n/format'
import { TaskCard } from '@/pages/TaskCard'
import { useRole } from '@/shell/role'

/** The tasks that the user can see today, in the order of their time. */
export function TasksPage() {
  const { t } = useTranslation()
  const { formatDate } = useFormat()
  const { role } = useRole()
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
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
      aria-busy={!tasks || !user}
    >
      <Box>
        <Heading as="h1" size="2xl">
          {t('section.tasks')}
        </Heading>
        <Text color="fg.muted">
          {formatDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </Box>
      {overdueCount > 0 && (
        <StatusAlert status="overdue">
          {t('tasks.overdue', { count: overdueCount })}
        </StatusAlert>
      )}
      {tasks ? <TasksProgress tasks={tasks} /> : <Skeleton height="12" />}
      <Stack as="ul" gap="3" listStyleType="none">
        {tasks && user
          ? tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                user={user}
                isOverdue={isOverdue(task)}
              />
            ))
          : Array.from({ length: 4 }, (_, index) => (
              <Skeleton as="li" key={index} height="48" />
            ))}
      </Stack>
    </Stack>
  )
}

/** Every result finishes a task; the tasks that were not done are also counted. */
function TasksProgress({ tasks }: { tasks: Task[] }) {
  const { t } = useTranslation()
  const total = tasks.length
  const count = (type: string) =>
    tasks.filter(({ result }) => result?.type === type).length
  const finished = tasks.filter(({ result }) => result).length
  const notNeeded = count('notNeeded')
  const cannotBeDone = count('cannotBeDone')
  const summary =
    finished === total
      ? t('tasks.allFinished')
      : t('tasks.progress', { finished, total })

  return (
    <Stack gap="2">
      <Box aria-live="polite">
        <Text fontWeight="semibold">{summary}</Text>
        {/* The place is always there: the tasks below do not move. */}
        <Text color="fg.muted" textStyle="sm" minH="5">
          {[
            notNeeded > 0 && t('tasks.notNeeded', { count: notNeeded }),
            cannotBeDone > 0 &&
              t('tasks.cannotBeDone', { count: cannotBeDone }),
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
