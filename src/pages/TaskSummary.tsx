import type { ReactNode } from 'react'
import {
  Box,
  Center,
  Circle,
  Flex,
  Heading,
  HStack,
  Span,
  Square,
  Stack,
  Text,
} from '@chakra-ui/react'
import { CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useFormat } from '@/i18n/format'
import { HomeCard } from '@/pages/HomeCard'
import { taskAlerts } from '@/pages/taskAlerts'
import { taskAlertStyles } from '@/pages/taskAlertStyles'
import type { TaskCounts } from '@/pages/taskCounts'
import { sections } from '@/shell/sections'

/**
 * How the tasks of today are going, in one look. The whole card opens the tasks.
 * The colour is the one of the worst state.
 */
export function TaskSummary({ counts }: { counts: TaskCounts }) {
  const { t } = useTranslation()
  const { total, finished, overdue, urgent, late } = counts
  const worst = taskAlerts.find((alert) => counts[alert] > 0)
  const { colorPalette, Icon } = worst
    ? taskAlertStyles[worst]
    : ({ colorPalette: 'green', Icon: CircleCheck } as const)

  let title = t('home.onTime')
  if (total === 0) title = t('home.noTasks')
  else if (worst === 'late') title = t('home.late', { count: late })
  else if (worst) title = t('home.needAction', { count: overdue + urgent })

  const progress = t('tasks.progress', { finished, total })
  return (
    <HomeCard
      position="relative"
      height="full"
      _hover={{ borderColor: 'border.emphasized' }}
    >
      <HStack
        gap="4"
        px={{ base: '4', md: '5' }}
        py="4"
        colorPalette={colorPalette}
        bg="colorPalette.subtle"
      >
        <Circle
          size="12"
          flexShrink="0"
          bg="colorPalette.solid"
          color="colorPalette.contrast"
        >
          <Icon size="24" />
        </Circle>
        <Box minW="0">
          <Heading as="h2" textStyle="lg" fontWeight="bold">
            {title}
          </Heading>
          <Span
            asChild
            textStyle="sm"
            textDecoration="underline"
            outline="none"
            // The whole card is the link.
            _before={{
              content: '""',
              position: 'absolute',
              inset: '0',
              // Above the ring.
              zIndex: '1',
            }}
            _focusVisible={{
              _before: {
                outline: '2px solid',
                outlineColor: 'fg',
                outlineOffset: '-2px',
                rounded: '2xl',
              },
            }}
          >
            <Link to={sections.tasks.path}>{t('home.openTasks')}</Link>
          </Span>
        </Box>
      </HStack>
      {total > 0 && (
        <Flex
          flex="1"
          direction={{ base: 'column', md: 'row', xl: 'column' }}
          align={{ base: 'stretch', md: 'center' }}
          justify="center"
          columnGap={{ base: '6', lg: '10' }}
          rowGap="5"
          px={{ base: '4', md: '5' }}
          py="5"
        >
          <Stack hideFrom="lg" flex="1" gap="2.5">
            <HStack
              wrap="wrap"
              columnGap="4"
              rowGap="0"
              justify="space-between"
            >
              <Text fontWeight="semibold">{progress}</Text>
              <Text color="fg.muted" textStyle="sm">
                {t('home.left', { count: total - finished })}
              </Text>
            </HStack>
            <ProgressBar counts={counts} />
          </Stack>
          <Box hideBelow="lg" flexShrink="0">
            <ProgressRing counts={counts} label={progress} />
          </Box>
          {worst && <AlertCounts counts={counts} />}
        </Flex>
      )}
    </HomeCard>
  )
}

/** The parts of the bar and of the ring, in their order, without empty ones. */
function getParts({ total, finished, overdue, urgent, late }: TaskCounts) {
  return [
    { colorPalette: 'green', color: 'colorPalette.solid', count: finished },
    ...taskAlerts.map((alert) => ({
      colorPalette: taskAlertStyles[alert].colorPalette,
      color: 'colorPalette.solid',
      count: { overdue, urgent, late }[alert],
    })),
    {
      colorPalette: 'gray',
      color: 'bg.emphasized',
      count: total - finished - overdue - urgent - late,
    },
  ].filter(({ count }) => count > 0)
}

