import type { ReactNode } from 'react'
import {
  Box,
  Button,
  Center,
  Flex,
  Heading,
  HStack,
  Span,
  Stack,
  Text,
  type SystemStyleObject,
} from '@chakra-ui/react'
import { Check, HandHeart, IdCard, MapPin, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Animal, Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import type { TaskAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { useTaskActions } from '@/pages/useTaskActions'
import { useRole } from '@/shell/role'

const borderColors = {
  overdue: 'border.error',
  urgent: 'border.warning',
  late: undefined,
}

// The width of the card decides its layout, not the width of the screen: the same
// card is on a phone, in two columns and alone in a row.
const medium = '@container (min-width: 29rem)'
const wide = '@container (min-width: 44rem)'

const strip = { bg: 'bg.muted', borderTopWidth: '1px', px: '3', py: '2.5' }
const noStrip = { bg: 'transparent', borderTopWidth: '0', px: '0', py: '0' }

const layout: SystemStyleObject = {
  display: 'grid',
  height: 'full',
  // Phone: a small photo beside the text, and the actions in a footer.
  gridTemplateColumns: '4.25rem minmax(0, 1fr)',
  gridTemplateAreas: '"photo main" "text text" "foot foot"',
  gridTemplateRows: 'auto 1fr auto',
  columnGap: '3',
  '& [data-photo]': { ms: '3', mt: '3', width: '14', height: '14' },
  '& [data-main]': { pt: '3', pe: '3' },
  '& [data-text]': { ps: '3', pe: '3', pt: '2.5' },
  '& [data-foot]': {
    ...strip,
    mt: '3',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '2',
  },
  '& [data-end]': { display: 'flex', gap: '2', ms: 'auto' },
  '& [data-end]:only-child': { flex: '1' },
  '& [data-end]:only-child > *': { flex: '1' },
  // Your task: only the results are in the footer. The person and "Return task"
  // are above its line.
  '&[data-mine] [data-foot]': { ...noStrip, display: 'block', mt: '1' },
  '&[data-mine] [data-who]': { px: '3', pb: '1' },
  '&[data-mine] [data-end]': strip,
  '&[data-mine] [data-end] > *': { flex: '1' },

  // Tablet: a large square photo at the edge, and one footer for everything.
  [medium]: {
    gridTemplateColumns: '12rem minmax(0, 1fr)',
    gridTemplateAreas: '"photo main" "photo text" "foot foot"',
    columnGap: '4',
    '& [data-photo]': {
      ms: '0',
      mt: '0',
      width: 'full',
      height: 'full',
      minHeight: '12rem',
      rounded: 'none',
      '& svg': { boxSize: '35%' },
    },
    '& [data-main]': { pt: '4', pe: '4' },
    '& [data-text]': { ps: '0', pe: '4', pt: '2.5', pb: '4' },
    '& [data-foot], &[data-mine] [data-foot]': {
      ...strip,
      display: 'flex',
      px: '4',
      py: '3',
      mt: '0',
    },
    '&[data-mine] [data-who]': { px: '0', pb: '0', gap: '3' },
    '&[data-mine] [data-end]': noStrip,
    '&[data-mine] [data-end] > *': { flex: '0 0 auto', minWidth: '6.5rem' },
    '& [data-end]:only-child, & [data-end]:only-child > *': {
      flex: '0 0 auto',
    },
  },

  // Desktop: the footer is a column at the end side, so the card is low.
  [wide]: {
    gridTemplateColumns: '11rem minmax(0, 1fr) 15.5rem',
    gridTemplateAreas: '"photo main foot" "photo text foot"',
    gridTemplateRows: 'auto 1fr',
    '& [data-photo]': { minHeight: '11rem' },
    '& [data-main], & [data-text]': { pe: '0' },
    '& [data-foot], &[data-mine] [data-foot]': {
      borderTopWidth: '0',
      borderStartWidth: '1px',
      p: '4',
      flexDirection: 'column',
      flexWrap: 'nowrap',
      alignItems: 'stretch',
    },
    // On the line of the title, with a button or without it.
    '&[data-mine] [data-who]': { mt: '-2' },
    '& [data-end]': { ms: '0', mt: 'auto' },
    '& [data-end] > *, &[data-mine] [data-end] > *': {
      flex: '1',
      minWidth: '0',
    },
    '& [data-end]:only-child': { flex: '0 0 auto' },
    '& [data-end]:only-child > *': { flex: '1' },
  },
}

/**
 * One card for every size. On a phone, a small photo is beside the text; on a
 * larger card, a square photo is at the edge. The actions are always in a footer
 * with its own background.
 */
export function TaskCardK({
  task,
  user,
  alert,
  isSelected = false,
  onSelect,
  hasSheets = true,
}: {
  task: Task
  user: Person
  alert: TaskAlert | null
  /** Only on a desktop: the panel shows this task. */
  isSelected?: boolean
  onSelect?: () => void
  /** false: another component on the page has the sheets of this task. */
  hasSheets?: boolean
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const actions = useTaskActions(task, user)
  const { type, dueAt, place, instructions, animal, takenBy, result } = task
  const isMine = takenBy?.id === user.id
  const Icon = taskIcons[type]
  const time = (
    <Text
      flexShrink="0"
      fontWeight="semibold"
      fontVariantNumeric="tabular-nums"
      lineHeight="1.5rem"
    >
      {formatTime(new Date(dueAt))}
    </Text>
  )
  // The comment says more about a finished task than the instructions.
  const text = result ? result.comment : instructions

  const title = (
    <Heading as="h3" textStyle="lg" lineHeight="1.5rem">
      {onSelect ? (
        <Box
          as="button"
          cursor="pointer"
          textAlign="start"
          aria-current={isSelected}
          onClick={onSelect}
          outline="none"
          // The whole card is the button.
          _before={{ content: '""', position: 'absolute', inset: '0' }}
          _focusVisible={{
            _before: {
              outline: '2px solid',
              outlineColor: 'colorPalette.focusRing',
              outlineOffset: '-2px',
              rounded: 'l3',
            },
          }}
        >
          {t(`task.type.${type}`)}
        </Box>
      ) : (
        t(`task.type.${type}`)
      )}
    </Heading>
  )

  const main = (
    <Stack gap="1">
      <HStack gap="3" align="flex-start" justify="space-between">
        <HStack gap="2" align="flex-start" minW="0">
          {animal && (
            <Box asChild flexShrink="0" mt="0.5">
              <Icon size="20" />
            </Box>
          )}
          {title}
        </HStack>
        {time}
      </HStack>
      <HStack columnGap="2" rowGap="0" wrap="wrap" color="fg.muted">
        {animal && (
          <Text>
            <AnimalLink animal={animal} />
            {animal.cage && (
              <Span ms="2">{t('animal.cage', { cage: animal.cage })}</Span>
            )}
          </Text>
        )}
        <Place place={place} />
      </HStack>
      {(alert || (animal && animal.warnings.length > 0)) && (
        <HStack gap="1.5" wrap="wrap" mt="1">
          {alert && <TaskAlertLabel alert={alert} />}
          {animal && <SafetyWarnings warnings={animal.warnings} />}
        </HStack>
      )}
    </Stack>
  )

  let who: ReactNode = null
  if (result) {
    who = <TaskResultLabel type={result.type} />
  } else if (takenBy) {
    who = (
      <IconText icon={<UserRound size="18" />}>
        {isMine ? (
          t('task.ownerIsYou')
        ) : (
          <>
            <Span display="block" color="fg.muted" textStyle="xs">
              {t('task.ownerLabel')}
            </Span>
            <bdi>{takenBy.name}</bdi>
          </>
        )}
      </IconText>
    )
  } else if (role === 'staff') {
    who = task.isForVolunteers ? (
      <IconText icon={<HandHeart size="18" />}>
        {t('task.forVolunteers')}
      </IconText>
    ) : (
      <IconText icon={<IdCard size="18" />}>{t('task.staffOnly')}</IconText>
    )
  }

  let end: ReactNode = null
  if (result) {
    if (isMine || result.author.id === user.id) {
      end = (
        <Button
          {...taskButtonStyle}
          variant="outline"
          bg="bg"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.change')}
        </Button>
      )
    }
  } else if (!takenBy) {
    end = (
      <Button
        {...taskButtonStyle}
        px="4"
        loading={actions.isSavingOwner}
        onClick={actions.take}
      >
        {t('task.take')}
      </Button>
    )
  } else if (isMine) {
    end = (
      <>
        <Button {...taskButtonStyle} onClick={actions.markDone}>
          <Check />
          {t('task.result.done')}
        </Button>
        <Button
          {...taskButtonStyle}
          variant="outline"
          bg="bg"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.notDone')}
        </Button>
      </>
    )
  } else if (role === 'staff') {
    end = (
      <Button
        {...taskButtonStyle}
        variant="outline"
        bg="bg"
        aria-haspopup="dialog"
        onClick={actions.openRelease}
      >
        {t('task.release')}
      </Button>
    )
  }
  const hasResultButtons = isMine && !result

  return (
    <Box
      as="li"
      position="relative"
      overflow="hidden"
      containerType="inline-size"
      borderWidth="1px"
      rounded="l3"
      bg={isSelected ? 'bg.muted' : result ? 'bg.subtle' : 'bg.panel'}
      borderColor={alert ? borderColors[alert] : undefined}
      _hover={onSelect && !isSelected ? { bg: 'bg.subtle' } : undefined}
    >
      {isSelected && (
        <Box
          position="absolute"
          insetY="0"
          insetStart="0"
          zIndex="1"
          width="1"
          bg="colorPalette.solid"
        />
      )}
      <Box data-mine={hasResultButtons ? '' : undefined} css={layout}>
        <Box
          data-photo
          gridArea="photo"
          position="relative"
          overflow="hidden"
          rounded="l2"
          bg="bg.muted"
        >
          {animal ? (
            // A large target for the finger. A screen reader reads the link with
            // the name.
            <Box asChild position="absolute" inset="0">
              <Link to={`/animals/${animal.id}`} tabIndex={-1} aria-hidden>
                <AnimalPhoto animal={animal} boxSize="full" rounded="none" />
              </Link>
            </Box>
          ) : (
            <Center boxSize="full" color="fg.muted">
              <Icon size="40%" strokeWidth="1.5" />
            </Center>
          )}
        </Box>
        <Box data-main gridArea="main" minW="0">
          {main}
        </Box>
        {text && (
          // The text can have another direction than the card, so the space
          // around it belongs to the box.
          <Box data-text gridArea="text" minW="0">
            <Text dir="auto" whiteSpace="pre-wrap" overflowWrap="anywhere">
              {text}
            </Text>
          </Box>
        )}
        <Box data-foot gridArea="foot">
          {who && (
            <Flex
              data-who
              align="center"
              justify="space-between"
              wrap="wrap"
              gap="2"
              minW="0"
            >
              {who}
              {hasResultButtons && (
                <Button
                  {...taskButtonStyle}
                  variant="ghost"
                  // Its text ends where the other texts of the card end.
                  me="-3"
                  position="relative"
                  loading={actions.isSavingOwner}
                  onClick={actions.giveBack}
                >
                  {t('task.return')}
                </Button>
              )}
            </Flex>
          )}
          {end && (
            // Above the button that fills the card.
            <Box data-end position="relative">
              {end}
            </Box>
          )}
        </Box>
      </Box>
      {hasSheets && actions.sheets}
    </Box>
  )
}

function AnimalLink({ animal: { id, name } }: { animal: Animal }) {
  return (
    <Span
      asChild
      position="relative"
      color="fg"
      fontWeight="medium"
      textDecoration="underline"
      overflowWrap="anywhere"
    >
      <Link to={`/animals/${id}`}>
        <bdi>{name}</bdi>
      </Link>
    </Span>
  )
}

function Place({ place }: { place: string }) {
  return (
    <HStack gap="1" color="fg.muted">
      <Box asChild flexShrink="0">
        <MapPin size="16" />
      </Box>
      <Text dir="auto">{place}</Text>
    </HStack>
  )
}

function IconText({
  icon,
  children,
}: {
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <HStack gap="2" minW="0" textStyle="sm">
      <Box color="fg.muted" flexShrink="0">
        {icon}
      </Box>
      <Text overflowWrap="anywhere">{children}</Text>
    </HStack>
  )
}
