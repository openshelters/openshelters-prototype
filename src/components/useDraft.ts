import { useSyncExternalStore } from 'react'

/**
 * The text of a form that is not sent yet. It is saved on the device, so it is
 * still there when the user closes the form or the app. `id` is the name of the
 * form and of its record, for example "note:max". Every place that shows the form
 * has the same text.
 */
export function useDraft(id: string) {
  const storageKey = `draft:${id}`
  const text = useSyncExternalStore(subscribe, () => getDraft(storageKey))

  return {
    text,
    // Saves at once and not in an effect: Undo also works after the user has
    // left the page.
    setText: (next: string) => {
      drafts.set(storageKey, next)
      saveDraft(storageKey, next)
      listeners.forEach((listener) => listener())
    },
  }
}

export type Draft = ReturnType<typeof useDraft>

// The browser can block localStorage. Then the text stays only while the app is
// open.
const drafts = new Map<string, string>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getDraft(storageKey: string) {
  const text = drafts.get(storageKey) ?? loadDraft(storageKey)
  drafts.set(storageKey, text)
  return text
}

export function deleteAllDrafts() {
  drafts.clear()
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith('draft:'))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // Nothing is saved, see above.
  }
  listeners.forEach((listener) => listener())
}

function loadDraft(storageKey: string) {
  try {
    return localStorage.getItem(storageKey) ?? ''
  } catch {
    return ''
  }
}

function saveDraft(storageKey: string, text: string) {
  try {
    if (text) localStorage.setItem(storageKey, text)
    else localStorage.removeItem(storageKey)
  } catch {
    // Not saved, see above.
  }
}