/** Only a picture: the text above it says the same. */
function ProgressBar({ counts }: { counts: TaskCounts }) {
  return (
    <Flex aria-hidden gap="3px" height="3" rounded="full" overflow="hidden">
      {getParts(counts).map(({ colorPalette, color, count }) => (
        <Box
          key={color + colorPalette}
          flex={count}
          colorPalette={colorPalette}
          bg={color}
        />
      ))}
    </Flex>
  )
}

const radius = 52
const length = 2 * Math.PI * radius
// About 3px on the screen.
const gap = 2

/** It starts at the top and goes clockwise, also in RTL, as charts do. */
function ProgressRing({
  counts,
  label,
}: {
  counts: TaskCounts
  label: string
}) {
  const { t } = useTranslation()
  const { formatNumber } = useFormat()
  const { total, finished } = counts
  const parts = getParts(counts)
  const arcs = parts.map((part, index) => {
    const before = parts
      .slice(0, index)
      .reduce((sum, { count }) => sum + count, 0)
    return { ...part, start: (before / total) * length }
  })
  return (
    <Box
      role="img"
      aria-label={label}
      position="relative"
      boxSize={{ lg: '176px', xl: '168px' }}
    >
      <Box asChild boxSize="full">
        <svg viewBox="0 0 120 120" aria-hidden>
          <g transform="rotate(-90 60 60)">
            {arcs.map(({ colorPalette, color, count, start }) => {
              const size = (count / total) * length
              return (
                <Box
                  asChild
                  key={color + colorPalette}
                  colorPalette={colorPalette}
                  stroke={color}
                >
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    strokeWidth="13"
                    strokeDasharray={`${parts.length > 1 ? Math.max(size - gap, 1) : size} ${length}`}
                    strokeDashoffset={-start}
                  />
                </Box>
              )
            })}
          </g>
        </svg>
      </Box>
      <Center
        position="absolute"
        inset="0"
        flexDirection="column"
        // The ring takes the edges: a long text uses more lines.
        px="7"
        textAlign="center"
      >
        <Text textStyle="4xl" fontWeight="bold" lineHeight="1.1">
          {formatNumber(finished)}
        </Text>
        <Text color="fg.muted" textStyle="sm">
          {t('home.ofTotal', { total })}
        </Text>
      </Center>
    </Box>
  )
}

function AlertCounts({ counts }: { counts: TaskCounts }) {
  const { t } = useTranslation()
  const { formatNumber } = useFormat()
  return (
    <Flex
      direction={{ lg: 'column', xl: 'row' }}
      wrap="wrap"
      justify={{ base: 'space-between', md: 'flex-start', xl: 'center' }}
      columnGap={{ base: '3', md: '5' }}
      rowGap="3"
    >
      {taskAlerts.map((alert) => {
        const { colorPalette, Icon } = taskAlertStyles[alert]
        // A bright colour means that there is something to do.
        const isZero = counts[alert] === 0
        return (
          <AlertCount
            key={alert}
            icon={
              <Square
                size="9"
                flexShrink="0"
                rounded="l2"
                colorPalette={colorPalette}
                bg={isZero ? 'bg.muted' : 'colorPalette.solid'}
                color={isZero ? 'fg.muted' : 'colorPalette.contrast'}
              >
                <Icon size="20" />
              </Square>
            }
            count={formatNumber(counts[alert])}
            name={t(`task.${alert}`)}
          />
        )
      })}
    </Flex>
  )
}

function AlertCount({
  icon,
  count,
  name,
}: {
  icon: ReactNode
  count: string
  name: string
}) {
  return (
    <HStack gap="2.5">
      {icon}
      <Box>
        <Text fontWeight="bold" lineHeight="1.25rem">
          {count}
        </Text>
        <Text color="fg.muted" textStyle="xs">
          {name}
        </Text>
      </Box>
    </HStack>
  )
}
