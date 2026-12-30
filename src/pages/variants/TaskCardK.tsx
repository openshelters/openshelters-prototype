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
import { Check, HandHeart, MapPin, UserRound } from 'lucide-react'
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

export type CardKind = 'k1' | 'k2' | 'k3'

const borderColors = {
  overdue: 'border.error',
  urgent: 'border.warning',
  late: undefined,
}

// The width of the card decides its layout, not the width of the screen: the same
// card is on a phone, in two columns and alone in a row.
const medium = '@container (min-width: 29rem)'
const wide = '@container (min-width: 56rem)'

const layouts: Record<CardKind, SystemStyleObject> = {
  k1: {
    gridTemplateColumns: '4rem minmax(0, 1fr) auto',
    gridTemplateAreas: '"photo main main" "text text text" "foot foot foot"',
    gridTemplateRows: 'auto 1fr auto',
    // Nothing to say next to the button: it goes next to the text.
    '&[data-alone]': {
      gridTemplateAreas: '"photo main main" "text text foot"',
      gridTemplateRows: 'auto 1fr',
      '& [data-foot]': { alignSelf: 'end' },
    },
    [medium]: {
      gridTemplateColumns: '5rem minmax(0, 1fr) auto',
      gridTemplateAreas:
        '"photo main main" "photo text text" "photo foot foot"',
      gridTemplateRows: 'auto auto 1fr',
      columnGap: '4',
      p: '4',
      '& [data-foot]': { alignSelf: 'end' },
      '& [data-who]': { flex: '0 1 auto' },
      '& [data-end]': { flex: '0 0 auto' },
      '& [data-end] > *': { flexShrink: '0' },
      '& [data-end] button': { minWidth: '6rem' },
      '&[data-alone]': {
        gridTemplateAreas: '"photo main main" "photo text foot"',
        gridTemplateRows: 'auto 1fr',
      },
    },
    // One card in the place of two: its halves are in line with the cards above.
    [wide]: {
      gridTemplateColumns: '5rem calc(50% - 5.5rem) minmax(0, 1fr)',
      '&, &[data-alone]': {
        gridTemplateAreas: '"photo main text" "photo main foot"',
        gridTemplateRows: 'auto 1fr',
      },
      '& [data-main]': { paddingInlineEnd: '8' },
    },
  },
  k2: {
    gridTemplateColumns: '6rem minmax(0, 1fr)',
    gridTemplateAreas: '"photo main" "photo text" "photo foot"',
    gridTemplateRows: 'auto 1fr auto',
    [medium]: { gridTemplateColumns: '9rem minmax(0, 1fr)', columnGap: '4' },
  },
  k3: {
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gridTemplateAreas: '"main animal" "text text" "foot foot"',
    gridTemplateRows: 'auto 1fr auto',
    '&:not(:has([data-animal])) [data-main]': { gridColumn: '1 / -1' },
  },
}

/**
 * Variants of the card of a task that use the space better:
 * k1: a photo beside the text; the person and the button share the last line.
 * k2: a photo as high as the card at its edge.
 * k3: what to do at the start side, the animal with its warnings at the end side.
 */
