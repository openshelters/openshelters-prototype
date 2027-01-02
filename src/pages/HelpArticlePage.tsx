import {
  Avatar,
  Box,
  Button,
  Center,
  Flex,
  Heading,
  Spinner,
  Stack,
  Text,
  useBreakpointValue,
  type SystemStyleObject,
} from '@chakra-ui/react'
import { Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router'
import {
  useHelpArticles,
  useHelpCategories,
  useShift,
  useTasks,
} from '@/api/queries'
import type { HelpArticle, ShiftMember, Task } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { isolateNumeric, useFormat } from '@/i18n/format'
import {
  getHelpPath,
  getSimilarArticles,
  getTaskHelpPath,
} from '@/pages/helpArticles'
import { HelpMarkdown } from '@/pages/HelpMarkdown'
import { helpPageColor } from '@/pages/helpPageColor'
import { HelpQuestionCard } from '@/pages/HelpQuestionCard'
import { HomeCard } from '@/pages/HomeCard'
import { TaskPicture } from '@/pages/TaskPicture'
import { NestedScreen } from '@/shell/NestedScreen'
import { useRole } from '@/shell/role'
import { sections } from '@/shell/sections'

// The width of the place decides the layout, not the width of the screen: the
// article is also in the side panel of Tasks.
const layout: SystemStyleObject = {
  display: 'grid',
  gap: '4',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateAreas: '"body" "side" "info"',
  '@container (min-width: 48rem)': {
    gap: '5',
    gridTemplateColumns: 'minmax(0, 1fr) clamp(300px, 30%, 340px)',
    gridTemplateAreas: '"body side" "info side"',
    gridTemplateRows: 'auto 1fr',
  },
}

/**
 * The answer to one question. The user opens it from Help or from a task; then it
 * also shows the task, so that the warnings of the animal stay in sight.
 */
export function HelpArticlePage() {
  const { t } = useTranslation()
  const { role } = useRole()
  const { articleId, taskId } = useParams()
  const [searchParams] = useSearchParams()
  const contextTaskId = taskId ?? searchParams.get('task') ?? undefined
  const { data: articles } = useHelpArticles()
  const { data: categories } = useHelpCategories()
  const { data: shift } = useShift()
  const { data: tasks } = useTasks(role)

  if (!articles || !categories || !shift || !tasks) {
    return (
      <Center
        flex="1"
        minH={{ base: '70dvh', xl: '100dvh' }}
        bg={helpPageColor}
        aria-busy
      >
        <Spinner />
      </Center>
    )
  }

  const back = taskId
    ? { parentPath: sections.tasks.path, backLabel: t('help.backToTask') }
    : { parentPath: sections.help.path, backLabel: t('help.allQuestions') }
  const article = articles.find(({ id }) => id === articleId)
  if (!article) {
    return (
      <NestedScreen title={t('notFound.title')} {...back} bg={helpPageColor}>
        <Text color="fg.muted">{t('help.articleNotFound')}</Text>
      </NestedScreen>
    )
  }

  const { isEmergency, categoryIds } = article
  const task = tasks.find(({ id }) => id === contextTaskId)
  const helper = shift.find((member) => member.role === 'staff')
  const categoryNames = categories
    .filter(({ id }) => categoryIds.includes(id))
    .map(({ name }) => name)

  return (
    <NestedScreen
      title={article.title}
      {...back}
      // The text has its largest width, and the side column is next to it.
      maxW="68rem"
      bg={helpPageColor}
      facts={
        <Stack gap="4" mt="1">
          {isEmergency ? (
            <Text
              colorPalette="red"
              color="colorPalette.fg"
              textStyle="sm"
              fontWeight="semibold"
            >
              {t('help.emergency')}
            </Text>
          ) : (
            <Text color="fg.muted" textStyle="sm">
              <bdi>{categoryNames.join(' · ')}</bdi>
            </Text>
          )}
          {task && <TaskStrip task={task} />}
        </Stack>
      }
      mainAction={
        isEmergency && helper?.phone
          ? {
              label: t('help.callPerson', { name: helper.person.name }),
              icon: <Phone />,
              href: getCallLink(helper.phone),
            }
          : undefined
      }
    >
      <ArticleContent
        article={article}
        similar={getSimilarArticles(articles, article)}
        helper={helper}
        getPath={(id) =>
          taskId ? getTaskHelpPath(id, taskId) : getHelpPath(id, contextTaskId)
        }
      />
    </NestedScreen>
  )
}

function ArticleContent({
  article: { body, isEmergency, updatedAt, author },
  similar,
  helper,
  getPath,
}: {
  article: HelpArticle
  similar: HelpArticle[]
  /** The person to ask. Nobody can be on shift. */
  helper: ShiftMember | undefined
  getPath: (articleId: string) => string
}) {
  const { t } = useTranslation()
  const { formatDate } = useFormat()
  // On a desktop, the page under the side panel of Tasks stays where it is.
  const isDesktop = useBreakpointValue(
    { base: false, xl: true },
    { ssr: false },
  )
  return (
    <Box containerType="inline-size">
      <Box css={layout}>
        <HomeCard gridArea="body" p="5">
          <HelpMarkdown>{body}</HelpMarkdown>
        </HomeCard>
        <Stack gridArea="side" gap="4" minW="0">
          {helper && <HelperCard helper={helper} isEmergency={isEmergency} />}
          {similar.length > 0 && (
            <Box>
              <HelpQuestionCard
                title={t('help.similar')}
                count={null}
                articles={similar}
                getPath={getPath}
                // Back leads to the list or to the task, as its name says.
                replace
                preventScrollReset={isDesktop}
              />
            </Box>
          )}
        </Stack>
        <Text gridArea="info" color="fg.muted" textStyle="sm">
          {t('help.lastChanged', {
            date: formatDate(new Date(updatedAt)),
            name: author.name,
          })}
        </Text>
      </Box>
    </Box>
  )
}

/** The task that the user does now. */
function TaskStrip({ task }: { task: Task }) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const { type, dueAt, animal, place } = task
  return (
    <Flex
      wrap="wrap"
      align="center"
      columnGap="5"
      rowGap="2.5"
      p="3"
      bg="bg.emphasized"
      rounded="2xl"
    >
      <Flex align="center" gap="3" minW="0">
        <TaskPicture task={task} />
        <Box minW="0" overflowWrap="anywhere">
          <Text fontWeight="semibold">
            {t(`task.type.${type}`)} · {formatTime(new Date(dueAt))}
          </Text>
          <Text color="fg.muted" textStyle="sm">
            <bdi>{animal?.name ?? place}</bdi>
            {animal?.cage && ` · ${t('animal.cage', { cage: animal.cage })}`}
          </Text>
        </Box>
      </Flex>
      {animal && <SafetyWarnings warnings={animal.warnings} />}
    </Flex>
  )
}

