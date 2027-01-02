import type { ReactNode } from 'react'
import { Text } from '@chakra-ui/react'
import type { HelpArticle } from '@/api/types'
import { LinkRow } from '@/pages/CardRow'
import { HomeListCard } from '@/pages/HomeCard'

/** A block with questions. A row opens the answer. */
export function HelpQuestionCard({
  icon,
  title,
  count,
  articles,
  getPath,
  currentId,
  replace,
  preventScrollReset,
}: {
  icon?: ReactNode
  title: string
  /** null: the title has no number, or it is already there. */
  count?: null
  articles: HelpArticle[]
  getPath: (articleId: string) => string
  /** The article that is open next to the list. */
  currentId?: string
  replace: boolean
  preventScrollReset?: boolean
}) {
  return (
    <HomeListCard icon={icon} title={title} count={count} items={articles}>
      {({ id, title }) => (
        <LinkRow
          key={id}
          to={getPath(id)}
          replace={replace}
          preventScrollReset={preventScrollReset}
          isCurrent={id === currentId}
          gridTemplateColumns="minmax(0, 1fr)"
          minH="12"
          py="2.5"
        >
          <Text overflowWrap="anywhere">
            <bdi>{title}</bdi>
          </Text>
        </LinkRow>
      )}
    </HomeListCard>
  )
}
