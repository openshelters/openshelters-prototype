import type { Task } from '@/api/types'
import { getAlert, type TaskAlert } from '@/pages/taskAlerts'

export const taskOwners = ['mine', 'free'] as const

/** The chosen values of each group. An empty group shows all tasks. */
export type TaskFilters = {
  owner: (typeof taskOwners)[number][]
  time: TaskAlert[]
}

export const noFilters: TaskFilters = { owner: [], time: [] }

/** The tasks that match the search text and every group of filters. */
export function findTasks(
  tasks: Task[],
  search: string,
  { owner, time }: TaskFilters,
  {
    userId,
    now,
    getName,
  }: {
    userId: string
    now: Date
    /** The name of the task in the language of the user. */
    getName: (task: Task) => string
  },
) {
  const text = search.trim().toLowerCase()
  return tasks.filter((task) => {
    const { animal, takenBy } = task
    const alert = getAlert(task, now)
    return (
      [getName(task), animal?.name ?? '', takenBy?.name ?? ''].some((value) =>
        value.toLowerCase().includes(text),
      ) &&
      (owner.length === 0 ||
        (owner.includes('mine') && takenBy?.id === userId) ||
        (owner.includes('free') && !takenBy)) &&
      (time.length === 0 || (alert !== null && time.includes(alert)))
    )
  })
}
