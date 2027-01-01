import type { Task } from '@/api/types'
import { getAlert, type TaskAlert } from '@/pages/taskAlerts'

/**
 * The numbers for the summary of the tasks. Every result finishes a task; the
 * tasks that were not done are also counted.
 */
export function countTasks(tasks: Task[], now: Date) {
  const countAlerts = (alert: TaskAlert) =>
    tasks.filter((task) => getAlert(task, now) === alert).length
  return {
    total: tasks.length,
    finished: tasks.filter(({ result }) => result).length,
    overdue: countAlerts('overdue'),
    urgent: countAlerts('urgent'),
    late: countAlerts('late'),
  }
}

export type TaskCounts = ReturnType<typeof countTasks>
