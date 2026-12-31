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
import {
  groupTasks,
  taskGroups,
  type TaskGroup,
} from '@/pages/variants/groupTasks'
import { TaskCardK } from '@/pages/variants/TaskCardK'
import { TaskPanel } from '@/pages/variants/TaskPanel'
import { TaskRow } from '@/pages/variants/TaskRow'
import { useRole } from '@/shell/role'

/**
 * Two desktop layouts of the task list, to choose one of them. Only the rows are
 * different: lines of one table, or higher separate cards. A tablet and a phone
 * show the cards of the real page in groups.
 */
export function TaskVariantPage({
  rows,
}: {
  rows: 'lines' | 'cards' | 'k' | 'kPanel' | 'kBeside'
}) {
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
  const isPhone = useBreakpointValue({ base: true, md: false }, { ssr: false })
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

  const title = (
    <Box flexShrink="0">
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
      isInHeader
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
    <NothingFound
      title={t('tasks.notFound')}
      onClear={() => {
        setSearch('')
        setFilters(noFilters)
      }}
    />
  )
  // The search stays visible during the scroll.
  const header = (
    <Flex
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
      {title}
      <Box flex="1" maxW="lg">
        {queryBar}
      </Box>
    </Flex>
  )
  // All blocks have the same width and height.
  const blocks = (
    <Grid
      autoFlow="column"
      autoColumns="minmax(0, 1fr)"
      alignItems="stretch"
      gap="4"
    >
      <Box px="4" py="3" bg="bg.muted" rounded="l3">
        {progress}
      </Box>
      {overdueAlert}
      {urgentAlert}
    </Grid>
  )
  const isK = rows === 'k' || rows === 'kPanel' || rows === 'kBeside'
  const hasPanel = isDesktop && rows !== 'k'
  const renderCards = (
    cards: Task[],
    { withPanel }: { withPanel: boolean },
  ) => (
    <Box containerType="inline-size">
      <Grid
        as="ul"
        gap={{ base: '3', md: '4' }}
        listStyleType="none"
        css={{
          // Each column has space for the square photo.
          '@container (min-width: 60rem)': {
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            // Without a hole next to the last card of an odd number.
            '& > li:last-of-type:nth-of-type(odd)': { gridColumn: '1 / -1' },
          },
        }}
      >
        {cards.map((task) => {
          const isSelected = withPanel && task.id === selected?.id
          return (
            <TaskCardK
              key={task.id}
              task={task}
              user={user}
              alert={getAlert(task, now)}
              isSelected={isSelected}
              onSelect={withPanel ? () => setSelectedId(task.id) : undefined}
              // The panel has the sheets of its task.
              hasSheets={!isSelected}
              isFooterBesidePhoto={rows === 'kBeside'}
            />
          )
        })}
      </Grid>
    </Box>
  )
  const renderGroups = (renderTasks: (tasks: Task[]) => ReactNode) =>
    taskGroups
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

  return (
    // On a very wide screen, the columns stop to grow.
    <Flex as="main" flex="1" minW="0" maxW={{ xl: '140rem' }}>
      {hasPanel ? (
        <>
          <Flex
            direction="column"
            flex="1"
            minW="0"
            position="sticky"
            top="0"
            height="100dvh"
            overflowY="auto"
          >
            {header}
            <Stack gap="6" px="6" pb="8">
              {blocks}
              {summary}
              {nothingFound}
              {renderGroups((groupTasks) =>
                isK ? (
                  renderCards(groupTasks, { withPanel: true })
                ) : (
                  <Stack
                    as="ul"
                    listStyleType="none"
                    {...(rows === 'lines'
                      ? {
                          gap: '0',
                          borderWidth: '1px',
                          rounded: 'l3',
                          overflow: 'hidden',
                          divideY: '1px',
                        }
                      : { gap: '3' })}
                  >
                    {groupTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        isCard={rows === 'cards'}
                        task={task}
                        user={user}
                        alert={getAlert(task, now)}
                        isSelected={task.id === selected?.id}
                        onSelect={() => setSelectedId(task.id)}
                      />
                    ))}
                  </Stack>
                ),
              )}
            </Stack>
          </Flex>
          <Flex
            position="sticky"
            top="0"
            height="100dvh"
            flexShrink="0"
            width="clamp(20rem, 25vw, 32rem)"
            borderStartWidth="1px"
          >
            {selected && (
              // The panel of another task starts with its own state.
              <TaskPanel
                key={selected.id}
                task={selected}
                tasks={tasks}
                user={user}
                now={now}
                onSelect={setSelectedId}
              />
            )}
          </Flex>
        </>
      ) : (
        <Flex direction="column" flex="1" minW="0">
          {isPhone ? (
            <>
              <Box px="4" pt="4">
                {title}
              </Box>
              {queryBar}
            </>
          ) : (
            header
          )}
          <Stack
            flex="1"
            gap={{ base: '4', md: '6' }}
            px={{ base: '4', md: '6' }}
            pt={{ base: '4', md: '0' }}
            pb={{ base: '4', md: '8' }}
          >
            {isPhone ? (
              <>
                {overdueAlert}
                {urgentAlert}
                {progress}
              </>
            ) : (
              blocks
            )}
            {summary}
            {nothingFound}
            {renderGroups((groupTasks) =>
              isK ? (
                renderCards(groupTasks, { withPanel: false })
              ) : (
                <SimpleGrid
                  as="ul"
                  columns={{ base: 1, lg: 2 }}
                  gap={{ base: '3', md: '4' }}
                  listStyleType="none"
                >
                  {groupTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      user={user}
                      alert={getAlert(task, now)}
                      isLinked={false}
                    />
                  ))}
                </SimpleGrid>
              ),
            )}
          </Stack>
        </Flex>
      )}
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
    <Collapsible.Root unmountOnExit>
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
