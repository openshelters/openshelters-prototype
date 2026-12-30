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
  ClockAlert,
  Footprints,
  MapPin,
  SprayCan,
  Utensils,
  SoapDispenserDroplet,
  Volleyball,
  WashingMachine,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSetTaskResult } from '@/api/queries'
import type { Animal, Task, TaskResult } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { showToast, toaster } from '@/components/toast'
import { useDraft } from '@/components/useDraft'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { TaskResultSheet } from '@/pages/TaskResultSheet'

const icons = {
  cleaning: SprayCan,
  dishes: SoapDispenserDroplet,
  feeding: Utensils,
  laundry: WashingMachine,
  play: Volleyball,
  walk: Footprints,
}

/** The buttons of all cards have the same place and height. */
const buttonStyle = {
  size: { base: 'lg', md: 'md', _pointerCoarse: 'lg' },
  height: 'auto',
  minH: { base: '11', md: '10', _pointerCoarse: '11' },
  py: '1',
  px: '3',
  whiteSpace: 'normal',
} as const

/** One task of the shift, with its result or with the buttons to record it. */
export function TaskCard({
  task,
  isOverdue,
}: {
  task: Task
  isOverdue: boolean
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const titleId = useId()
  const { id, type, dueAt, place, instructions, animal, result } = task
  const sheet = useSheet(
    `result:${id}`,
    `notNeeded:${id}`,
    `cannotBeDone:${id}`,
  )
  const draft = useDraft(`result:${id}`)
  const setResult = useSetTaskResult(id)
  const Icon = icons[type]

  /** Returns false when the result was not sent. */
  const saveResult = async (next: TaskResult | null) => {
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
  const saveAtOnce = async (next: TaskResult | null) => {
    if (!(await saveResult(next))) showError()
  }

  const openSheet = () => {
    // The message of the last action would cover a result in the sheet.
    toaster.dismiss()
    // An error of an earlier attempt.
    setResult.reset()
    sheet.open(`result:${id}`)
  }

  return (
    <Card.Root
      as="li"
      aria-labelledby={titleId}
      bg={result ? 'bg.subtle' : undefined}
      borderColor={isOverdue ? 'border.error' : undefined}
    >
      <Card.Body gap="3" p="4">
        <Stack gap="1">
          <HStack gap="3" minH="7">
            <Text fontWeight="semibold">{formatTime(new Date(dueAt))}</Text>
            {isOverdue && (
              <Badge colorPalette="red" size="lg" variant="surface">
                <ClockAlert size="16" />
                {t('task.overdue')}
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
        <Flex
          gap="2"
          align="center"
          // Long words of a result move the button to the next line.
          wrap={result ? 'wrap' : undefined}
          justify={result ? 'space-between' : undefined}
        >
          {result ? (
            <>
              <TaskResultLabel type={result.type} />
              <Button {...buttonStyle} variant="outline" onClick={openSheet}>
                {t('task.change')}
              </Button>
            </>
          ) : (
            <>
              <Button
                {...buttonStyle}
                flex={{ base: '1', md: 'initial' }}
                onClick={() => void saveAtOnce({ type: 'done', comment: '' })}
              >
                <Check />
                {t('task.result.done')}
              </Button>
              <Button
                {...buttonStyle}
                flex={{ base: '1', md: 'initial' }}
                variant="outline"
                aria-haspopup="dialog"
                onClick={openSheet}
              >
                {t('task.notDone')}
              </Button>
            </>
          )}
        </Flex>
      </Card.Body>
      <TaskResultSheet
        task={task}
        sheet={sheet}
        draft={draft}
        isSaving={setResult.isPending}
        hasError={setResult.isError}
        onSave={saveResult}
        onSaveAtOnce={saveAtOnce}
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
