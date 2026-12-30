import { QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import {
  addNote,
  deleteNote,
  getAnimals,
  getBranches,
  getHistory,
  getMyTasks,
  restoreFixtures,
  setTaskResult,
} from '@/api/fakeApi'
import type { HistoryEvent, Task, TaskResult } from '@/api/types'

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

export const useAnimals = () =>
  useQuery({ queryKey: ['animals'], queryFn: getAnimals })

export const useBranches = () =>
  useQuery({ queryKey: ['branches'], queryFn: getBranches })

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

const myTasksKey = ['tasks', 'mine']

export const useMyTasks = () =>
  useQuery({ queryKey: myTasksKey, queryFn: getMyTasks })

/** Shows the new result at once. If the request fails, the old result returns. */
export const useSetTaskResult = (taskId: string) => {
  const showResult = (result: TaskResult | null) =>
    queryClient.setQueryData<Task[]>(myTasksKey, (tasks) =>
      tasks?.map((task) => (task.id === taskId ? { ...task, result } : task)),
    )
  return useMutation({
    mutationFn: (result: TaskResult | null) => setTaskResult(taskId, result),
    onMutate: async (result) => {
      // An answer that is on its way still has the old result.
      await queryClient.cancelQueries({ queryKey: myTasksKey })
      const previous = queryClient
        .getQueryData<Task[]>(myTasksKey)
        ?.find(({ id }) => id === taskId)?.result
      showResult(result)
      return { previous: previous ?? null }
    },
    onError: (_error, _result, context) => {
      if (context) showResult(context.previous)
    },
  })
}

/** Demo: every screen loads the fixtures again. */
export function resetData() {
  restoreFixtures()
  void queryClient.resetQueries()
}
