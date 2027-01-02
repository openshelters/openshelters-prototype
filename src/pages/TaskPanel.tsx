import type { ReactNode } from 'react'
import {
  Badge,
  Box,
  Button,
  DataList,
  Flex,
  Heading,
  HStack,
  Span,
  Stack,
  Text,
} from '@chakra-ui/react'
import { Check, HandHeart, LifeBuoy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Animal, HelpArticle, Person, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { useFormat } from '@/i18n/format'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { getShortAnswer, getTaskHelpPath } from '@/pages/helpArticles'
import { TaskAlertLabel } from '@/pages/TaskAlertLabel'
import { TaskResultLabel } from '@/pages/TaskResultLabel'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { getAlert } from '@/pages/taskAlerts'
import { taskIcons } from '@/pages/taskIcons'
import { useTaskActions } from '@/pages/useTaskActions'
import { useRole } from '@/shell/role'

/**
 * All about the selected task. What is dangerous comes first. The actions are
 * always at the bottom, in the same place for every task.
 */
export function TaskPanel({
  task,
  tasks,
  user,
  now,
  articles,
  onSelect,
}: {
  task: Task
  /** All tasks of today, for the other tasks of the same animal. */
  tasks: Task[]
  user: Person
  now: Date
  /** The help for this task. */
  articles: HelpArticle[]
  onSelect: (taskId: string) => void
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { role } = useRole()
  const actions = useTaskActions(task, user)
  const { type, dueAt, place, instructions, animal, takenBy, result } = task
  const alert = getAlert(task, now)
  const isMine = takenBy?.id === user.id
  const Icon = taskIcons[type]
  const otherTasks = animal
    ? tasks.filter(({ id, animal: other }) => {
        return other?.id === animal.id && id !== task.id
      })
    : []

  let footer: ReactNode = null
  if (result) {
    if (isMine || result.author.id === user.id) {
      footer = (
        <Button
          {...taskButtonStyle}
          flex="1"
          variant="outline"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.change')}
        </Button>
      )
    }
  } else if (!takenBy) {
    footer = (
      <Button
        {...taskButtonStyle}
        flex="1"
        loading={actions.isSavingOwner}
        onClick={actions.take}
      >
        {t('task.take')}
      </Button>
    )
  } else if (isMine) {
    footer = (
      <>
        <Button {...taskButtonStyle} flex="1" onClick={actions.markDone}>
          <Check />
          {t('task.result.done')}
        </Button>
        <Button
          {...taskButtonStyle}
          flex="1"
          variant="outline"
          aria-haspopup="dialog"
          onClick={actions.openResult}
        >
          {t('task.notDone')}
        </Button>
      </>
    )
  } else if (role === 'staff') {
    footer = (
      <Button
        {...taskButtonStyle}
        flex="1"
        variant="outline"
        aria-haspopup="dialog"
        onClick={actions.openRelease}
      >
        {t('task.release')}
      </Button>
    )
  }

  return (
    <Flex direction="column" flex="1" minW="0">
      <Stack flex="1" minH="0" overflowY="auto" gap="6" px="6" py="5">
        <Stack gap="3">
          <HStack gap="3">
            <Box asChild flexShrink="0">
              <Icon size="24" />
            </Box>
            <Heading as="h2" size="2xl">
              {t(`task.type.${type}`)}
            </Heading>
          </HStack>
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
        </Stack>
        {animal && <AnimalCardLink animal={animal} />}
        <DataList.Root orientation="horizontal" size="lg" gap="1">
          <Fact label={t('task.placeLabel')}>
            <Text dir="auto">{place}</Text>
          </Fact>
          {takenBy && (
            <Fact label={t('task.ownerLabel')}>
              {isMine ? t('task.you') : <bdi>{takenBy.name}</bdi>}
              {/* Away from the results, so that nobody returns a task by
                  accident. */}
              {isMine && !result && (
                <Button
                  {...taskButtonStyle}
                  variant="outline"
                  ms="auto"
                  loading={actions.isSavingOwner}
                  onClick={actions.giveBack}
                >
                  {t('task.return')}
                </Button>
              )}
            </Fact>
          )}
        </DataList.Root>
        {result && result.author.id !== takenBy?.id && (
          <Text color="fg.muted">
            {t('task.author', { name: result.author.name })}
          </Text>
        )}
        {instructions && (
          <Section title={t('task.instructions')}>
            <Text dir="auto" textStyle="lg">
              {instructions}
            </Text>
          </Section>
        )}
        {articles.length > 0 && (
          <TaskHelp articles={articles} taskId={task.id} />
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
        {animal && otherTasks.length > 0 && (
          <Section title={t('task.otherForAnimal', { name: animal.name })}>
            {/* For example, the medicine that the dog needs before the walk. */}
            <Stack
              as="ul"
              listStyleType="none"
              gap="0"
              borderWidth="1px"
              rounded="l3"
              overflow="hidden"
              divideY="1px"
            >
              {otherTasks.map((other) => (
                <li key={other.id}>
                  <OtherTask
                    task={other}
                    now={now}
                    onSelect={() => onSelect(other.id)}
                  />
                </li>
              ))}
            </Stack>
          </Section>
        )}
      </Stack>
      {footer && (
        <Flex gap="3" px="6" py="4" borderTopWidth="1px">
          {footer}
        </Flex>
      )}
      {actions.sheets}
    </Flex>
  )
}

/** The warnings are the first in the card of the animal, above its name. */
function AnimalCardLink({ animal }: { animal: Animal }) {
  const { t } = useTranslation()
  const { id, name, cage, warnings } = animal
  return (
    <Stack gap="3" p="4" borderWidth="1px" rounded="l3">
      <SafetyWarnings warnings={warnings} />
      <HStack asChild gap="4" rounded="l2" focusVisibleRing="outside">
        <Link to={`/animals/${id}`}>
          <AnimalPhoto
            animal={animal}
            boxSize={{ base: '16', '2xl': '20' }}
            flexShrink="0"
          />
          <Box minW="0">
            <Text
              fontWeight="semibold"
              textStyle="lg"
              textDecoration="underline"
              overflowWrap="anywhere"
            >
              <bdi>{name}</bdi>
            </Text>
            {cage && <Text color="fg.muted">{t('animal.cage', { cage })}</Text>}
          </Box>
        </Link>
      </HStack>
    </Stack>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DataList.Item minH="9">
      <DataList.ItemLabel width="24" minW="24" flexShrink="0">
        {label}
      </DataList.ItemLabel>
      <DataList.ItemValue alignItems="center" gap="3" fontWeight="medium">
        {children}
      </DataList.ItemValue>
    </DataList.Item>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack as="section" gap="2">
      <Heading as="h3" size="md">
        {title}
      </Heading>
      {children}
    </Stack>
  )
}

/** The questions about this kind of work, each with its short answer. */
function TaskHelp({
  articles,
  taskId,
}: {
  articles: HelpArticle[]
  taskId: string
}) {
  const { t } = useTranslation()
  return (
    <Box
      as="section"
      // A box that cuts its content would become low when the panel is full.
      flexShrink="0"
      borderWidth="1px"
      rounded="l3"
      overflow="hidden"
    >
      <HStack gap="2" px="4" py="3">
        <Box asChild flexShrink="0">
          <LifeBuoy size="18" />
        </Box>
        <Heading as="h3" size="md">
          {t('task.help')}
        </Heading>
      </HStack>
      <Box as="ul" listStyleType="none">
        {articles.map((article) => (
          <Box as="li" key={article.id} borderTopWidth="1px">
            <Box
              asChild
              display="block"
              px="4"
              py="3"
              overflowWrap="anywhere"
              _hover={{ bg: 'bg.subtle' }}
              focusVisibleRing="inside"
            >
              {/* The article opens in this panel: the list does not move. */}
              <Link to={getTaskHelpPath(article.id, taskId)} preventScrollReset>
                <Text fontWeight="medium" textDecoration="underline">
                  <bdi>{article.title}</bdi>
                </Text>
                <Text color="fg.muted" textStyle="sm" mt="0.5">
                  <bdi>{getShortAnswer(article)}</bdi>
                </Text>
              </Link>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

function OtherTask({
  task,
  now,
  onSelect,
}: {
  task: Task
  now: Date
  onSelect: () => void
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { type, dueAt, result } = task
  const alert = getAlert(task, now)
  return (
    <Button
      variant="ghost"
      width="full"
      height="auto"
      minH="12"
      px="3"
      py="2"
      gap="2"
      rounded="none"
      justifyContent="flex-start"
      whiteSpace="normal"
      textAlign="start"
      css={{ '& svg': { boxSize: '4' } }}
      onClick={onSelect}
    >
      <Span width="16" flexShrink="0" fontWeight="semibold">
        {formatTime(new Date(dueAt))}
      </Span>
      <Span flex="1" fontWeight="normal">
        {t(`task.type.${type}`)}
      </Span>
      {alert && <TaskAlertLabel alert={alert} />}
      {result && <TaskResultLabel type={result.type} />}
    </Button>
  )
}
