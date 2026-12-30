import { QueryClient, useQuery } from '@tanstack/react-query'
import { getAnimals, getBranches } from '@/api/fakeApi'

// The only way for a screen to get data.

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The fake API also answers without a network. By default, a request
      // waits for the network, and the loading state would never end.
      networkMode: 'always',
      // Without data to show, the error page replaces the page.
      throwOnError: (_error, query) => query.state.data === undefined,
    },
  },
})

export const useAnimals = () =>
  useQuery({ queryKey: ['animals'], queryFn: getAnimals })

export const useBranches = () =>
  useQuery({ queryKey: ['branches'], queryFn: getBranches })
