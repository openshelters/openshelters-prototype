import { useTranslation } from 'react-i18next'
import type { BoardNote } from '@/api/types'
import { useFormat } from '@/i18n/format'

/** The texts about a note, the same on the board and on the home screen. */
export function useFormatNote(now: Date) {
  const { t } = useTranslation()
  const { formatDate, formatTime } = useFormat()

  const formatDay = (date: Date) => {
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (date.toDateString() === now.toDateString()) return t('day.today')
    return date.toDateString() === yesterday.toDateString()
      ? t('home.yesterday')
      : formatDate(date, { day: 'numeric', month: 'short' })
  }

  return {
    /** "Olha Kovalenko · Yesterday, 8:40 PM" */
    formatInfo: ({ author, createdAt }: BoardNote) =>
      t('home.noteInfo', {
        name: author.name,
        day: formatDay(new Date(createdAt)),
        // The time stays in one line with its AM or PM.
        time: formatTime(new Date(createdAt)).replace(/\s/g, ' '),
      }),
    /** "Until Jan 8", or null for the default: the end of the next day. */
    formatUntil: ({ createdAt, showUntil }: BoardNote) => {
      const until = new Date(showUntil)
      const nextDay = new Date(createdAt)
      nextDay.setDate(nextDay.getDate() + 1)
      return until.toDateString() === nextDay.toDateString()
        ? null
        : t('board.until', {
            date: formatDate(until, { day: 'numeric', month: 'short' }),
          })
    },
  }
}
