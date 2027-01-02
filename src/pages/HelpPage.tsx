import { useState } from 'react'
import {
  Box,
  Circle,
  Flex,
  Grid,
  Heading,
  HStack,
  Skeleton,
  Square,
  Stack,
  Text,
} from '@chakra-ui/react'
import { LifeBuoy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  useCurrentUser,
  useHelpArticles,
  useHelpCategories,
  useTasks,
} from '@/api/queries'
import type { HelpArticle, Task } from '@/api/types'
import { ListMessage } from '@/components/ListMessage'
import { NothingFound } from '@/components/NothingFound'
import { QueryBar } from '@/components/QueryBar'
import { useFormat } from '@/i18n/format'
import { LinkRow } from '@/pages/CardRow'
import { findArticles, getHelpPath } from '@/pages/helpArticles'
import { emergencyIcons, getCategoryIcon } from '@/pages/helpIcons'
import { helpPageColor } from '@/pages/helpPageColor'
import { HelpQuestionCard } from '@/pages/HelpQuestionCard'
import { HomeCard, HomeListCard } from '@/pages/HomeCard'
import { taskIcons } from '@/pages/taskIcons'
import { TaskPicture } from '@/pages/TaskPicture'
import { ListDetail } from '@/shell/ListDetail'
import { useRole } from '@/shell/role'

const gap = { base: '4', md: '5', xl: '4' }

/** The questions about the work in the shelter, with a search. */
export function HelpPage() {
  const { t } = useTranslation()
  const { role } = useRole()
  const { articleId } = useParams()
  const openTaskId = useSearchParams()[0].get('task') ?? undefined
  const { data: user } = useCurrentUser()
  const { data: tasks } = useTasks(role)
  const { data: articles } = useHelpArticles()
  const { data: categories } = useHelpCategories()
  // It stays while an article is open, because the list is only hidden then.
  const [search, setSearch] = useState('')

  // Only one row is marked as open: the one that the user has tapped.
  const isOpenFromTask = tasks?.some(
    ({ id, articleIds }) => id === openTaskId && articleIds[0] === articleId,
  )
  const isLoaded = user && tasks && articles && categories
  // Another article is open next to the list: the new one takes its place.
  const replace = articleId !== undefined
  const found =
    articles && categories && search.trim()
      ? findArticles(articles, search, ({ categoryIds }) =>
          categories
            .filter(({ id }) => categoryIds.includes(id))
            .map(({ name }) => name),
        )
      : undefined
  const foundTitle = found && t('help.answers', { count: found.length })

  return (
    <ListDetail
      listWidth={{ xl: '400px', '2xl': '480px' }}
      emptyDetail={
        <Box flex="1" minH="100dvh" bg={helpPageColor}>
          <ListMessage
            Icon={LifeBuoy}
            title={t('help.select')}
            description={t('help.selectDescription')}
          />
        </Box>
      }
    >
      <Flex direction="column" flex="1" bg={helpPageColor}>
        {/* On a phone, the search is at the bottom of the page (QueryBar), so the
            title and the search have no common box. */}
        <Flex
          display={{ base: 'contents', md: 'flex' }}
          direction={{ md: 'row', xl: 'column' }}
          position="sticky"
          top="0"
          zIndex="docked"
          align={{ md: 'center', xl: 'stretch' }}
          justify="space-between"
          columnGap="6"
          rowGap="3"
          px={{ md: '6', xl: '4' }}
          pt={{ md: '5', xl: '4' }}
          pb="4"
          bg={helpPageColor}
          css={{ md: { '& input': { bg: 'bg.panel' } } }}
        >
          <Box px={{ base: '4', md: '0' }} pt={{ base: '4', md: '0' }}>
            <Heading as="h1" size="2xl">
              {t('section.help')}
            </Heading>
            <Text color="fg.muted">{t('help.subtitle')}</Text>
          </Box>
          <Box
            display={{ base: 'contents', md: 'block' }}
            flex={{ md: '1', xl: 'none' }}
            maxW={{ md: 'sm', xl: 'none' }}
          >
            <QueryBar
              label={t('help.search')}
              search={search}
              onSearch={setSearch}
              isInHeader
            />
          </Box>
        </Flex>
        <Stack
          flex="1"
          gap={gap}
          px={{ base: '4', md: '6', xl: '4' }}
          pt={{ base: '4', md: '0' }}
          pb={{ base: '4', md: '8', xl: '4' }}
          aria-busy={!isLoaded}
        >
          <Text aria-live="polite" srOnly>
            {foundTitle}
          </Text>
          {!isLoaded &&
            Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} height="40" rounded="2xl" />
            ))}
          {found?.length === 0 && (
            <NothingFound
              title={t('help.notFound')}
              hasFilters={false}
              onClear={() => setSearch('')}
            />
          )}
          {found && foundTitle && found.length > 0 && (
            <Box>
              <HelpQuestionCard
                title={foundTitle}
                count={null}
                articles={found}
                getPath={getHelpPath}
                currentId={articleId}
                replace={replace}
              />
            </Box>
          )}
          {isLoaded && !found && (
            <>
              <EmergencyCard
                articles={articles.filter(({ isEmergency }) => isEmergency)}
                currentId={articleId}
                replace={replace}
              />
              <TasksCard
                tasks={tasks.filter(
                  ({ takenBy, result }) => takenBy?.id === user.id && !result,
                )}
                articles={articles}
                currentTaskId={isOpenFromTask ? openTaskId : undefined}
                replace={replace}
              />
              <Grid
                gap={gap}
                templateColumns={{
                  base: 'minmax(0, 1fr)',
                  md: 'repeat(2, minmax(0, 1fr))',
                  xl: 'minmax(0, 1fr)',
                }}
              >
                {categories.map(({ id, name }) => {
                  const Icon = getCategoryIcon(id)
                  return (
                    <HelpQuestionCard
                      key={id}
                      icon={
                        <Circle size="9" flexShrink="0" bg="bg.muted">
                          <Icon size="20" />
                        </Circle>
                      }
                      title={name}
                      articles={articles.filter(({ categoryIds }) =>
                        categoryIds.includes(id),
                      )}
                      getPath={getHelpPath}
                      currentId={isOpenFromTask ? undefined : articleId}
                      replace={replace}
                    />
                  )
                })}
              </Grid>
            </>
          )}
        </Stack>
      </Flex>
    </ListDetail>
  )
}

