import type { Task } from '@/api/types'
import { getAlert } from '@/pages/taskAlerts'

export const taskGroups = [
  'urgent',
  'mine',
  'free',
  'others',
  'finished',
] as const
export type TaskGroup = (typeof taskGroups)[number]

/** The first group that fits: an urgent task is not also in "mine". */
function getGroup(task: Task, userId: string, now: Date): TaskGroup {
  if (task.result) return 'finished'
  const alert = getAlert(task, now)
  if (alert === 'overdue' || alert === 'urgent') return 'urgent'
  if (!task.takenBy) return 'free'
  return task.takenBy.id === userId ? 'mine' : 'others'
}

/** The tasks of each group. In a group, they stay in the order of their time. */
export function groupTasks(tasks: Task[], userId: string, now: Date) {
  const groups: Record<TaskGroup, Task[]> = {
    urgent: [],
    mine: [],
    free: [],
    others: [],
    finished: [],
  }
  for (const task of tasks) groups[getGroup(task, userId, now)].push(task)
  return groups
}
