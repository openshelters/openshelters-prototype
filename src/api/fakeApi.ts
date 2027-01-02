import { animals } from '@/api/fixtures/animals'
import { branches } from '@/api/fixtures/branches'
import { helpArticles, helpCategories } from '@/api/fixtures/help'
import { history } from '@/api/fixtures/history'
import { boardNotes, shift, watchedAnimals } from '@/api/fixtures/home'
import { chosenTaskTypes, currentUser, people } from '@/api/fixtures/people'
import { createTasks } from '@/api/fixtures/tasks'
import type {
  Animal,
  BoardNote,
  Branch,
  HelpArticle,
  HelpCategory,
  HistoryEvent,
  NewTaskResult,
  Person,
  ShiftMember,
  Task,
  WatchedAnimal,
} from '@/api/types'
import type { Role } from '@/shell/role'

// Imitates the future Symfony API: every function is one request. At the freeze,
// real requests replace this file and the fixtures; the queries stay.

/** The data of the server. It stays in memory until the app is closed. */
let data = createData()

function createData() {
  return structuredClone({
    animals,
    boardNotes,
    branches,
    helpArticles,
    helpCategories,
    history,
    shift,
    tasks: createTasks(),
    watchedAnimals,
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

/** GET /me */
export const getCurrentUser = (): Promise<Person> => respond(() => currentUser)

/** GET /animals */
export const getAnimals = (): Promise<Animal[]> => respond(() => data.animals)

/** GET /branches */
export const getBranches = (): Promise<Branch[]> => respond(() => data.branches)

/** GET /animals/{animalId}/history */
export const getHistory = (animalId: string): Promise<HistoryEvent[]> =>
  respond(() => data.history[animalId] ?? [])

/** GET /animals/watched */
export const getWatchedAnimals = (): Promise<WatchedAnimal[]> =>
  respond(() => data.watchedAnimals)

/** GET /notes: the notes that are still important. */
export const getBoardNotes = (): Promise<BoardNote[]> =>
  respond(() => data.boardNotes)

/** GET /shift: the other people who work now. */
export const getShift = (): Promise<ShiftMember[]> => respond(() => data.shift)

/** GET /help/categories */
export const getHelpCategories = (): Promise<HelpCategory[]> =>
  respond(() => data.helpCategories)

/** GET /help/articles */
export const getHelpArticles = (): Promise<HelpArticle[]> =>
  respond(() => data.helpArticles)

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

/**
 * GET /tasks?date=today
 *
 * A volunteer gets only the allowed tasks of the chosen types. The real API knows
 * the role of the user; here it comes from the demo panel.
 */
export const getTasks = (role: Role): Promise<Task[]> =>
  respond(() =>
    role === 'volunteer'
      ? data.tasks.filter(
          ({ isForVolunteers, type }) =>
            isForVolunteers && chosenTaskTypes.includes(type),
        )
      : data.tasks,
  )

const changeTask = (taskId: string, change: Partial<Task>) => {
  data.tasks = data.tasks.map((task) =>
    task.id === taskId ? { ...task, ...change } : task,
  )
}

/** PUT /tasks/{taskId}/owner, or DELETE when `personId` is null */
export const setTaskOwner = (
  taskId: string,
  personId: string | null,
): Promise<void> =>
  send(() =>
    changeTask(taskId, {
      takenBy: Object.values(people).find(({ id }) => id === personId) ?? null,
    }),
  )

/** PUT /tasks/{taskId}/result, or DELETE when `result` is null */
export const setTaskResult = (
  taskId: string,
  result: NewTaskResult | null,
): Promise<void> =>
  send(() =>
    changeTask(taskId, {
      result: result && { ...result, author: currentUser },
    }),
  )

/** Only for the demo: the real API does not have it. */
export function restoreFixtures() {
  data = createData()
}
