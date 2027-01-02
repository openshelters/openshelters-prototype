import { useId, type ReactNode } from 'react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  IconButton,
  Menu,
  Portal,
  Span,
  Text,
} from '@chakra-ui/react'
import { CircleCheck, Clock, Ellipsis, Eye, Flag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { BoardNote, Person } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { isPast, needsConfirmation } from '@/pages/boardFilters'
import { noteActions, type NoteAction } from '@/pages/noteActions'
import { NotePicture } from '@/pages/NotePicture'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { useFormatNote } from '@/pages/useFormatNote'
import { useRole } from '@/shell/role'

/** One note on the board. */
export function NoteCard({
  note,
  user,
  now,
  onConfirm,
  onAction,
  onOpenMore,
}: {
  note: BoardNote
  user: Person
  now: Date
  /** The user has read an important note. */
  onConfirm: () => void
  /** undefined: the user cannot change the note. */
  onAction?: (action: NoteAction) => void
  /** Only on a phone: opens the sheet with the actions. */
  onOpenMore: () => void
}) {
  const { t } = useTranslation()
  const { role } = useRole()
  const { formatInfo, formatUntil } = useFormatNote(now)
  const titleId = useId()
  const { text, animal, isImportant, audience } = note
  const until = formatUntil(note)

  return (
    <Grid
      as="li"
      aria-labelledby={titleId}
      templateColumns="auto minmax(0, 1fr)"
      columnGap={{ base: '3', md: '4' }}
      p="4"
      borderWidth="1px"
      rounded="l3"
      bg="bg.panel"
      // Not `colorPalette`: the button inside keeps the accent colour.
      {...(isImportant && {
        bg: 'yellow.subtle/50',
        borderColor: 'yellow.emphasized',
      })}
    >
      <NotePicture
        animal={animal}
        boxSize={{ base: '10', md: '12' }}
        {...(isImportant && { bg: 'yellow.muted', color: 'yellow.fg' })}
      />
      <Box minW="0">
        <Flex gap="2" align="flex-start">
          <HStack
            flex="1"
            minW="0"
            wrap="wrap"
            columnGap="2"
            rowGap="1.5"
            // As high as a label, so that every first line looks the same.
            minH="7"
          >
            <Heading
              as="h2"
              id={titleId}
              textStyle="md"
              fontWeight="semibold"
              overflowWrap="anywhere"
            >
              {animal ? <bdi>{animal.name}</bdi> : t('board.about.general')}
            </Heading>
            {animal?.cage && (
              <Text color="fg.muted" textStyle="sm">
                {t('animal.cage', { cage: animal.cage })}
              </Text>
            )}
            {isImportant && (
              <Badge
                colorPalette="yellow"
                size="lg"
                variant="solid"
                height="auto"
                whiteSpace="normal"
              >
                <Flag size="16" />
                {t('board.important')}
              </Badge>
            )}
            {animal && <SafetyWarnings warnings={animal.warnings} />}
          </HStack>
          {onAction && (
            <MoreButton onAction={onAction} onOpenMore={onOpenMore} />
          )}
        </Flex>
        <Flex
          // On a wide card, the confirmation is next to the text. The side panel
          // of a desktop makes the card narrow again.
          direction={{ base: 'column', lg: 'row', xl: 'column', '2xl': 'row' }}
          align={{ lg: 'flex-end', xl: 'stretch', '2xl': 'flex-end' }}
          columnGap="6"
          rowGap="3"
        >
          <Box flex="1" minW="0">
            <Text
              dir="auto"
              // A short English text starts next to the picture in Arabic too.
              width="fit-content"
              mt="1"
              maxW="68ch"
              textStyle={{ base: 'sm', md: 'md' }}
              whiteSpace="pre-wrap"
              overflowWrap="anywhere"
            >
              {text}
            </Text>
            <HStack
              wrap="wrap"
              columnGap="4"
              rowGap="0.5"
              mt="1.5"
              color="fg.muted"
              textStyle={{ base: 'xs', md: 'sm' }}
            >
              <Text>{formatInfo(note)}</Text>
              {until && <Fact icon={<Clock size="14" />}>{until}</Fact>}
              {/* A volunteer sees only these notes. */}
              {role !== 'volunteer' && audience.includes('volunteers') && (
                <Fact icon={<Eye size="14" />}>{t('board.volunteersSee')}</Fact>
              )}
            </HStack>
          </Box>
          {isImportant && (
            <Confirmation
              note={note}
              user={user}
              canConfirm={!isPast(note, now)}
              onConfirm={onConfirm}
            />
          )}
        </Flex>
      </Box>
    </Grid>
  )
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <HStack gap="1">
      {icon}
      <Text>{children}</Text>
    </HStack>
  )
}

