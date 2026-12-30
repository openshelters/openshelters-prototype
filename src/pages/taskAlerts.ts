import type { Task } from '@/api/types'

/** From the most to the least urgent. */
export const taskAlerts = ['overdue', 'urgent', 'late'] as const
export type TaskAlert = (typeof taskAlerts)[number]

/** The minutes until the time of the task. Negative: the time has passed. */
const getMinutesLeft = ({ dueAt }: Task, now: Date) =>
  (new Date(dueAt).getTime() - now.getTime()) / 60_000

/**
 * What the user has to know about the time of a task. An important task is
 * overdue right after its time, and urgent when nobody took it 15 minutes before.
 * A normal task is only late.
 */
export function getAlert(task: Task, now: Date): TaskAlert | null {
  if (task.result) return null
  const minutesLeft = getMinutesLeft(task, now)
  if (minutesLeft < 0) return task.isImportant ? 'overdue' : 'late'
  return task.isImportant && !task.takenBy && minutesLeft <= 15
    ? 'urgent'
    : null
}

/**
 * Whether it is time for a reminder: 15 minutes before the time of an important
 * task, and 30 minutes after the time of a normal task.
 */
export function needsReminder(task: Task, now: Date) {
  if (task.result) return false
  const minutesLeft = getMinutesLeft(task, now)
  return task.isImportant
    ? minutesLeft >= 0 && minutesLeft <= 15
    : minutesLeft <= -30
}
