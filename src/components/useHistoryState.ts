import { useEffect, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const saved = new Map<string, unknown>()

/**
 * A state of the page that is still there when the user opens another page and
 * comes back with Back, for example the filters of a list. A new visit of the
 * page starts with `initial`. It works as <ScrollRestoration>: with the key of
 * the entry in the browser history.
 */
export function useHistoryState<State>(name: string, initial: State) {
  const key = `${name}:${useLocation().key}`
  const isBack = useNavigationType() === 'POP'
  const [state, setState] = useState(
    () => ((isBack && saved.get(key)) || initial) as State,
  )
  useEffect(() => {
    saved.set(key, state)
  }, [key, state])
  return [state, setState] as const
}
