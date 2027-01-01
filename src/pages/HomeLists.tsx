import type { ReactNode } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Center,
  Flex,
  Grid,
  HStack,
  Span,
  Stack,
  Text,
  type GridProps,
} from '@chakra-ui/react'
import {
  GlassWater,
  Pill,
  Scale,
  Sparkles,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useBoardNotes, useShift, useWatchedAnimals } from '@/api/queries'
import type { Task, WatchedAnimal } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { HomeListCard } from '@/pages/HomeCard'
import { getAlert } from '@/pages/taskAlerts'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { taskIcons } from '@/pages/taskIcons'
import { sections } from '@/shell/sections'

// The lists of the home screen. Every row has a picture at the start and the text
// next to it, on the same grid in every list.

const rowStyle: GridProps = {
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  columnGap: '3',
  // In a row that is higher than its content.
  alignContent: 'center',
  height: 'full',
  px: { base: '4', md: '5' },
  py: '3',
}

/** The line above each row also separates the first row from the title. */
function Row({ children }: { children: ReactNode }) {
  return (
    <Box as="li" minW="0" borderTopWidth="1px" borderColor="border.muted">
      {children}
    </Box>
  )
}

/** A row that opens something. */
function LinkRow({
  to,
  children,
  ...props
}: { to: string; children: ReactNode } & GridProps) {
  return (
    <Row>
      <Grid
        asChild
        {...rowStyle}
        // In the dark mode, bg.subtle is the colour of the card.
        _hover={{ bg: { base: 'bg.subtle', _dark: 'bg.muted' } }}
        // Inside: the card cuts everything that is outside the row.
        _focusVisible={{
          outline: '2px solid',
          outlineColor: 'colorPalette.focusRing',
          outlineOffset: '-2px',
        }}
        {...props}
      >
        <Link to={to}>{children}</Link>
      </Grid>
    </Row>
  )
}

/** A text that a person typed. It keeps its direction and starts with the row. */
function TypedText({ children }: { children: string }) {
  return (
    <Text overflowWrap="anywhere">
      <bdi>{children}</bdi>
    </Text>
  )
}

/** The first tasks that the user has taken and not finished. */
export function NextTasks({
  tasks,
  userId,
  now,
}: {
  tasks: Task[] | undefined
  userId: string | undefined
  now: Date
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const mine = tasks
    ?.filter(({ takenBy, result }) => takenBy?.id === userId && !result)
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))

  return (
    <HomeListCard
      title={t('home.nextTasks')}
      count={mine?.length}
      items={mine?.slice(0, 3)}
      emptyText={t('home.nextTasksEmpty')}
    >
      {(task) => {
        const { id, type, dueAt, place, animal } = task
        const alert = getAlert(task, now)
        const Icon = taskIcons[type]
        return (
          <LinkRow key={id} to={`${sections.tasks.path}#${id}`}>
            {animal ? (
              <AnimalPhoto
                animal={animal}
                boxSize="12"
                css={{ '& svg': { boxSize: '6' } }}
              />
            ) : (
              <Center
                boxSize="12"
                flexShrink="0"
                rounded="l2"
                bg="bg.muted"
                color="fg.muted"
              >
                <Icon size="24" />
              </Center>
            )}
            <Stack flex="1" minW="0" gap="0">
              <HStack gap="3" align="flex-start" justify="space-between">
                <HStack gap="1.5" align="flex-start" minW="0">
                  {animal && (
                    <Box asChild flexShrink="0" mt="1">
                      <Icon size="16" />
                    </Box>
                  )}
                  <Text fontWeight="semibold" overflowWrap="anywhere">
                    {t(`task.type.${type}`)}
                  </Text>
                </HStack>
                <Text
                  flexShrink="0"
                  fontWeight="semibold"
                  fontVariantNumeric="tabular-nums"
                  whiteSpace="nowrap"
                >
                  {formatTime(new Date(dueAt))}
                </Text>
              </HStack>
              <Text color="fg.muted" textStyle="sm" overflowWrap="anywhere">
                <bdi>{animal?.name ?? place}</bdi>
                {animal?.cage &&
                  ` · ${t('animal.cage', { cage: animal.cage })}`}
              </Text>
              {(alert || (animal && animal.warnings.length > 0)) && (
                <HStack gap="1.5" wrap="wrap" mt="1.5">
                  {alert && <TaskAlertLabel alert={alert} />}
                  {animal && <SafetyWarnings warnings={animal.warnings} />}
                </HStack>
              )}
            </Stack>
          </LinkRow>
        )
      }}
    </HomeListCard>
  )
}

const reasonStyles: Record<
  WatchedAnimal['reason'],
  { colorPalette: 'blue' | 'yellow'; Icon: LucideIcon }
> = {
  // Only information: its label is pale.
  new: { colorPalette: 'blue', Icon: Sparkles },
  didNotEat: { colorPalette: 'yellow', Icon: Utensils },
  drinksLittle: { colorPalette: 'yellow', Icon: GlassWater },
  newTreatment: { colorPalette: 'yellow', Icon: Pill },
  lostWeight: { colorPalette: 'yellow', Icon: Scale },
}

