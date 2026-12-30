import { useState, type ReactNode } from 'react'
import {
  Box,
  Center,
  Collapsible,
  Flex,
  Grid,
  Heading,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, useTasks } from '@/api/queries'
import type { Task } from '@/api/types'
import { FilterGroup } from '@/components/FilterGroup'
import { FilterSheet } from '@/components/FilterSheet'
import { NothingFound } from '@/components/NothingFound'
import { QueryBar } from '@/components/QueryBar'
import { StatusAlert } from '@/components/StatusAlert'
import { useNow } from '@/components/useNow'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { TaskCard } from '@/pages/TaskCard'
import { TasksProgress } from '@/pages/TasksPage'
import { getAlert, taskAlerts, type TaskAlert } from '@/pages/taskAlerts'
import {
  findTasks,
  noFilters,
  taskOwners,
  type TaskFilters,
} from '@/pages/taskFilters'
import { BoardCard } from '@/pages/variants/BoardCard'
import {
  groupTasks,
  taskGroups,
  type TaskGroup,
} from '@/pages/variants/groupTasks'
import { InboxRow, TableRow } from '@/pages/variants/TaskRow'
import { FocusPanel, SidePanel } from '@/pages/variants/TaskPanel'
import { useRole } from '@/shell/role'

/**
 * Three desktop layouts of the task list, to choose one of them:
 * a: a wide list and a panel; b: columns; c: a narrow list and a wide panel.
 * A smaller screen shows the cards of the real page in the new order.
 */
