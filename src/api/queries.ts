import { QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import {
  addNote,
  deleteNote,
  getAnimals,
  getBranches,
  getHistory,
  restoreFixtures,
} from '@/api/fakeApi'
import type { HistoryEvent } from '@/api/types'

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

/** Demo: every screen loads the fixtures again. */
export function resetData() {
  restoreFixtures()
  void queryClient.resetQueries()
}
