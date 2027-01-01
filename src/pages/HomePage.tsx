import { Box, Flex, Grid, Heading, Skeleton, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, useTasks } from '@/api/queries'
import { useNow } from '@/components/useNow'
import { useFormat } from '@/i18n/format'
import {
  BoardNotes,
  NextTasks,
  ShiftMembers,
  WatchedAnimals,
} from '@/pages/HomeLists'
import { countTasks } from '@/pages/taskCounts'
import { TaskSummary } from '@/pages/TaskSummary'
import { useRole } from '@/shell/role'

const gap = { base: '4', md: '5', xl: '6' }

/** What the staff have to know right now. */
export function HomePage() {
  const { t } = useTranslation()
  const { formatDate } = useFormat()
  const { role } = useRole()
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
  const now = useNow()

  const hour = now.getHours()
  let greeting = 'evening' as 'morning' | 'afternoon' | 'evening'
  if (hour >= 5 && hour < 12) greeting = 'morning'
  if (hour >= 12 && hour < 18) greeting = 'afternoon'

  return (
    // In the dark mode, bg.subtle is the colour of the cards.
    <Box as="main" flex="1" minW="0" bg={{ base: 'bg.subtle', _dark: 'bg' }}>
      <Flex
        direction="column"
        gap={gap}
        maxW="105rem"
        px={{ base: '4', md: '6' }}
        pt={{ base: '4', md: '5' }}
        pb={{ base: '4', md: '8' }}
      >
        <Box aria-busy={!user}>
          <Heading as="h1" size="2xl" overflowWrap="anywhere">
            {user ? (
              t(`home.greeting.${greeting}`, { name: user.name.split(' ')[0] })
            ) : (
              <Skeleton as="span" display="block" width="64" height="8" />
            )}
          </Heading>
          <Text color="fg.muted">
            {formatDate(now, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>
        </Box>
        <Grid
          gap={gap}
          templateColumns={{
            base: 'minmax(0, 1fr)',
            md: 'repeat(2, minmax(0, 1fr))',
            xl: '360px minmax(0, 1fr)',
            '2xl': '440px minmax(0, 1fr)',
          }}
          templateAreas={{
            base: '"summary" "tasks" "notes" "animals" "shift"',
            md: '"summary summary" "tasks notes" "animals animals" "shift shift"',
            lg: '"summary tasks" "animals animals" "notes shift"',
            xl: '"start end"',
          }}
        >
          {/* On a desktop, two columns. The second one is at least as high as the
              first one, so that they end on one line. On other sizes, the blocks
              are direct items of the grid. */}
          <Grid
            display={{ base: 'contents', xl: 'grid' }}
            gridArea="start"
            // Not stretched: its cards would have large empty places.
            alignSelf="start"
            gap={gap}
            templateAreas='"summary" "tasks"'
            templateColumns="minmax(0, 1fr)"
          >
            <Box gridArea="summary" minW="0" aria-busy={!tasks}>
              {tasks ? (
                <TaskSummary counts={countTasks(tasks, now)} />
              ) : (
                <Skeleton
                  height={{ base: '52', lg: '80', xl: '96' }}
                  rounded="2xl"
                />
              )}
            </Box>
            <Box gridArea="tasks" minW="0">
              <NextTasks tasks={user && tasks} userId={user?.id} now={now} />
            </Box>
          </Grid>
          <Grid
            display={{ base: 'contents', xl: 'grid' }}
            gridArea="end"
            gap={gap}
            templateAreas='"animals animals" "notes shift"'
            templateRows="auto 1fr"
            templateColumns={{
              xl: 'minmax(0, 1.25fr) minmax(0, 1fr)',
              '2xl': 'repeat(2, minmax(0, 1fr))',
            }}
          >
            <Box gridArea="notes" minW="0">
              <BoardNotes now={now} />
            </Box>
            <Box gridArea="animals" minW="0">
              <WatchedAnimals />
            </Box>
            <Box gridArea="shift" minW="0">
              <ShiftMembers />
            </Box>
          </Grid>
        </Grid>
      </Flex>
    </Box>
  )
}