/** The animals that need more attention now. A row opens the profile. */
export function WatchedAnimals() {
  const { t } = useTranslation()
  const { formatDate, formatWeight } = useFormat()
  const { data: watchedAnimals } = useWatchedAnimals()

  return (
    <HomeListCard
      title={t('home.animals')}
      items={watchedAnimals}
      emptyText={t('home.animalsEmpty')}
      columns={{
        base: 'minmax(0, 1fr)',
        md: 'repeat(2, minmax(0, 1fr))',
        xl: 'minmax(0, 1fr)',
        '2xl': 'repeat(2, minmax(0, 1fr))',
      }}
    >
      {(watched) => {
        const { animal, reason } = watched
        const { colorPalette, Icon } = reasonStyles[reason]
        return (
          <LinkRow
            key={animal.id}
            to={`${sections.animals.path}/${animal.id}`}
            // The names in the two columns are on one line.
            alignContent="start"
          >
            <AnimalPhoto
              animal={animal}
              boxSize={{ base: '16', lg: '12', '2xl': '14' }}
              flexShrink="0"
              css={{ '& svg': { boxSize: '50%' } }}
            />
            {/* On a large screen, the labels are next to the name, so that the
                list is low. */}
            <Flex
              flex="1"
              minW="0"
              direction={{ base: 'column', lg: 'row' }}
              wrap={{ lg: 'wrap' }}
              align={{ lg: 'center' }}
              alignContent="flex-start"
              columnGap="3"
              rowGap={{ base: '0', lg: '0.5' }}
            >
              <Text overflowWrap="anywhere">
                <Span fontWeight="semibold">
                  <bdi>{animal.name}</bdi>
                </Span>
                {animal.cage && (
                  <Span ms="2" color="fg.muted" textStyle="sm">
                    {t('animal.cage', { cage: animal.cage })}
                  </Span>
                )}
              </Text>
              <HStack
                gap="1.5"
                wrap="wrap"
                order={{ base: '1', lg: '0' }}
                mt={{ base: '1.5', lg: '0' }}
              >
                {/* What can cause harm is always first. */}
                <SafetyWarnings warnings={animal.warnings} />
                <Badge
                  colorPalette={colorPalette}
                  size="lg"
                  variant={reason === 'new' ? 'subtle' : 'solid'}
                  height="auto"
                  whiteSpace="normal"
                >
                  <Icon size="16" />
                  {t(`watch.${reason}`)}
                </Badge>
              </HStack>
              <Box flexBasis={{ lg: 'full' }}>
                {watched.reason === 'lostWeight' ? (
                  <Text>
                    {t('watch.weight', {
                      weight: formatWeight(watched.weight),
                      previousWeight: formatWeight(watched.previousWeight),
                      day: formatDate(new Date(watched.previousWeightAt), {
                        weekday: 'long',
                      }),
                    })}
                  </Text>
                ) : (
                  <TypedText>{watched.text}</TypedText>
                )}
              </Box>
            </Flex>
          </LinkRow>
        )
      }}
    </HomeListCard>
  )
}

/** What the people of the last shift want to say. Only to read. */
export function BoardNotes({ now }: { now: Date }) {
  const { t } = useTranslation()
  const { formatDate, formatTime } = useFormat()
  const { data: notes } = useBoardNotes()

  const formatDay = (date: Date) => {
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    return date.toDateString() === yesterday.toDateString()
      ? t('home.yesterday')
      : formatDate(date)
  }

  return (
    <HomeListCard
      title={t('home.notes')}
      items={notes}
      emptyText={t('home.notesEmpty')}
      action={
        <Flex
          asChild
          align="center"
          flexShrink="0"
          minH="11"
          textStyle="sm"
          textDecoration="underline"
          rounded="l2"
          focusVisibleRing="outside"
        >
          <Link to={sections.board.path}>{t('home.openBoard')}</Link>
        </Flex>
      }
    >
      {(note) => {
        const createdAt = new Date(note.createdAt)
        const Icon = note.animal ? null : taskIcons[note.taskType]
        return (
          <Row key={note.id}>
            <Grid {...rowStyle}>
              {note.animal ? (
                <AnimalPhoto
                  animal={note.animal}
                  boxSize="10"
                  flexShrink="0"
                  rounded="full"
                  css={{ '& svg': { boxSize: '5' } }}
                />
              ) : (
                <Center
                  boxSize="10"
                  flexShrink="0"
                  rounded="full"
                  bg="bg.muted"
                  color="fg.muted"
                >
                  {Icon && <Icon size="20" />}
                </Center>
              )}
              <Box flex="1" minW="0">
                <Text fontWeight="semibold" overflowWrap="anywhere">
                  <bdi>{note.animal ? note.animal.name : note.place}</bdi>
                </Text>
                <TypedText>{note.text}</TypedText>
                <Text color="fg.muted" textStyle="sm" mt="0.5">
                  {t('home.noteInfo', {
                    name: note.author.name,
                    day: formatDay(createdAt),
                    // The time stays in one line with its AM or PM.
                    time: formatTime(createdAt).replace(/\s/g, ' '),
                  })}
                </Text>
              </Box>
            </Grid>
          </Row>
        )
      }}
    </HomeListCard>
  )
}

/** The people to ask for help now. */
export function ShiftMembers() {
  const { t } = useTranslation()
  const { data: shift } = useShift()

  return (
    <HomeListCard
      title={t('home.shift')}
      items={shift}
      emptyText={t('home.shiftEmpty')}
      columns={{
        base: 'minmax(0, 1fr)',
        md: 'repeat(2, minmax(0, 1fr))',
        lg: 'minmax(0, 1fr)',
      }}
    >
      {({ person, role, place }) => (
        <Row key={person.id}>
          <Grid {...rowStyle} alignItems="center">
            <Avatar.Root size="md" aria-hidden>
              <Avatar.Fallback name={person.name} />
            </Avatar.Root>
            <Box flex="1" minW="0" overflowWrap="anywhere">
              <Text fontWeight="semibold">
                <bdi>{person.name}</bdi>
              </Text>
              <Text color="fg.muted" textStyle="sm">
                {t(`role.${role}`)} · <bdi>{place}</bdi>
              </Text>
            </Box>
          </Grid>
        </Row>
      )}
    </HomeListCard>
  )
}
