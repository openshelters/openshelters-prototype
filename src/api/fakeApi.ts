import { animals } from '@/api/fixtures/animals'
import { branches } from '@/api/fixtures/branches'
import { history } from '@/api/fixtures/history'
import { currentUser } from '@/api/fixtures/people'
import { createTasks } from '@/api/fixtures/tasks'
import type {
  Animal,
  Branch,
  HistoryEvent,
  Task,
  TaskResult,
} from '@/api/types'

// Imitates the future Symfony API: every function is one request. At the freeze,
// real requests replace this file and the fixtures; the queries stay.

/** The data of the server. It stays in memory until the app is closed. */
let data = createData()

function createData() {
  return structuredClone({
    animals,
    branches,
    history,
    tasks: createTasks(),
  })
}

/** The time of a request on a normal connection: the loading state is visible. */
const responseTime = 400

const wait = () => new Promise((resolve) => setTimeout(resolve, responseTime))

/** Answers with a copy, as a server does: a screen cannot change the data. */
async function respond<Data>(getData: () => Data): Promise<Data> {
  await wait()
  return structuredClone(getData())
}

/** A request that changes data. Without a network it fails, as a real one does. */
async function send<Data>(change: () => Data): Promise<Data> {
  await wait()
  if (!navigator.onLine) throw new TypeError('No network')
  return structuredClone(change())
}

/** GET /animals */
export const getAnimals = (): Promise<Animal[]> => respond(() => data.animals)

/** GET /branches */
export const getBranches = (): Promise<Branch[]> => respond(() => data.branches)

/** GET /animals/{animalId}/history */
export const getHistory = (animalId: string): Promise<HistoryEvent[]> =>
  respond(() => data.history[animalId] ?? [])

/** POST /animals/{animalId}/notes */
export const addNote = (
  animalId: string,
  text: string,
): Promise<HistoryEvent> =>
  send(() => {
    const note: HistoryEvent = {
      id: crypto.randomUUID(),
      type: 'note',
      text,
      createdAt: new Date().toISOString(),
      author: currentUser,
    }
    data.history[animalId] = [note, ...(data.history[animalId] ?? [])]
    return note
  })

/** DELETE /animals/{animalId}/notes/{noteId} */
export const deleteNote = (animalId: string, noteId: string): Promise<void> =>
  send(() => {
    data.history[animalId] = data.history[animalId].filter(
      ({ id }) => id !== noteId,
    )
  })

/** GET /tasks?assignee=me&date=today */
export const getMyTasks = (): Promise<Task[]> => respond(() => data.tasks)

/** PUT /tasks/{taskId}/result, or DELETE when `result` is null */
export const setTaskResult = (
  taskId: string,
  result: TaskResult | null,
): Promise<void> =>
  send(() => {
    data.tasks = data.tasks.map((task) =>
      task.id === taskId ? { ...task, result } : task,
    )
  })

/** Only for the demo: the real API does not have it. */
export function restoreFixtures() {
  data = createData()
}