/** What to do when something goes wrong: always the first, in one look. */
function EmergencyCard({
  articles,
  currentId,
  replace,
}: {
  articles: HelpArticle[]
  currentId: string | undefined
  replace: boolean
}) {
  const { t } = useTranslation()
  if (articles.length === 0) return null
  return (
    <HomeCard
      aria-label={t('help.emergency')}
      px={{ base: '4', md: '5' }}
      pt="4"
      pb={{ base: '4', md: '5' }}
      gap="3"
    >
      <Heading as="h2" size="md">
        {t('help.emergency')}
      </Heading>
      <Grid
        as="ul"
        listStyleType="none"
        templateColumns={`repeat(${articles.length}, minmax(0, 1fr))`}
        gap={{ base: '2', md: '3', xl: '2' }}
        colorPalette="red"
      >
        {articles.map(({ id, title, icon = 'bite' }) => {
          const Icon = emergencyIcons[icon]
          return (
            <Box as="li" key={id}>
              <Flex
                asChild
                direction={{ base: 'column', md: 'row', xl: 'column' }}
                align={{ base: 'flex-start', md: 'center', xl: 'flex-start' }}
                gap={{ base: '2', md: '3', xl: '2' }}
                height="full"
                p="3"
                rounded="xl"
                bg="colorPalette.subtle"
                color="colorPalette.fg"
                textStyle="sm"
                fontWeight="semibold"
                _hover={{ bg: 'colorPalette.muted' }}
                _currentPage={{ bg: 'colorPalette.muted' }}
                focusVisibleRing="outside"
              >
                <Link
                  to={getHelpPath(id)}
                  replace={replace}
                  aria-current={id === currentId ? 'page' : undefined}
                >
                  <Square
                    size="9"
                    flexShrink="0"
                    rounded="l2"
                    bg="colorPalette.solid"
                    color="colorPalette.contrast"
                  >
                    <Icon size="20" />
                  </Square>
                  <Box minW="0" overflowWrap="anywhere" textWrap="balance">
                    <bdi>{title}</bdi>
                  </Box>
                </Link>
              </Flex>
            </Box>
          )
        })}
      </Grid>
    </HomeCard>
  )
}

/** The first article of each task that the user still has to do. */
function TasksCard({
  tasks,
  articles,
  currentTaskId,
  replace,
}: {
  tasks: Task[]
  articles: HelpArticle[]
  /** The article next to the list was opened from the row of this task. */
  currentTaskId: string | undefined
  replace: boolean
}) {
  const { t } = useTranslation()
  const { formatTime } = useFormat()
  const rows = tasks
    .flatMap((task) => {
      const article = articles.find(({ id }) => id === task.articleIds[0])
      return article ? [{ task, article }] : []
    })
    .sort((a, b) => Date.parse(a.task.dueAt) - Date.parse(b.task.dueAt))
  if (rows.length === 0) return null

  return (
    // In a box, so that the card is only as high as its rows.
    <Box>
      <HomeListCard
        title={t('help.forTasks')}
        items={rows}
        columns={{
          base: 'minmax(0, 1fr)',
          lg: `repeat(${Math.min(rows.length, 3)}, minmax(0, 1fr))`,
          xl: 'minmax(0, 1fr)',
        }}
      >
        {({ task, article }) => {
          const { id, type, animal, place, dueAt } = task
          const Icon = taskIcons[type]
          return (
            <LinkRow
              key={id}
              to={getHelpPath(article.id, id)}
              replace={replace}
              isCurrent={id === currentTaskId}
              alignItems="center"
            >
              <TaskPicture task={task} />
              <Box minW="0">
                <Text fontWeight="semibold" overflowWrap="anywhere">
                  <bdi>{article.title}</bdi>
                </Text>
                <HStack
                  gap="1.5"
                  align="flex-start"
                  color="fg.muted"
                  textStyle="sm"
                >
                  <Box asChild flexShrink="0" mt="0.5">
                    <Icon size="16" />
                  </Box>
                  <Text overflowWrap="anywhere">
                    {t(`task.type.${type}`)} ·{' '}
                    <bdi>{animal?.name ?? place}</bdi> ·{' '}
                    {/* The time stays in one line with its AM or PM. */}
                    {formatTime(new Date(dueAt)).replace(/\s/g, ' ')}
                  </Text>
                </HStack>
              </Box>
            </LinkRow>
          )
        }}
      </HomeListCard>
    </Box>
  )
}
