import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  Grid,
  HStack,
  Stack,
  Text,
  useBreakpointValue,
} from '@chakra-ui/react'
import { Check, HandHeart } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Person, Task } from '@/api/types'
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

/**
 * One task on a desktop. All rows of all groups have the same columns, and every
 * column has two lines: a name and a detail. A click anywhere opens the task.
 */
export function TaskRow({
  isCard,
  task,
  user,
  alert,
  isSelected,
  onSelect,
}: {
  /** A higher separate card, not a line of a table. */
  isCard: boolean
  task: Task
  user: Person
  alert: TaskAlert | null
  isSelected: boolean
  onSelect: () => void
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const { type, dueAt, place, animal } = task
  const Icon = taskIcons[type]
  const isStaff = role === 'staff'
  const isWide = useBreakpointValue(
    { base: false, '2xl': true },
    { ssr: false },
  )
  const pictureSize = isCard
    ? ({ base: '12', '2xl': '14' } as const)
    : ({ base: '10', '2xl': '12' } as const)
  const forVolunteers = isStaff && task.isForVolunteers
  const cage = animal?.cage && t('animal.cage', { cage: animal.cage })
  const warnings = animal && animal.warnings.length > 0 && (
    <SafetyWarnings warnings={animal.warnings} />
  )

  return (
    <Box
      as="li"
      position="relative"
      bg={isSelected ? 'bg.muted' : 'bg.panel'}
      _hover={isSelected ? undefined : { bg: 'bg.subtle' }}
      {...(isCard && {
        borderWidth: '1px',
        rounded: 'l3',
        shadow: 'xs',
        overflow: 'hidden',
        borderColor: isSelected ? 'border.emphasized' : undefined,
      })}
    >
      {isSelected && (
        <Box
          position="absolute"
          insetY="0"
          insetStart="0"
          width="1"
          bg="colorPalette.solid"
        />
      )}
      <Grid
        templateColumns={{
          base: `6.75rem minmax(0, 1fr) minmax(0, 1.5fr) ${isStaff ? '1.25rem ' : ''}7rem`,
          '2xl': `7rem minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.2fr) ${isStaff ? '9rem ' : ''}9rem`,
        }}
        columnGap={{ base: '3', '2xl': '6' }}
        alignItems="center"
        minH={isCard ? '24' : '18'}
        px={{ base: '4', '2xl': '5' }}
        py={isCard ? '4' : '2'}
      >
        <TwoLines
          first={
            <Text
              fontWeight="semibold"
              fontVariantNumeric="tabular-nums"
              whiteSpace="nowrap"
            >
              {formatTime(new Date(dueAt))}
            </Text>
          }
          second={alert && <TaskAlertLabel alert={alert} />}
        />
        <HStack gap={{ base: '2', '2xl': '4' }} minW="0">
          <Center
            hideBelow="2xl"
            boxSize={pictureSize}
            flexShrink="0"
            rounded="l2"
            bg={isSelected ? 'bg' : 'bg.muted'}
          >
            <Icon size="22" />
          </Center>
          <TwoLines
            first={
              <HStack
                as="button"
                gap="2"
                minW="0"
                cursor="pointer"
                textAlign="start"
                fontWeight="semibold"
                aria-current={isSelected}
                onClick={onSelect}
                outline="none"
                // The whole row is the button.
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
                <Box asChild flexShrink="0" hideFrom="2xl">
                  <Icon size="20" />
                </Box>
                {t(`task.type.${type}`)}
              </HStack>
            }
            second={
              <Text
                dir="auto"
                color="fg.muted"
                textStyle="sm"
                // Under the name, not under the icon.
                ps={{ base: '7', '2xl': '0' }}
              >
                {place}
              </Text>
            }
          />
        </HStack>
        <HStack gap={{ base: '3', '2xl': '4' }} minW="0">
          {animal && (
            <>
              <AnimalPhoto
                animal={animal}
                boxSize={pictureSize}
                flexShrink="0"
              />
              <TwoLines
                first={
                  <HStack gap="2" align="baseline">
                    <Text fontWeight="medium" overflowWrap="anywhere">
                      <bdi>{animal.name}</bdi>
                    </Text>
                    {/* The warnings take the second line. */}
                    <Text
                      hideFrom="2xl"
                      color="fg.muted"
                      textStyle="sm"
                      flexShrink="0"
                    >
                      {cage}
                    </Text>
                  </HStack>
                }
                second={
                  isWide ? (
                    <Text color="fg.muted" textStyle="sm">
                      {cage}
                    </Text>
                  ) : (
                    warnings
                  )
                }
              />
            </>
          )}
        </HStack>
        <Box hideBelow="2xl">{warnings}</Box>
        {isStaff && (
          <Box>
            {forVolunteers && (
              <>
                <Badge
                  size="lg"
                  variant="outline"
                  hideBelow="2xl"
                  height="auto"
                  whiteSpace="normal"
                >
                  <HandHeart size="16" />
                  {t('task.forVolunteers')}
                </Badge>
                {/* No space for the words: they are in the panel. */}
                <Box
                  hideFrom="2xl"
                  color="fg.muted"
                  role="img"
                  aria-label={t('task.forVolunteers')}
                  title={t('task.forVolunteers')}
                >
                  <HandHeart size="20" />
                </Box>
              </>
            )}
          </Box>
        )}
        <RowEnd task={task} user={user} />
      </Grid>
    </Box>
  )
}

/**
 * The lines have the same height in every column, so the names of a row are on
 * one line, and also the details. A name without a detail is in the middle, as the
 * picture and the button.
 */
function TwoLines({ first, second }: { first: ReactNode; second: ReactNode }) {
  return (
    <Stack gap="0.5" minW="0">
      <Flex align="center" minH="6">
        {first}
      </Flex>
      {second && (
        <Flex align="center" minH="7">
          {second}
        </Flex>
      )}
    </Stack>
  )
}

/**
 * The most frequent action, or why there is none: the result, or the person who
 * took the task. The panel has all actions.
 */
function RowEnd({ task, user }: { task: Task; user: Person }) {
  const { t } = useTranslation()
  const actions = useTaskActions(task, user)
  const { takenBy, result } = task
  if (result) return <TaskResultLabel type={result.type} />
  if (takenBy && takenBy.id !== user.id) {
    return (
      <Box>
        <Text color="fg.muted" textStyle="sm">
          {t('task.ownerLabel')}
        </Text>
        <Text textStyle="sm" fontWeight="medium" overflowWrap="anywhere">
          <bdi>{takenBy.name}</bdi>
        </Text>
      </Box>
    )
  }
  return (
    <Button
      {...taskButtonStyle}
      variant="outline"
      bg="bg"
      width="full"
      // Above the button that fills the row.
      position="relative"
      loading={actions.isSavingOwner}
      onClick={takenBy ? actions.markDone : actions.take}
    >
      {takenBy && <Check />}
      {t(takenBy ? 'task.result.done' : 'task.take')}
    </Button>
  )
}
