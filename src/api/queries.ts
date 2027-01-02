import { QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import {
  addNote,
  deleteNote,
  getAnimals,
  getBoardNotes,
  getBranches,
  getCurrentUser,
  getHelpArticles,
  getHelpCategories,
  getHistory,
  getShift,
  getTasks,
  getWatchedAnimals,
  restoreFixtures,
  setTaskOwner,
  setTaskResult,
} from '@/api/fakeApi'
import type { HistoryEvent, NewTaskResult, Person, Task } from '@/api/types'
import type { Role } from '@/shell/role'

// The only way for a screen to get and change data.

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The fake API also answers without a network. By default, a request
      // waits for the network, and the loading state would never end.
      networkMode: 'always',
      // Without data to show, the error page replaces the page.
      throwOnError: (_error, query) => query.state.data === undefined,
    },
    // By default, a change waits for the network and is sent later. Here it
    // fails at once, so that the form can say that the data was not sent.
    mutations: { networkMode: 'always' },
  },
})

export const useCurrentUser = () =>
  useQuery({ queryKey: ['me'], queryFn: getCurrentUser })

export const useAnimals = () =>
  useQuery({ queryKey: ['animals'], queryFn: getAnimals })

export const useBranches = () =>
  useQuery({ queryKey: ['branches'], queryFn: getBranches })

export const useWatchedAnimals = () =>
  useQuery({ queryKey: ['watchedAnimals'], queryFn: getWatchedAnimals })

export const useBoardNotes = () =>
  useQuery({ queryKey: ['boardNotes'], queryFn: getBoardNotes })

export const useShift = () =>
  useQuery({ queryKey: ['shift'], queryFn: getShift })

export const useHelpCategories = () =>
  useQuery({ queryKey: ['helpCategories'], queryFn: getHelpCategories })

export const useHelpArticles = () =>
  useQuery({ queryKey: ['helpArticles'], queryFn: getHelpArticles })

const historyKey = (animalId: string) => ['animals', animalId, 'history']

export const useHistory = (animalId: string) =>
  useQuery({
    queryKey: historyKey(animalId),
    queryFn: () => getHistory(animalId),
  })

export const useAddNote = (animalId: string) =>
  useMutation({
    mutationFn: (text: string) => addNote(animalId, text),
    onSuccess: (note) =>
      queryClient.setQueryData<HistoryEvent[]>(
        historyKey(animalId),
        (events) => events && [note, ...events],
      ),
  })

export const useDeleteNote = (animalId: string) =>
  useMutation({
    mutationFn: (noteId: string) => deleteNote(animalId, noteId),
    onSuccess: (_result, noteId) =>
      queryClient.setQueryData<HistoryEvent[]>(historyKey(animalId), (events) =>
        events?.filter(({ id }) => id !== noteId),
      ),
  })

const tasksKey = ['tasks']

/** The tasks that a person with this role can see. */
export const useTasks = (role: Role) =>
  useQuery({ queryKey: [...tasksKey, role], queryFn: () => getTasks(role) })

/** Changes the loaded task in the list of every role. */
const showTaskChange = (taskId: string, change: Partial<Task>) =>
  queryClient.setQueriesData<Task[]>({ queryKey: tasksKey }, (tasks) =>
    tasks?.map((task) => (task.id === taskId ? { ...task, ...change } : task)),
  )

/**
 * Takes a task, or makes it free with null. It does not show the change before
 * the answer: another person can be faster.
 */
export const useSetTaskOwner = (taskId: string) =>
  useMutation({
    mutationFn: (owner: Person | null) =>
      setTaskOwner(taskId, owner?.id ?? null),
    onSuccess: (_result, owner) => showTaskChange(taskId, { takenBy: owner }),
  })

/** Shows the new result at once. If the request fails, the old result returns. */
export const useSetTaskResult = (taskId: string, author: Person) =>
  useMutation({
    mutationFn: (result: NewTaskResult | null) => setTaskResult(taskId, result),
    onMutate: async (result) => {
      // An answer that is on its way still has the old result.
      await queryClient.cancelQueries({ queryKey: tasksKey })
      const previous = queryClient
        .getQueriesData<Task[]>({ queryKey: tasksKey })
        .flatMap(([, tasks]) => tasks ?? [])
        .find(({ id }) => id === taskId)?.result
      showTaskChange(taskId, { result: result && { ...result, author } })
      return { previous: previous ?? null }
    },
    onError: (_error, _result, context) => {
      if (context) showTaskChange(taskId, { result: context.previous })
    },
  })

/** Demo: every screen loads the fixtures again. */
export function resetData() {
  restoreFixtures()
  void queryClient.resetQueries()
}
