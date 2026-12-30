import { useState } from 'react'

/**
 * The text of a form that is not sent yet. It is saved on the device, so it is
 * still there when the user closes the form or the app. `id` is the name of the
 * form and of its record, for example "note:max".
 */
export function useDraft(id: string) {
  const storageKey = `draft:${id}`
  const [text, setText] = useState(() => loadDraft(storageKey))

  return {
    text,
    // Saves at once and not in an effect: Undo also works after the user has
    // left the page.
    setText: (next: string) => {
      setText(next)
      saveDraft(storageKey, next)
    },
  }
}

export type Draft = ReturnType<typeof useDraft>

/** Forms that are open keep their text until they are removed from the page. */
export function deleteAllDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith('draft:'))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // Nothing is saved, see below.
  }
}

// The browser can block localStorage. Then the text stays only while the page
// is open.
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