const getCallLink = (phone: string) => `tel:${phone.replaceAll(' ', '')}`

/** A person who works now and can help. */
function HelperCard({
  helper: { person, role, place, phone },
  isEmergency,
}: {
  helper: ShiftMember
  isEmergency: boolean
}) {
  const { t } = useTranslation()
  return (
    <HomeCard gap="3" px={{ base: '4', md: '5' }} py="4">
      <Heading as="h2" size="md">
        {t(isEmergency ? 'help.tellPerson' : 'help.askPerson')}
      </Heading>
      {/* In a narrow card, the button goes to the next line and fills it. In one
          line, the name takes all the free space. */}
      <Flex wrap="wrap" align="center" gap="3">
        <Avatar.Root size="md" aria-hidden>
          <Avatar.Fallback name={person.name} />
        </Avatar.Root>
        <Box flex="999 0 9rem" minW="0" overflowWrap="anywhere">
          <Text fontWeight="semibold">
            <bdi>{person.name}</bdi>
          </Text>
          <Text color="fg.muted" textStyle="sm">
            {t(`role.${role}`)} · <bdi>{place}</bdi>
          </Text>
          {phone && (
            // For a device that has no app for calls.
            <Text
              hideBelow="md"
              color="fg.muted"
              textStyle="sm"
              fontVariantNumeric="tabular-nums"
              whiteSpace="nowrap"
            >
              {isolateNumeric(phone)}
            </Text>
          )}
        </Box>
        {phone && (
          <Button
            asChild
            variant="outline"
            size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
            px="4"
            flex="1 0 auto"
            // On a phone, the main action at the bottom is the same call.
            hideBelow={isEmergency ? 'md' : undefined}
          >
            <a href={getCallLink(phone)}>
              <Phone />
              {t('help.call')}
            </a>
          </Button>
        )}
      </Flex>
    </HomeCard>
  )
}
