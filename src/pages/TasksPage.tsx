import {
  Box,
  Flex,
  Heading,
  Progress,
  Skeleton,
  Stack,
  Text,
} from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { useCurrentUser, useTasks } from '@/api/queries'
import type { Task } from '@/api/types'
import { FilterGroup } from '@/components/FilterGroup'
import { FilterSheet } from '@/components/FilterSheet'
import { NothingFound } from '@/components/NothingFound'
import { QueryBar } from '@/components/QueryBar'
import { StatusAlert } from '@/components/StatusAlert'
import { useHistoryState } from '@/components/useHistoryState'
import { useNow } from '@/components/useNow'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { TaskCard } from '@/pages/TaskCard'
import {
  findTasks,
  isOverdue,
  noFilters,
  taskOwners,
  type TaskFilters,
} from '@/pages/taskFilters'
import { useRole } from '@/shell/role'

/** The tasks that the user can see today, in the order of their time. */
export function TasksPage() {
  const { t } = useTranslation()
  const { formatDate, formatList } = useFormat()
  const { role } = useRole()
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
  const now = useNow()
  const sheet = useSheet('filter')
  const [search, setSearch] = useHistoryState('taskSearch', '')
  const [filters, setFilters] = useHistoryState('taskFilters', noFilters)
  // The name of an open sheet of a task ends with the id of the task (TaskCard).
  const openTaskId = String(useLocation().state?.sheet).split(':')[1]

  const find = (chosen: TaskFilters) =>
    findTasks(tasks ?? [], search, chosen, {
      userId: user?.id ?? '',
      now,
      getName: ({ type }) => t(`task.type.${type}`),
    })
  const found = find(filters)
  // A task whose sheet is open stays, also when a new result removes it from the
  // filter: the sheet still has to close or to show an error.
  const shown = tasks?.filter(
    (task) => found.includes(task) || task.id === openTaskId,
  )
  const overdueCount = tasks?.filter((task) => isOverdue(task, now)).length ?? 0

  const filterCount = Object.values(filters).flat().length
  const filterNames = [
    ...filters.owner.map((owner) => t(`filter.owner.${owner}`)),
    ...filters.time.map((time) => t(`task.${time}`)),
  ]
  const getSummary = (total: number) => {
    if (filterCount > 0) {
      return t('filter.showingFiltered', {
        shown: found.length,
        total,
        filters: formatList(filterNames),
      })
    }
    return search.trim() && t('filter.showing', { shown: found.length, total })
  }

  return (
    <Flex as="main" direction="column" flex="1" minW="0">
      <Box px="4" pt="4">
        <Heading as="h1" size="2xl">
          {t('section.tasks')}
        </Heading>
        <Text color="fg.muted">
          {formatDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </Box>
      <QueryBar
        label={t('tasks.search')}
        search={search}
        onSearch={setSearch}
        filterCount={filterCount}
        onOpenFilters={() => sheet.open('filter')}
      />
      <Stack
        flex="1"
        maxW="3xl"
        gap="4"
        px="4"
        pt={{ base: '4', md: '1' }}
        pb="4"
        aria-busy={!tasks || !user}
      >
        {overdueCount > 0 && (
          <StatusAlert status="overdue">
            {t('tasks.overdue', { count: overdueCount })}
          </StatusAlert>
        )}
        {tasks ? <TasksProgress tasks={tasks} /> : <Skeleton height="12" />}
        <Text aria-live="polite" color="fg.muted" _empty={{ srOnly: true }}>
          {tasks && getSummary(tasks.length)}
        </Text>
        {shown?.length === 0 ? (
          <NothingFound
            title={t('tasks.notFound')}
            onClear={() => {
              setSearch('')
              setFilters(noFilters)
            }}
          />
        ) : (
          <Stack as="ul" gap="3" listStyleType="none">
            {shown && user
              ? shown.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    user={user}
                    isOverdue={isOverdue(task, now)}
                  />
                ))
              : Array.from({ length: 4 }, (_, index) => (
                  <Skeleton as="li" key={index} height="48" />
                ))}
          </Stack>
        )}
      </Stack>
      <FilterSheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        filterCount={filterCount}
        onReset={() => setFilters(noFilters)}
        foundCount={found.length}
      >
        <Stack gap="5">
          <FilterGroup
            label={t('filter.owner')}
            options={taskOwners.map((owner) => ({
              value: owner,
              name: t(`filter.owner.${owner}`),
            }))}
            chosen={filters.owner}
            onChange={(owner) => setFilters({ ...filters, owner })}
            count={(owner) => find({ ...filters, owner: [owner] }).length}
          />
          <FilterGroup
            label={t('filter.time')}
            options={[{ value: 'overdue', name: t('task.overdue') }]}
            chosen={filters.time}
            onChange={(time) => setFilters({ ...filters, time })}
            count={(time) => find({ ...filters, time: [time] }).length}
          />
        </Stack>
      </FilterSheet>
    </Flex>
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
