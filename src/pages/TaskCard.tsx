import { useId, type ReactNode } from 'react'
import {
  Badge,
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
import {
  Check,
  HandHeart,
  IdCard,
  LifeBuoy,
  MapPin,
  UserRound,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Animal, HelpArticle, Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { getTaskHelpPath } from '@/pages/helpArticles'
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

// The width of the card decides its layout, not the width of the screen: on a
// desktop, the side panel takes a part of the screen.
const medium = '@container (min-width: 37rem)'
const wide = '@container (min-width: 56rem)'

const layout: SystemStyleObject = {
  display: 'grid',
  height: 'full',
  // Phone: a small photo beside the text, and the footer under both.
  gridTemplateColumns: '4.25rem minmax(0, 1fr)',
  gridTemplateAreas: '"photo main" "text text" "foot foot"',
  gridTemplateRows: 'auto 1fr auto',
  columnGap: '3',
  '& [data-photo]': {
    ms: '3',
    mt: '3',
    width: '14',
    height: '14',
    rounded: 'l2',
  },
  '& [data-main]': { pt: '3', pe: '3' },
  '& [data-text]': { px: '3', pt: '2.5' },
  '& [data-foot]': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '2',
    mt: '3',
    px: '3',
    py: '2.5',
    bg: 'bg.muted',
    borderTopWidth: '1px',
  },
  '& [data-end]': { display: 'flex', gap: '2', ms: 'auto' },
  '& [data-end] > *': { flexShrink: '1' },
  // A button without a text next to it.
  '& [data-end]:only-child': { flex: '1' },
  '& [data-end]:only-child > *': { flex: '1' },
  // Three buttons fit in one line without the icon.
  '@container (max-width: 21.75rem)': {
    '&[data-mine] [data-end] svg': { display: 'none' },
  },

  // A large photo at the edge, and the footer beside it.
  [medium]: {
    gridTemplateColumns: '13rem minmax(0, 1fr)',
    gridTemplateAreas: '"photo main" "photo text" "photo foot"',
    columnGap: '0',
    '& [data-photo]': {
      ms: '0',
      mt: '0',
      width: 'full',
      height: 'full',
      minHeight: '13rem',
      rounded: 'none',
      // Without a photo, this place has the same colour as the footer.
      borderEndWidth: '1px',
      '& svg': { boxSize: '35%' },
    },
    '& [data-main]': { px: '4' },
    '& [data-text]': { px: '4', pb: '3' },
    '& [data-foot]': { mt: '0', px: '4', py: '2' },
    '& [data-end] > *': { minWidth: '6.5rem' },
    '& [data-end]:only-child, & [data-end]:only-child > *': {
      flex: '0 0 auto',
    },
  },
  // The instructions are next to the name of the task, so that a very wide card is
  // low and has no large empty place.
  [wide]: {
    gridTemplateColumns: '11rem minmax(0, 1fr) minmax(0, 1fr)',
    gridTemplateAreas: '"photo main text" "photo foot foot"',
    gridTemplateRows: '1fr auto',
    '& [data-photo]': { minHeight: '11rem' },
    '& [data-main]': { pb: '3' },
    '& [data-text]': { pt: '3', pe: '24' },
    '& [data-time]': { position: 'absolute', top: '3', insetEnd: '4' },
  },
}

/**
 * One task: free, taken or finished. Only the person who took it records its
 * result. The staff can release a task of another person. The actions are in the
 * footer, and the main button is always at its end.
 */
export function TaskCard({
  task,
  user,
  alert,
  isLinked,
  isSelected = false,
  onSelect,
  hasSheets = true,
  articles,
}: {
  task: Task
  user: Person
  alert: TaskAlert | null
  /** The user has opened the task from a notification. */
  isLinked: boolean
  /** Only on a desktop: the panel shows this task. */
  isSelected?: boolean
  onSelect?: () => void
  /** false: another component on the page has the sheets of this task. */
  hasSheets?: boolean
  /** The help for the task: a link to each article under the instructions. */
  articles: HelpArticle[]
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const actions = useTaskActions(task, user)
  const { id, type, dueAt, place, instructions, animal, takenBy, result } = task
  const titleId = useId()
  const isMine = takenBy?.id === user.id
  const Icon = taskIcons[type]
  const time = (
    <Text
      data-time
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
    <Heading as="h3" id={titleId} textStyle="lg" lineHeight="1.5rem">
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
          {isMine && alert === 'overdue' && (
            // In the group of urgent tasks, the name of the group does not say it.
            <Badge size="lg" variant="outline">
              <UserRound size="16" />
              {t('task.ownerIsYou')}
            </Badge>
          )}
          {animal && <SafetyWarnings warnings={animal.warnings} />}
        </HStack>
      )}
    </Stack>
  )

  // At the start of the footer: the result, the person or who can do the task.
  let who: ReactNode = null
  if (result) {
    who = (
      <HStack gap="2" wrap="wrap">
        <TaskResultLabel type={result.type} />
        <Box color="fg.muted" textStyle="sm" _empty={{ display: 'none' }}>
          {takenBy && !isMine && (
            <Text>{t('task.owner', { name: takenBy.name })}</Text>
          )}
          {result.author.id !== takenBy?.id && (
            <Text>{t('task.author', { name: result.author.name })}</Text>
          )}
        </Box>
      </HStack>
    )
  } else if (isMine) {
    // Away from the results, so that nobody returns a task by accident. The name
    // of the group already says that it is the task of the user.
    who = (
      <Button
        {...taskButtonStyle}
        variant="outline"
        bg="bg"
        // Above the button that fills the card.
        position="relative"
        loading={actions.isSavingOwner}
        onClick={actions.giveBack}
      >
        {t('task.return')}
      </Button>
    )
  } else if (takenBy) {
    who = (
      <IconText icon={<UserRound size="18" />}>
        <Span display="block" color="fg.muted" textStyle="xs">
          {t('task.ownerLabel')}
        </Span>
        <bdi>{takenBy.name}</bdi>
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
        <Button
          {...taskButtonStyle}
          variant="outline"
          bg="bg"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.notDone')}
        </Button>
        {/* The main button is the last one on every card. */}
        <Button {...taskButtonStyle} onClick={actions.markDone}>
          <Check />
          {t('task.result.done')}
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

  return (
    <Box
      as="li"
      id={id}
      aria-labelledby={titleId}
      // Under the header of a larger screen.
      scrollMarginTop={{ base: '4', md: '28' }}
      // A desktop also selects the task of a notification, so only one card has
      // the frame. It covers the border.
      outline={isSelected || (isLinked && !onSelect) ? '2px solid' : undefined}
      outlineColor="colorPalette.solid"
      outlineOffset={isSelected ? '-1px' : '2px'}
      position="relative"
      overflow="hidden"
      containerType="inline-size"
      borderWidth="1px"
      rounded="l3"
      // A finished task is darker than the page, so that the white cards of the
      // open tasks are clearer.
      bg={result ? { base: 'bg.muted', _dark: 'bg.subtle' } : 'bg.panel'}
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
      <Box data-mine={isMine && !result ? '' : undefined} css={layout}>
        <Box
          data-photo
          gridArea="photo"
          position="relative"
          overflow="hidden"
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
        {(text || articles.length > 0) && (
          // The text can have another direction than the card, so the space
          // around it belongs to the box.
          <Box data-text gridArea="text" minW="0">
            {text && (
              <Text dir="auto" whiteSpace="pre-wrap" overflowWrap="anywhere">
                {text}
              </Text>
            )}
            {articles.length > 0 && (
              // The links are high for a finger. The empty part above and below
              // their text is also the space around them.
              <Box
                mt={text ? { md: '1', _pointerCoarse: '0' } : linkMargin}
                mb={linkMargin}
              >
                {articles.map((article) => (
                  <ArticleLink key={article.id} article={article} taskId={id} />
                ))}
              </Box>
            )}
          </Box>
        )}
        <Box data-foot gridArea="foot">
          {who && (
            <Flex data-who direction="column" minW="0">
              {who}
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

const linkMargin = { base: '-2.5', md: '-1', _pointerCoarse: '-2.5' }

function ArticleLink({
  article: { id, title },
  taskId,
}: {
  article: HelpArticle
  taskId: string
}) {
  return (
    <HStack
      asChild
      gap="2"
      width="fit-content"
      minH={{ base: '11', md: '8', _pointerCoarse: '11' }}
      rounded="l2"
      focusVisibleRing="outside"
    >
      <Link to={getTaskHelpPath(id, taskId)}>
        <Box asChild flexShrink="0" color="fg.muted">
          <LifeBuoy size="18" />
        </Box>
        <Span textDecoration="underline" overflowWrap="anywhere">
          <bdi>{title}</bdi>
        </Span>
      </Link>
    </HStack>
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
