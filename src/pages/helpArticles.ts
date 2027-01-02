import type { HelpArticle } from '@/api/types'
import { sections } from '@/shell/sections'

/** The Markdown signs in a line are not a part of the text. */
const removeMarks = (markdown: string) => markdown.replace(/[*_#>`]/g, '')

/** The first paragraph of an article, as plain text. */
export const getShortAnswer = ({ body }: HelpArticle) =>
  removeMarks(body.split(/\n\s*\n/)[0]).trim()

/** The articles whose title, body or category has the search text. */
export function findArticles(
  articles: HelpArticle[],
  search: string,
  getCategoryNames: (article: HelpArticle) => string[],
) {
  const text = search.trim().toLowerCase()
  return articles.filter((article) =>
    [
      article.title,
      removeMarks(article.body),
      ...getCategoryNames(article),
    ].some((value) => value.toLowerCase().includes(text)),
  )
}

/** Up to 3 other articles of the same kind. */
export const getSimilarArticles = (
  articles: HelpArticle[],
  { id, isEmergency, categoryIds }: HelpArticle,
) =>
  articles
    .filter(
      (other) =>
        other.id !== id &&
        (isEmergency
          ? other.isEmergency
          : other.categoryIds.some((category) =>
              categoryIds.includes(category),
            )),
    )
    .slice(0, 3)

/** The address of an article in Help. With a task, the article also shows it. */
export const getHelpPath = (articleId: string, taskId?: string) =>
  `${sections.help.path}/${articleId}${taskId ? `?task=${taskId}` : ''}`

/** The address of an article that the user opens from a task. */
export const getTaskHelpPath = (articleId: string, taskId: string) =>
  `${sections.tasks.path}/${taskId}/help/${articleId}`
