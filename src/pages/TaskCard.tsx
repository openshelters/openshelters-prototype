import { useId } from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  HStack,
  Span,
  Stack,
  Text,
} from '@chakra-ui/react'
import { Check, HandHeart, MapPin, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Animal, Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import type { TaskAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { useTaskActions } from '@/pages/useTaskActions'
import { useRole } from '@/shell/role'

const borderColors = {
  overdue: 'border.error',
  urgent: 'border.warning',
  late: undefined,
}

/**
 * One task: free, taken or finished. Only the person who took it records its
 * result. The staff can release a task of another person.
 */
export function TaskCard({
  task,
  user,
  alert,
  isLinked,
}: {
  task: Task
  user: Person
  alert: TaskAlert | null
  /** The user has opened the task from a notification. */
  isLinked: boolean
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const titleId = useId()
  const { role } = useRole()
  const { id, type, dueAt, place, instructions, animal, takenBy, result } = task
  const isMine = takenBy?.id === user.id
  const canRelease = role === 'staff' && takenBy && !isMine && !result
  const {
    isSavingOwner,
    take,
    giveBack,
    markDone,
    openResult,
    openRelease,
    sheets,
  } = useTaskActions(task, user)
  const Icon = taskIcons[type]

  return (
    <Card.Root
      as="li"
      id={id}
      // Under the search bar of a larger screen.
      scrollMarginTop={{ base: '4', md: '20' }}
      outline={isLinked ? '2px solid' : undefined}
      outlineColor="colorPalette.solid"
      outlineOffset="2px"
      overflow="hidden"
      aria-labelledby={titleId}
      bg={result ? 'bg.subtle' : undefined}
      borderColor={alert ? borderColors[alert] : undefined}
    >
      {/* Away from the results, so that nobody returns a task by accident. */}
      {takenBy && (
        <HStack
          gap="2"
          justify="space-between"
          minH="11"
          px="4"
          py="2"
          bg="bg.muted"
          borderBottomWidth="1px"
        >
          <Stack gap="0" minW="0">
            <HStack gap="2" fontWeight={isMine ? 'semibold' : undefined}>
              <Box asChild flexShrink="0">
                <UserRound size="16" />
              </Box>
              <Text overflowWrap="anywhere">
                {isMine
                  ? t('task.ownerIsYou')
                  : t('task.owner', { name: takenBy.name })}
              </Text>
            </HStack>
            {result && result.author.id !== takenBy.id && (
              <Text color="fg.muted" textStyle="sm">
                {t('task.author', { name: result.author.name })}
              </Text>
            )}
          </Stack>
          {isMine && !result && (
            <Button
              {...taskButtonStyle}
              variant="outline"
              bg="bg"
              loading={isSavingOwner}
              onClick={giveBack}
            >
              {t('task.return')}
            </Button>
          )}
          {canRelease && (
            <Button
              {...taskButtonStyle}
              variant="outline"
              bg="bg"
              aria-haspopup="dialog"
              onClick={openRelease}
            >
              {t('task.release')}
            </Button>
          )}
        </HStack>
      )}
      <Card.Body gap="3" p="4">
        <Stack gap="1">
          <HStack gap="2" minH="7" wrap="wrap">
            <Text fontWeight="semibold">{formatTime(new Date(dueAt))}</Text>
            {alert && <TaskAlertLabel alert={alert} />}
            {role === 'staff' && task.isForVolunteers && (
              <Badge size="lg" variant="outline">
                <HandHeart size="16" />
                {t('task.forVolunteers')}
              </Badge>
            )}
          </HStack>
          <HStack gap="2">
            <Box asChild flexShrink="0">
              <Icon size="20" />
            </Box>
            <Heading as="h2" id={titleId} size="lg">
              {t(`task.type.${type}`)}
            </Heading>
          </HStack>
        </Stack>
        {animal && <TaskAnimal animal={animal} />}
        <Stack gap="1">
          <HStack gap="2" color="fg.muted">
            <Box asChild flexShrink="0">
              <MapPin size="16" />
            </Box>
            <Text dir="auto">{place}</Text>
          </HStack>
          {instructions && <Text dir="auto">{instructions}</Text>}
        </Stack>
        {result?.comment && (
          <Text
            dir="auto"
            ps="3"
            borderStartWidth="3px"
            whiteSpace="pre-wrap"
            overflowWrap="anywhere"
          >
            {result.comment}
          </Text>
        )}
        {!takenBy && (
          <Button
            {...taskButtonStyle}
            alignSelf={{ md: 'flex-start' }}
            loading={isSavingOwner}
            onClick={take}
          >
            {t('task.take')}
          </Button>
        )}
        {result && (
          // Long words of a result move the button to the next line.
          <Flex gap="2" align="center" wrap="wrap" justify="space-between">
            <TaskResultLabel type={result.type} />
            {(isMine || result.author.id === user.id) && (
              <Button
                {...taskButtonStyle}
                variant="outline"
                onClick={openResult}
              >
                {t('task.change')}
              </Button>
            )}
          </Flex>
        )}
        {isMine && !result && (
          <Flex gap="2" align="center">
            <Button
              {...taskButtonStyle}
              flex={{ base: '1', md: 'initial' }}
              onClick={markDone}
            >
              <Check />
              {t('task.result.done')}
            </Button>
            <Button
              {...taskButtonStyle}
              flex={{ base: '1', md: 'initial' }}
              variant="outline"
              aria-haspopup="dialog"
              onClick={openResult}
            >
              {t('task.notDone')}
            </Button>
          </Flex>
        )}
      </Card.Body>
      {sheets}
    </Card.Root>
  )
}

/** The link to the animal. Its safety warnings are always next to the task. */
function TaskAnimal({ animal }: { animal: Animal }) {
  const { t } = useTranslation()
  const { id, name, cage, warnings } = animal
  return (
    <Stack gap="2">
      <SafetyWarnings warnings={warnings} />
      <HStack asChild gap="3" rounded="l2" focusVisibleRing="outside">
        <Link to={`/animals/${id}`}>
          <AnimalPhoto animal={animal} boxSize="12" flexShrink="0" />
          <Stack gap="0" minW="0">
            <Span
              fontWeight="medium"
              textDecoration="underline"
              overflowWrap="anywhere"
            >
              <bdi>{name}</bdi>
            </Span>
            {cage && (
              <Span color="fg.muted" textStyle="sm">
                {t('animal.cage', { cage })}
              </Span>
            )}
          </Stack>
        </Link>
      </HStack>
    </Stack>
  )
}
