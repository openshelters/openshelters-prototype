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
import {
  Check,
  Footprints,
  HandHeart,
  MapPin,
  Pill,
  SprayCan,
  Utensils,
  SoapDispenserDroplet,
  UserRound,
  Volleyball,
  WashingMachine,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSetTaskResult } from '@/api/queries'
import {
  taskResultTypes,
  type Animal,
  type NewTaskResult,
  type Person,
  type Task,
} from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { showToast, toaster } from '@/components/toast'
import { useDraft } from '@/components/useDraft'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskReleaseSheet } from '@/pages/TaskReleaseSheet'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { TaskResultSheet, type ResultChoice } from '@/pages/TaskResultSheet'
import type { TaskAlert } from '@/pages/taskAlerts'
import { useChangeTaskOwner } from '@/pages/useChangeTaskOwner'
import { useRole } from '@/shell/role'

const icons = {
  cleaning: SprayCan,
  dishes: SoapDispenserDroplet,
  feeding: Utensils,
  laundry: WashingMachine,
  medication: Pill,
  play: Volleyball,
  walk: Footprints,
}

const borderColors = {
  overdue: 'border.error',
  urgent: 'border.warning',
  late: undefined,
}

const resultChoices: ResultChoice[] = [...taskResultTypes, 'removed']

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
  const sheet = useSheet(
    `result:${id}`,
    ...resultChoices.map((choice) => `${choice}:${id}` as const),
  )
  const draft = useDraft(`result:${id}`)
  const setResult = useSetTaskResult(id, user)
  const releaseSheet = useSheet(`release:${id}`)
  const owner = useChangeTaskOwner(task)
  const Icon = icons[type]

  /** Returns false when the result was not sent. */
  const saveResult = async (next: NewTaskResult | null) => {
    try {
      await setResult.mutateAsync(next)
    } catch {
      return false
    }
    const { comment } = next ?? { comment: '' }
    if (comment) draft.setText('')
    showToast(t(`task.saved.${next?.type ?? 'removed'}`), () => {
      // The text is not lost: it is in the form again.
      if (comment) draft.setText(comment)
      setResult.mutateAsync(result).catch(showError)
    })
    return true
  }

  const showError = () => showToast(t('task.notSaved'))

  /** For a result without a form, which could show the error. */
  const saveAtOnce = async (next: NewTaskResult | null) => {
    if (!(await saveResult(next))) showError()
  }

  const openSheet = () => {
    // The message of the last action would cover a result in the sheet.
    toaster.dismiss()
    // An error of an earlier attempt.
    setResult.reset()
    // The saved comment is there to be changed.
    if (!draft.text && result?.comment) draft.setText(result.comment)
    sheet.open(`${result?.type ?? 'result'}:${id}`)
  }

  const openReleaseSheet = () => {
    toaster.dismiss()
    setResult.reset()
    owner.resetError()
    releaseSheet.open(`release:${id}`)
  }

  const release = async () => {
    if (await owner.change(null, 'released')) releaseSheet.close()
  }

  const saveDoseGiven = async () => {
    if (await saveResult({ type: 'done', comment: '' })) releaseSheet.close()
  }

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
              loading={owner.isSaving}
              onClick={() => void owner.changeAtOnce(null, 'returned')}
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
              onClick={openReleaseSheet}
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
            loading={owner.isSaving}
            onClick={() => void owner.changeAtOnce(user, 'taken')}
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
                onClick={openSheet}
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
              onClick={() => void saveAtOnce({ type: 'done', comment: '' })}
            >
              <Check />
              {t('task.result.done')}
            </Button>
            <Button
              {...taskButtonStyle}
              flex={{ base: '1', md: 'initial' }}
              variant="outline"
              aria-haspopup="dialog"
              onClick={openSheet}
            >
              {t('task.notDone')}
            </Button>
          </Flex>
        )}
      </Card.Body>
      <TaskResultSheet
        task={task}
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        choice={
          resultChoices.find((choice) => sheet.content === `${choice}:${id}`) ??
          null
        }
        onChoose={(choice) => sheet.open(`${choice}:${id}`)}
        draft={draft}
        isSaving={setResult.isPending}
        hasError={setResult.isError}
        onSave={saveResult}
      />
      <TaskReleaseSheet
        task={task}
        isOpen={releaseSheet.isOpen}
        onClose={releaseSheet.close}
        isSaving={owner.isSaving || setResult.isPending}
        hasError={owner.hasError || setResult.isError}
        onRelease={() => void release()}
        onDoseGiven={() => void saveDoseGiven()}
      />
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
