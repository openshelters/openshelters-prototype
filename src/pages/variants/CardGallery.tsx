import { Box, Heading, SimpleGrid, Stack } from '@chakra-ui/react'
import { useCurrentUser, useTasks } from '@/api/queries'
import { useNow } from '@/components/useNow'
import { TaskCard } from '@/pages/TaskCard'
import { getAlert } from '@/pages/taskAlerts'
import { TaskCardK } from '@/pages/variants/TaskCardK'

const examples = [
  'laundry',
  'feed-bim',
  'walk-max',
  'medicine-max',
  'clean-rocky',
  'dishes',
]
const kinds = ['now', 'k1', 'k2', 'k3'] as const

/** The cards of today and the new ones next to each other, as wide as on a phone. */
export function CardGallery() {
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks('staff')
  const now = useNow()
  return (
    <Box as="main" flex="1" p={{ base: '4', md: '6' }}>
      <SimpleGrid minChildWidth="358px" gap="6">
        {kinds.map((kind) => (
          <Stack key={kind} data-kind={kind} gap="3" maxW="358px">
            <Heading as="h1" size="xl">
              {kind.toUpperCase()}
            </Heading>
            <Stack as="ul" gap="3" listStyleType="none">
              {examples.map((id) => {
                const task = tasks?.find((item) => item.id === id)
                if (!task || !user) return null
                const props = { task, user, alert: getAlert(task, now) }
                return kind === 'now' ? (
                  <TaskCard key={id} {...props} isLinked={false} />
                ) : (
                  <TaskCardK
                    key={id}
                    {...props}
                    kind={kind}
                    hasSheets={false}
                  />
                )
              })}
            </Stack>
          </Stack>
        ))}
      </SimpleGrid>
    </Box>
  )
}
