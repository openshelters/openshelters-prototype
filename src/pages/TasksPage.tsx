import { useEffect, useState, type ReactNode } from 'react'
import {
  Box,
  Collapsible,
  Flex,
  Grid,
  Heading,
  Progress,
  Skeleton,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'
import { ChevronDown } from 'lucide-react'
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
  noFilters,
  taskOwners,
  type TaskFilters,
} from '@/pages/taskFilters'
import { getAlert, taskAlerts, type TaskAlert } from '@/pages/taskAlerts'
import { getGroup, taskGroups, type TaskGroup } from '@/pages/taskGroups'
import { TaskPanel } from '@/pages/TaskPanel'
import { useRole } from '@/shell/role'

/**
 * The tasks that the user can see today, in groups. In a group, they are in the
 * order of their time. A desktop also has a panel with the selected task.
 */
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
  const [selectedId, setSelectedId] = useHistoryState<string | null>(
    'selectedTask',
    null,
  )
  const isDesktop =
    useBreakpointValue({ base: false, xl: true }, { ssr: false }) === true
  // The name of an open sheet of a task ends with the id of the task (TaskCard).
  const { state, hash, key } = useLocation()
  const openTaskId = String(state?.sheet).split(':')[1]
  // A notification opens /tasks#<id of the task>.
  const linkedTaskId = hash.slice(1)
  // A new visit from a notification shows all tasks: a filter could hide the task.
  // A sheet is also an entry in the history, but not a new visit.
  const visit = hash && !state?.sheet ? key : null
  const [lastVisit, setLastVisit] = useState(visit)
  if (visit && visit !== lastVisit) {
    setLastVisit(visit)
    setSearch('')
    setFilters(noFilters)
    setSelectedId(linkedTaskId)
  }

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

  // A result or a new owner moves a task to another group. Its card stays in its
  // place while its sheet is open, because the sheet is a part of the card and can
  // still show an error.
  const [openTask, setOpenTask] = useState<{
    id: string
    group: TaskGroup
  } | null>(null)
  const taskWithSheet =
    user && tasks ? tasks.find(({ id }) => id === openTaskId) : undefined
  if (user && taskWithSheet?.id !== openTask?.id) {
    setOpenTask(
      taskWithSheet
        ? { id: taskWithSheet.id, group: getGroup(taskWithSheet, user.id, now) }
        : null,
    )
  }
  const groups = taskGroups.map((group) => ({
    group,
    tasks:
      (user &&
        shown?.filter(
          (task) =>
            group ===
            (task.id === openTask?.id
              ? openTask.group
              : getGroup(task, user.id, now)),
        )) ??
      [],
  }))
  const groupNames: Record<TaskGroup, string> = {
    urgent: t('tasks.group.urgent'),
    mine: t('filter.owner.mine'),
    free: t('filter.owner.free'),
    others: t('tasks.group.others'),
    finished: t('tasks.group.finished'),
  }

  // The most urgent task is open in the panel from the start. It stays there when
  // a result moves it to another group.
  const selected =
    tasks?.find(({ id }) => id === selectedId) ??
    groups.flatMap((group) => group.tasks)[0]
  if (selected && selected.id !== selectedId) setSelectedId(selected.id)

  const countAlerts = (alert: TaskAlert) =>
    tasks?.filter((task) => getAlert(task, now) === alert).length ?? 0
  const overdueCount = countAlerts('overdue')
  const urgentCount = countAlerts('urgent')

  // <ScrollRestoration> scrolls to the task of a notification, but only when the
  // tasks are already loaded.
  const isLoaded = Boolean(tasks && user)
  const [wasLoadedAtStart] = useState(isLoaded)
  useEffect(() => {
    if (!isLoaded || wasLoadedAtStart || !linkedTaskId) return
    document.getElementById(linkedTaskId)?.scrollIntoView()
  }, [isLoaded, wasLoadedAtStart, linkedTaskId])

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
    // On a very wide screen, the list and the panel stop to grow.
    <Flex as="main" flex="1" minW="0" maxW={{ xl: '140rem' }}>
      <Flex direction="column" flex="1" minW="0">
        {/* On a phone, the search is at the bottom of the page (QueryBar), so the
            title and the search have no common box. */}
        <Flex
          display={{ base: 'contents', md: 'flex' }}
          position="sticky"
          top="0"
          zIndex="docked"
          align="center"
          justify="space-between"
          gap="6"
          px="6"
          pt="5"
          pb="4"
          bg="bg"
        >
          <Box
            flexShrink="0"
            px={{ base: '4', md: '0' }}
            pt={{ base: '4', md: '0' }}
          >
            <Heading as="h1" size="2xl">
              {t('section.tasks')}
            </Heading>
            <Text color="fg.muted">
              {formatDate(now, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </Text>
          </Box>
          <Box display={{ base: 'contents', md: 'block' }} flex="1" maxW="lg">
            <QueryBar
              label={t('tasks.search')}
              search={search}
              onSearch={setSearch}
              filterCount={filterCount}
              onOpenFilters={() => sheet.open('filter')}
              isInHeader
            />
          </Box>
        </Flex>
        <Stack
          flex="1"
          gap={{ base: '4', md: '6' }}
          px={{ base: '4', md: '6' }}
          pt={{ base: '4', md: '0' }}
          pb={{ base: '4', md: '8' }}
          aria-busy={!isLoaded}
        >
          {/* Blocks of the same size in one row; on a phone, one after another. */}
          <Grid
            autoFlow={{ md: 'column' }}
            autoColumns={{ md: 'minmax(0, 1fr)' }}
            gap="4"
          >
            <Box
              // On a phone, the alerts are more important.
              order={{ base: '1', md: '0' }}
              px={{ md: '4' }}
              py={{ md: '3' }}
              bg={{ md: 'bg.muted' }}
              rounded="l3"
            >
              {tasks ? (
                <TasksProgress tasks={tasks} lateCount={countAlerts('late')} />
              ) : (
                <Skeleton height="14" />
              )}
            </Box>
            {overdueCount > 0 && (
              <StatusAlert status="overdue">
                {t('tasks.overdue', { count: overdueCount })}
              </StatusAlert>
            )}
            {urgentCount > 0 && (
              <StatusAlert status="urgent">
                {t('tasks.urgent', { count: urgentCount })}
              </StatusAlert>
            )}
          </Grid>
          <Text aria-live="polite" color="fg.muted" _empty={{ srOnly: true }}>
            {tasks && getSummary(tasks.length)}
          </Text>
          {shown?.length === 0 && (
            <NothingFound
              title={t('tasks.notFound')}
              onClear={() => {
                setSearch('')
                setFilters(noFilters)
              }}
            />
          )}
          {!isLoaded && (
            <CardList>
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton as="li" key={index} height="52" />
              ))}
            </CardList>
          )}
          {user &&
            groups
              .filter(({ tasks }) => tasks.length > 0)
              .map(({ group, tasks }) => (
                <Group
                  key={group}
                  name={t('filter.option', {
                    name: groupNames[group],
                    count: tasks.length,
                  })}
                  // Nobody has to do anything there. A search or a filter opens it,
                  // because the user looks for something.
                  isClosed={
                    group === 'finished' &&
                    !search.trim() &&
                    filterCount === 0 &&
                    !tasks.some(({ id }) => id === linkedTaskId)
                  }
                  isCollapsible={group === 'finished'}
                >
                  <CardList>
                    {tasks.map((task) => {
                      const isSelected = isDesktop && task.id === selected?.id
                      return (
                        <TaskCard
                          key={task.id}
                          task={task}
                          user={user}
                          alert={getAlert(task, now)}
                          isLinked={task.id === linkedTaskId}
                          isSelected={isSelected}
                          onSelect={
                            isDesktop ? () => setSelectedId(task.id) : undefined
                          }
                          // The panel has the sheets of its task.
                          hasSheets={!isSelected}
                        />
                      )
                    })}
                  </CardList>
                </Group>
              ))}
        </Stack>
      </Flex>
      {isDesktop && (
        <Flex
          as="aside"
          position="sticky"
          top="0"
          height="100dvh"
          flexShrink="0"
          width="clamp(20rem, 25vw, 32rem)"
          borderStartWidth="1px"
        >
          {tasks && user && selected && (
            <TaskPanel
              // The panel of another task starts at its top.
              key={selected.id}
              task={selected}
              tasks={tasks}
              user={user}
              now={now}
              onSelect={setSelectedId}
            />
          )}
        </Flex>
      )}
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
            options={taskAlerts.map((alert) => ({
              value: alert,
              name: t(`task.${alert}`),
            }))}
            chosen={filters.time}
            onChange={(time) => setFilters({ ...filters, time })}
            count={(time) => find({ ...filters, time: [time] }).length}
          />
        </Stack>
      </FilterSheet>
    </Flex>
  )
}