const maxAvatars = 4

// On a wide card, the button is at the end edge of the card, after the people who
// have read the note. A screen reader reads the button first on every card.
const rowDirection = {
  base: 'row',
  lg: 'row-reverse',
  xl: 'row',
  '2xl': 'row-reverse',
} as const

/** Whether the user has read an important note, and who else has. */
function Confirmation({
  note,
  user,
  canConfirm,
  onConfirm,
}: {
  note: BoardNote
  user: Person
  canConfirm: boolean
  onConfirm: () => void
}) {
  const { t } = useTranslation()
  const { formatNumber } = useFormat()
  const { readBy } = note
  const isRead = readBy.some(({ id }) => id === user.id)
  return (
    <Flex
      wrap="wrap"
      direction={rowDirection}
      align="center"
      justify="space-between"
      columnGap="5"
      rowGap="2"
      flexShrink="0"
      maxW="full"
      // The same height before and after the button: nothing below moves.
      minH={{ base: '11', md: '10', _pointerCoarse: '11' }}
    >
      {canConfirm && needsConfirmation(note, user.id) && (
        <Button {...taskButtonStyle} px="4" onClick={onConfirm}>
          {t('board.confirm')}
        </Button>
      )}
      {isRead && (
        <HStack gap="2" textStyle="sm" fontWeight="medium">
          <Span color="fg.success">
            <CircleCheck size="20" />
          </Span>
          {t('board.confirmed')}
        </HStack>
      )}
      <Flex
        gap="2.5"
        direction={rowDirection}
        align="center"
        ms={{ base: 'auto', lg: '0', xl: 'auto', '2xl': '0' }}
      >
        <Text color="fg.muted" textStyle="sm">
          {t('board.readBy', { count: readBy.length })}
        </Text>
        {readBy.length > 0 && (
          <AvatarGroup
            aria-hidden
            hideBelow="md"
            size="xs"
            variant="subtle"
            spaceX="-1.5"
            stacking="last-on-top"
            css={{
              '& [data-group-item]': {
                borderColor: 'bg.panel',
                // The next avatar does not cover wide letters.
                '--avatar-font-size': '0.6875rem',
              },
            }}
          >
            {readBy.slice(0, maxAvatars).map(({ id, name }) => (
              <Avatar.Root key={id}>
                <Avatar.Fallback name={name} />
              </Avatar.Root>
            ))}
            {readBy.length > maxAvatars && (
              <Avatar.Root>
                <Avatar.Fallback>
                  {formatNumber(readBy.length - maxAvatars, {
                    signDisplay: 'always',
                  })}
                </Avatar.Fallback>
              </Avatar.Root>
            )}
          </AvatarGroup>
        )}
      </Flex>
    </Flex>
  )
}

/** A menu next to the button; on a phone, a sheet near the thumb. */
function MoreButton({
  onAction,
  onOpenMore,
}: {
  onAction: (action: NoteAction) => void
  onOpenMore: () => void
}) {
  const { t } = useTranslation()
  const style = {
    variant: 'ghost',
    size: { base: 'lg', md: 'sm', _pointerCoarse: 'lg' },
    // The dots end where the text of the card ends, and the first line does not
    // get higher.
    mt: { base: '-2', md: '-1', _pointerCoarse: '-2' },
    mb: { base: '-2', md: '-1', _pointerCoarse: '-2' },
    me: '-2.5',
    'aria-label': t('action.more'),
  } as const
  return (
    <>
      <IconButton
        {...style}
        hideFrom="md"
        aria-haspopup="dialog"
        onClick={onOpenMore}
      >
        <Ellipsis />
      </IconButton>
      <Box hideBelow="md">
        <Menu.Root
          positioning={{ placement: 'bottom-end' }}
          onSelect={({ value }) => onAction(value as NoteAction)}
        >
          <Menu.Trigger asChild>
            <IconButton {...style} title={t('action.more')}>
              <Ellipsis />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content>
                {noteActions.map(({ name, Icon }) => (
                  <Menu.Item
                    key={name}
                    value={name}
                    gap="2.5"
                    minH={{ base: '9', _pointerCoarse: '11' }}
                  >
                    <Icon size="16" />
                    {t(`board.${name}`)}
                  </Menu.Item>
                ))}
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </Box>
    </>
  )
}