export function TaskCardK({
  kind,
  task,
  user,
  alert,
  isSelected = false,
  onSelect,
  hasSheets = true,
}: {
  kind: CardKind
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

  let main: ReactNode
  if (kind === 'k3') {
    main = (
      <Stack gap="1.5">
        <HStack gap="2" align="flex-start">
          <Box asChild flexShrink="0" mt="0.5">
            <Icon size="20" />
          </Box>
          {title}
        </HStack>
        <HStack gap="1.5" wrap="wrap">
          {time}
          {alert && <TaskAlertLabel alert={alert} />}
        </HStack>
        <Place place={place} />
      </Stack>
    )
  } else {
    main = (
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
  }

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
  } else if (role === 'staff' && task.isForVolunteers) {
    who = (
      <IconText icon={<HandHeart size="18" />}>
        {t('task.forVolunteers')}
      </IconText>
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
        <Button {...taskButtonStyle} flex="1" onClick={actions.markDone}>
          <Check />
          {t('task.result.done')}
        </Button>
        <Button
          {...taskButtonStyle}
          flex="1"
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
      <Box
        display="grid"
        height="full"
        columnGap="3"
        rowGap="2.5"
        p={kind === 'k2' ? '0' : '3'}
        data-alone={who || !end ? undefined : ''}
        css={layouts[kind]}
      >
        {kind !== 'k3' && (
          <Picture task={task} isAtEdge={kind === 'k2'}>
            <Icon size="28" />
          </Picture>
        )}
        <Box
          data-main
          gridArea="main"
          minW="0"
          pt={kind === 'k2' ? '3' : undefined}
          pe={kind === 'k2' ? '3' : undefined}
        >
          {main}
        </Box>
        {kind === 'k3' && animal && (
          <Stack
            data-animal
            gridArea="animal"
            gap="2"
            p="2"
            bg="bg.muted"
            rounded="l2"
          >
            <HStack gap="2.5">
              <PhotoLink animal={animal} boxSize="11" />
              <Box minW="0" lineHeight="1.25rem">
                <AnimalLink animal={animal} />
                {animal.cage && (
                  <Text color="fg.muted" textStyle="sm">
                    {t('animal.cage', { cage: animal.cage })}
                  </Text>
                )}
              </Box>
            </HStack>
            <SafetyWarnings warnings={animal.warnings} />
          </Stack>
        )}
        {text && (
          <Text
            gridArea="text"
            dir="auto"
            pe={kind === 'k2' ? '3' : undefined}
            whiteSpace="pre-wrap"
            overflowWrap="anywhere"
          >
            {text}
          </Text>
        )}
        <Flex
          data-foot
          gridArea="foot"
          align="center"
          justify="space-between"
          wrap="wrap"
          gap="2"
          pe={kind === 'k2' ? '3' : undefined}
          pb={kind === 'k2' ? '3' : undefined}
        >
          <Flex
            data-who
            hidden={!who}
            align="center"
            justify="space-between"
            gap="3"
            minW="0"
            flexGrow={hasResultButtons ? '1' : undefined}
            flexBasis={hasResultButtons ? 'full' : undefined}
          >
            {who}
            {/* Away from the results, so that nobody returns a task by
                accident. */}
            {hasResultButtons && (
              <Button
                {...taskButtonStyle}
                variant="outline"
                bg="bg"
                position="relative"
                loading={actions.isSavingOwner}
                onClick={actions.giveBack}
              >
                {t('task.return')}
              </Button>
            )}
          </Flex>
          {end && (
            <Flex
              data-end
              // Above the button that fills the card.
              position="relative"
              gap="2"
              ms="auto"
              flexGrow={hasResultButtons ? '1' : undefined}
            >
              {end}
            </Flex>
          )}
        </Flex>
      </Box>
      {hasSheets && actions.sheets}
    </Box>
  )
}

/** The photo of the animal, or the icon of the task when it is about no animal. */
function Picture({
  task: { animal },
  isAtEdge,
  children,
}: {
  task: Task
  isAtEdge: boolean
  children: ReactNode
}) {
  const style = isAtEdge
    ? ({ width: 'full', height: 'full', rounded: 'none' } as const)
    : ({ width: 'full', aspectRatio: 'square', rounded: 'l2' } as const)
  return (
    <Box gridArea="photo" position="relative" minW="0">
      {animal ? (
        <PhotoLink animal={animal} {...style} isAtEdge={isAtEdge} />
      ) : (
        <Center {...style} bg="bg.muted" color="fg.muted">
          {children}
        </Center>
      )}
    </Box>
  )
}

/** A large target for the finger. A screen reader reads the link with the name. */
function PhotoLink({
  animal,
  isAtEdge = false,
  ...props
}: {
  animal: Animal
  isAtEdge?: boolean
  boxSize?: string
  width?: string
  height?: string
  aspectRatio?: string
  rounded?: string
}) {
  return (
    <Box
      asChild
      display="block"
      flexShrink="0"
      position={isAtEdge ? 'absolute' : 'relative'}
      inset={isAtEdge ? '0' : undefined}
      {...props}
    >
      <Link to={`/animals/${animal.id}`} tabIndex={-1} aria-hidden>
        <AnimalPhoto
          animal={animal}
          boxSize="full"
          rounded={props.rounded ?? 'l2'}
        />
      </Link>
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
