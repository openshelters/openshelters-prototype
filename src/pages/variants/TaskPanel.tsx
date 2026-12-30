import {
  Badge,
  Box,
  Button,
  Grid,
  Heading,
  HStack,
  Span,
  Stack,
  Text,
} from '@chakra-ui/react'
import { HandHeart, MapPin, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Animal, Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { getAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { TaskButtons } from '@/pages/variants/TaskButtons'
import { useRole } from '@/shell/role'

type PanelProps = {
  task: Task
  /** All tasks of today, for the other tasks of the same animal. */
  tasks: Task[]
  user: Person
  now: Date
  onSelect: (taskId: string) => void
}

/** a: all about the selected task; the actions are under the instructions. */
export function SidePanel({ task, tasks, user, now, onSelect }: PanelProps) {
  const { animal } = task
  return (
    <Stack flex="1" minW="0" overflowY="auto" gap="5" p="5">
      <TaskHeader task={task} user={user} now={now} />
      {animal && <AnimalLink animal={animal} boxSize="20" />}
      <TaskText task={task} />
      {/* After the instructions: read first, then act. In a low window, the
          buttons stay visible at the end of the panel. */}
      <Box position="sticky" bottom="-5" py="3" bg="bg">
        <TaskButtons task={task} user={user} />
      </Box>
      <OtherTasks task={task} tasks={tasks} now={now} onSelect={onSelect} />
    </Stack>
  )
}

/** c: a wide page about the selected task, with a large photo. */
export function FocusPanel({ task, tasks, user, now, onSelect }: PanelProps) {
  const { animal } = task
  return (
    <Stack gap="6" p="6">
      <TaskHeader task={task} user={user} now={now} isLarge />
      <TaskButtons task={task} user={user} />
      <Grid
        templateColumns={{
          base: 'repeat(2, minmax(0, 1fr))',
          '2xl': 'repeat(3, minmax(0, 1fr))',
        }}
        gap="6"
        alignItems="start"
        borderTopWidth="1px"
        pt="6"
      >
        {animal && (
          <Stack gap="3">
            <AnimalPhoto animal={animal} width="full" aspectRatio="4 / 3" />
            <AnimalLink animal={animal} />
          </Stack>
        )}
        {/* One column, or two on a wide screen. */}
        <Stack gap="6" display={{ base: 'flex', '2xl': 'contents' }}>
          <TaskText task={task} />
          <OtherTasks task={task} tasks={tasks} now={now} onSelect={onSelect} />
        </Stack>
      </Grid>
    </Stack>
  )
}

/** What is dangerous is in the first lines. */
function TaskHeader({
  task,
  user,
  now,
  isLarge = false,
}: {
  task: Task
  user: Person
  now: Date
  isLarge?: boolean
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const { type, dueAt, animal, takenBy, result } = task
  const alert = getAlert(task, now)
  const Icon = taskIcons[type]
  return (
    <Stack gap="3">
      <HStack gap="2" minH="7" wrap="wrap">
        <Text fontWeight="semibold">{formatTime(new Date(dueAt))}</Text>
        {alert && <TaskAlertLabel alert={alert} />}
        {result && <TaskResultLabel type={result.type} />}
        {role === 'staff' && task.isForVolunteers && (
          <Badge size="lg" variant="outline">
            <HandHeart size="16" />
            {t('task.forVolunteers')}
          </Badge>
        )}
      </HStack>
      <HStack gap="3">
        <Box asChild flexShrink="0">
          <Icon size={isLarge ? '28' : '24'} />
        </Box>
        <Heading as="h2" size={isLarge ? '3xl' : '2xl'}>
          {t(`task.type.${type}`)}
        </Heading>
      </HStack>
      {takenBy && (
        <HStack gap="2">
          <Box asChild flexShrink="0">
            <UserRound size="16" />
          </Box>
          <Text overflowWrap="anywhere">
            {takenBy.id === user.id
              ? t('task.ownerIsYou')
              : t('task.owner', { name: takenBy.name })}
          </Text>
        </HStack>
      )}
      {animal && <SafetyWarnings warnings={animal.warnings} />}
    </Stack>
  )
}

/** Without a size, there is no photo: it is already next to the link. */
function AnimalLink({ animal, boxSize }: { animal: Animal; boxSize?: string }) {
  const { t } = useTranslation()
  const { id, name, cage } = animal
  return (
    <HStack asChild gap="4" rounded="l2" focusVisibleRing="outside">
      <Link to={`/animals/${id}`}>
        {boxSize && (
          <AnimalPhoto animal={animal} boxSize={boxSize} flexShrink="0" />
        )}
        <Stack gap="0" minW="0">
          <Span
            fontWeight="medium"
            textStyle="lg"
            textDecoration="underline"
            overflowWrap="anywhere"
          >
            <bdi>{name}</bdi>
          </Span>
          {cage && <Span color="fg.muted">{t('animal.cage', { cage })}</Span>}
        </Stack>
      </Link>
    </HStack>
  )
}

function TaskText({ task: { place, instructions, result } }: { task: Task }) {
  const { t } = useTranslation()
  return (
    <Stack gap="4">
      <HStack gap="2" color="fg.muted">
        <Box asChild flexShrink="0">
          <MapPin size="18" />
        </Box>
        <Text dir="auto">{place}</Text>
      </HStack>
      {instructions && (
        <Stack gap="1">
          <Heading as="h3" size="sm">
            {t('task.instructions')}
          </Heading>
          <Text dir="auto" textStyle="lg">
            {instructions}
          </Text>
        </Stack>
      )}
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
    </Stack>
  )
}

/** For example, the medicine that the dog needs before the walk. */
function OtherTasks({
  task: { id, animal },
  tasks,
  now,
  onSelect,
}: Omit<PanelProps, 'user'>) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const others = tasks.filter(
    (other) => animal && other.animal?.id === animal.id && other.id !== id,
  )
  if (!animal || others.length === 0) return null
  return (
    <Stack gap="2">
      <Heading as="h3" size="sm">
        {t('task.otherForAnimal', { name: animal.name })}
      </Heading>
      <Stack as="ul" gap="2" listStyleType="none">
        {others.map((other) => {
          const alert = getAlert(other, now)
          return (
            <Box as="li" key={other.id}>
              <Button
                variant="outline"
                width="full"
                height="auto"
                minH={{ base: '12', _pointerCoarse: '12' }}
                px="3"
                py="2"
                gap="3"
                justifyContent="flex-start"
                whiteSpace="normal"
                textAlign="start"
                css={{ '& svg': { boxSize: '4' } }}
                onClick={() => onSelect(other.id)}
              >
                <Span fontWeight="semibold">
                  {formatTime(new Date(other.dueAt))}
                </Span>
                <Span flex="1">{t(`task.type.${other.type}`)}</Span>
                {alert && <TaskAlertLabel alert={alert} />}
                {other.result && <TaskResultLabel type={other.result.type} />}
              </Button>
            </Box>
          )
        })}
      </Stack>
    </Stack>
  )
}