export function TaskVariantPage({ layout }: { layout: 'a' | 'b' | 'c' }) {
  const { t } = useTranslation()
  const { formatDate, formatList } = useFormat()
  const { role } = useRole()
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
  const now = useNow()
  const filterSheet = useSheet('filter')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(noFilters)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const isDesktop = useBreakpointValue(
    { base: false, xl: true },
    { ssr: false },
  )

  if (!tasks || !user) {
    return (
      <Center as="main" flex="1" minH="70dvh" aria-busy>
        <Spinner />
      </Center>
    )
  }

  const find = (chosen: TaskFilters) =>
    findTasks(tasks, search, chosen, {
      userId: user.id,
      now,
      getName: ({ type }) => t(`task.type.${type}`),
    })
  const found = find(filters)
  const groups = groupTasks(found, user.id, now)
  const countAlerts = (alert: TaskAlert) =>
    tasks.filter((task) => getAlert(task, now) === alert).length
  const overdueCount = countAlerts('overdue')
  const urgentCount = countAlerts('urgent')

  // The most urgent task is open from the start. It stays open when a result
  // moves it to another group.
  const selected =
    tasks.find(({ id }) => id === selectedId) ??
    taskGroups.flatMap((group) => groups[group])[0]
  if (selected && selected.id !== selectedId) setSelectedId(selected.id)

  const filterCount = Object.values(filters).flat().length
  const groupNames: Record<TaskGroup, string> = {
    urgent: t('tasks.group.urgent'),
    mine: t('filter.owner.mine'),
    free: t('filter.owner.free'),
    others: t('tasks.group.others'),
    finished: t('tasks.group.finished'),
  }
  const clear = () => {
    setSearch('')
    setFilters(noFilters)
  }

  const title = (
    <Box>
      <Heading as="h1" size="2xl">
        {t('section.tasks')}
      </Heading>
      <Text color="fg.muted">
        {formatDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>
    </Box>
  )
  const progress = (
    <TasksProgress tasks={tasks} lateCount={countAlerts('late')} />
  )
  const queryBar = (
    <QueryBar
      label={t('tasks.search')}
      search={search}
      onSearch={setSearch}
      filterCount={filterCount}
      onOpenFilters={() => filterSheet.open('filter')}
    />
  )
  const overdueAlert = overdueCount > 0 && (
    <StatusAlert status="overdue">
      {t('tasks.overdue', { count: overdueCount })}
    </StatusAlert>
  )
  const urgentAlert = urgentCount > 0 && (
    <StatusAlert status="urgent">
      {t('tasks.urgent', { count: urgentCount })}
    </StatusAlert>
  )
  const summary = (filterCount > 0 || search.trim()) && (
    <Text aria-live="polite" color="fg.muted">
      {filterCount > 0
        ? t('filter.showingFiltered', {
            shown: found.length,
            total: tasks.length,
            filters: formatList([
              ...filters.owner.map((owner) => t(`filter.owner.${owner}`)),
              ...filters.time.map((time) => t(`task.${time}`)),
            ]),
          })
        : t('filter.showing', { shown: found.length, total: tasks.length })}
    </Text>
  )
  const nothingFound = found.length === 0 && (
    <NothingFound title={t('tasks.notFound')} onClear={clear} />
  )

  const renderGroups = (
    renderTasks: (tasks: Task[]) => ReactNode,
    shown: readonly TaskGroup[] = taskGroups,
  ) =>
    shown
      .filter((group) => groups[group].length > 0)
      .map((group) => (
        <Group
          key={group}
          name={t('filter.option', {
            name: groupNames[group],
            count: groups[group].length,
          })}
          isCollapsible={group === 'finished'}
        >
          {renderTasks(groups[group])}
        </Group>
      ))

  const rowProps = (task: Task) => ({
    task,
    user,
    alert: getAlert(task, now),
    isSelected: task.id === selected?.id,
    onSelect: () => setSelectedId(task.id),
  })
  const panelProps = selected && {
    task: selected,
    tasks,
    user,
    now,
    onSelect: setSelectedId,
  }

  let content: ReactNode
  if (!isDesktop) {
    content = (
      <Flex direction="column" flex="1" minW="0">
        <Box px="4" pt="4">
          {title}
        </Box>
        {queryBar}
        <Stack flex="1" maxW="3xl" gap="4" px="4" py="4">
          {overdueAlert}
          {urgentAlert}
          {progress}
          {summary}
          {nothingFound}
          {renderGroups((groupTasks) => (
            <Stack as="ul" gap="3" listStyleType="none">
              {groupTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  user={user}
                  alert={getAlert(task, now)}
                  isLinked={false}
                />
              ))}
            </Stack>
          ))}
        </Stack>
      </Flex>
    )
  } else if (layout === 'a') {
    content = (
      <>
        <ScrollColumn flex="1">
          <Grid
            templateColumns="minmax(0, 1fr) minmax(0, 1fr)"
            gap="3"
            px="4"
            pt="4"
          >
            {title}
            {progress}
          </Grid>
          {queryBar}
          <Stack gap="5" px="4" pt="1" pb="6">
            {(overdueAlert || urgentAlert) && (
              <SimpleGrid minChildWidth="16rem" gap="3">
                {overdueAlert}
                {urgentAlert}
              </SimpleGrid>
            )}
            {summary}
            {nothingFound}
            {renderGroups((groupTasks) => (
              <RowList>
                {groupTasks.map((task) => (
                  <TableRow key={task.id} {...rowProps(task)} />
                ))}
              </RowList>
            ))}
          </Stack>
        </ScrollColumn>
        <Flex
          position="sticky"
          top="0"
          height="100dvh"
          flexShrink="0"
          width={{ base: '22rem', '2xl': '34rem' }}
          borderStartWidth="1px"
        >
          {/* The panel of another task starts with its own state. */}
          {panelProps && <SidePanel key={panelProps.task.id} {...panelProps} />}
        </Flex>
      </>
    )
  } else if (layout === 'b') {
    const renderCards = (groupTasks: Task[]) => (
      <Stack as="ul" gap="3" listStyleType="none">
        {groupTasks.map((task) => (
          <BoardCard
            key={task.id}
            task={task}
            user={user}
            alert={getAlert(task, now)}
          />
        ))}
      </Stack>
    )
    const byAlert = (alert: TaskAlert) =>
      groups.urgent.filter((task) => getAlert(task, now) === alert)
    const columns = ['mine', 'free', 'others'] as const
    content = (
      <Flex direction="column" flex="1" minW="0">
        <Grid
          templateColumns="minmax(0, 1fr) minmax(0, 1fr)"
          gap="6"
          px="4"
          pt="4"
        >
          {title}
          {progress}
        </Grid>
        {queryBar}
        <Stack gap="6" px="4" pt="1" pb="6">
          {summary}
          {nothingFound}
          <SimpleGrid columns={{ base: 3, '2xl': 4 }} gap="4" rowGap="6">
            {groups.urgent.length > 0 && (
              // A row above the columns, or the first column of a wide screen.
              <Stack gap="3" gridColumn={{ base: '1 / -1', '2xl': 'auto' }}>
                <GroupHeading>
                  {t('filter.option', {
                    name: groupNames.urgent,
                    count: groups.urgent.length,
                  })}
                </GroupHeading>
                <SimpleGrid
                  columns={{
                    base: overdueAlert && urgentAlert ? 2 : 1,
                    '2xl': 1,
                  }}
                  gap="4"
                >
                  {overdueAlert && (
                    <Stack gap="3">
                      {overdueAlert}
                      {renderCards(byAlert('overdue'))}
                    </Stack>
                  )}
                  {urgentAlert && (
                    <Stack gap="3">
                      {urgentAlert}
                      {renderCards(byAlert('urgent'))}
                    </Stack>
                  )}
                </SimpleGrid>
              </Stack>
            )}
            {columns.map((group) => (
              <Stack key={group} gap="3">
                <GroupHeading>
                  {t('filter.option', {
                    name: groupNames[group],
                    count: groups[group].length,
                  })}
                </GroupHeading>
                {renderCards(groups[group])}
              </Stack>
            ))}
            <Box gridColumn="1 / -1">
              {renderGroups(
                (groupTasks) => (
                  <SimpleGrid
                    as="ul"
                    columns={{ base: 3, '2xl': 4 }}
                    gap="3"
                    listStyleType="none"
                  >
                    {groupTasks.map((task) => (
                      <BoardCard
                        key={task.id}
                        task={task}
                        user={user}
                        alert={null}
                      />
                    ))}
                  </SimpleGrid>
                ),
                ['finished'],
              )}
            </Box>
          </SimpleGrid>
        </Stack>
      </Flex>
    )
  } else {
    content = (
      <>
        <ScrollColumn
          flexShrink="0"
          width={{ base: '25rem', '2xl': '30rem' }}
          borderEndWidth="1px"
        >
          <Box px="4" pt="4">
            {title}
          </Box>
          {queryBar}
          <Stack gap="4" px="4" pt="1" pb="6">
            {overdueAlert}
            {urgentAlert}
            {progress}
            {summary}
            {nothingFound}
            {renderGroups((groupTasks) => (
              <RowList>
                {groupTasks.map((task) => (
                  <InboxRow key={task.id} {...rowProps(task)} />
                ))}
              </RowList>
            ))}
          </Stack>
        </ScrollColumn>
        <ScrollColumn flex="1">
          {panelProps && (
            <FocusPanel key={panelProps.task.id} {...panelProps} />
          )}
        </ScrollColumn>
      </>
    )
  }

  return (
    // On a very wide screen, the columns stop to grow.
    <Flex as="main" flex="1" minW="0" maxW={{ xl: '140rem' }}>
      {content}
      <FilterSheet
        isOpen={filterSheet.isOpen}
        onClose={filterSheet.close}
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

/** A column of a desktop that scrolls on its own. */
function ScrollColumn({
  children,
  ...props
}: {
  children: ReactNode
  flex?: string
  flexShrink?: string
  width?: { base: string; '2xl': string }
  borderEndWidth?: string
}) {
  return (
    <Flex
      direction="column"
      minW="0"
      position="sticky"
      top="0"
      height="100dvh"
      overflowY="auto"
      {...props}
    >
      {children}
    </Flex>
  )
}

function RowList({ children }: { children: ReactNode }) {
  return (
    <Box
      as="ul"
      listStyleType="none"
      borderWidth="1px"
      rounded="l3"
      overflow="hidden"
      divideY="1px"
    >
      {children}
    </Box>
  )
}

function GroupHeading({ children }: { children: ReactNode }) {
  return (
    <Heading as="h2" size="sm" color="fg.muted">
      {children}
    </Heading>
  )
}

/** The finished tasks are closed at first: nobody has to do anything there. */
function Group({
  name,
  isCollapsible,
  children,
}: {
  name: string
  isCollapsible: boolean
  children: ReactNode
}) {
  if (!isCollapsible) {
    return (
      <Stack as="section" gap="2">
        <GroupHeading>{name}</GroupHeading>
        {children}
      </Stack>
    )
  }
  return (
    <Collapsible.Root unmountOnExit>
      <Collapsible.Trigger
        display="flex"
        alignItems="center"
        gap="2"
        minH={{ base: '11', md: '8', _pointerCoarse: '11' }}
        cursor="pointer"
        rounded="l2"
        focusVisibleRing="outside"
      >
        <GroupHeading>{name}</GroupHeading>
        <Collapsible.Indicator
          color="fg.muted"
          transition="transform 0.2s"
          _open={{ transform: 'rotate(180deg)' }}
        >
          <ChevronDown size="16" />
        </Collapsible.Indicator>
      </Collapsible.Trigger>
      <Collapsible.Content pt="2">{children}</Collapsible.Content>
    </Collapsible.Root>
  )
}
