import type { Task } from '@/api/types'
import { getAlert } from '@/pages/taskAlerts'

/** The groups of the list, in their order. */
export const taskGroups = [
  'urgent',
  'mine',
  'free',
  'others',
  'finished',
] as const
export type TaskGroup = (typeof taskGroups)[number]

/** The first group that fits: an urgent task is not also in "mine". */
export function getGroup(task: Task, userId: string, now: Date): TaskGroup {
  if (task.result) return 'finished'
  const alert = getAlert(task, now)
  if (alert === 'overdue' || alert === 'urgent') return 'urgent'
  if (!task.takenBy) return 'free'
  return task.takenBy.id === userId ? 'mine' : 'others'
}