/** The cards are in two columns when each column has space for a large photo. */
function CardList({ children }: { children: ReactNode }) {
  return (
    <Box containerType="inline-size">
      <Grid
        as="ul"
        gap={{ base: '3', md: '4' }}
        listStyleType="none"
        css={{
          '@container (min-width: 64rem)': {
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            // Without a hole next to the last card of an odd number.
            '& > li:last-of-type:nth-of-type(odd)': { gridColumn: '1 / -1' },
          },
        }}
      >
        {children}
      </Grid>
    </Box>
  )
}

function Group({
  name,
  isCollapsible,
  isClosed,
  children,
}: {
  name: string
  isCollapsible: boolean
  /** Only at first: the user can open and close the group. */
  isClosed: boolean
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(!isClosed)
  const [wasClosed, setWasClosed] = useState(isClosed)
  if (isClosed !== wasClosed) {
    setWasClosed(isClosed)
    setIsOpen(!isClosed)
  }
  const heading = (
    <Heading as="h2" size="md">
      {name}
    </Heading>
  )
  if (!isCollapsible) {
    return (
      <Stack as="section" gap="3">
        {heading}
        {children}
      </Stack>
    )
  }
  return (
    <Collapsible.Root
      open={isOpen}
      onOpenChange={({ open }) => setIsOpen(open)}
      lazyMount
      unmountOnExit
    >
      <Collapsible.Trigger
        display="flex"
        alignItems="center"
        gap="2"
        minH={{ base: '11', md: '6', _pointerCoarse: '11' }}
        cursor="pointer"
        rounded="l2"
        focusVisibleRing="outside"
      >
        {heading}
        <Collapsible.Indicator
          color="fg.muted"
          transition="transform 0.2s"
          _open={{ transform: 'rotate(180deg)' }}
        >
          <ChevronDown size="20" />
        </Collapsible.Indicator>
      </Collapsible.Trigger>
      <Collapsible.Content pt="3">{children}</Collapsible.Content>
    </Collapsible.Root>
  )
}

/** Every result finishes a task; the tasks that were not done are also counted. */
function TasksProgress({
  tasks,
  lateCount,
}: {
  tasks: Task[]
  lateCount: number
}) {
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
            lateCount > 0 && t('tasks.late', { count: lateCount }),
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
