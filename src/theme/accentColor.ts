import { createContext, useContext } from 'react'

// The only allowed accents, the default is first: docs/ui_rules.md → Colours.
export const accentColors = ['gray', 'purple', 'teal', 'cyan'] as const
export type AccentColor = (typeof accentColors)[number]

type AccentColorContextValue = {
  accentColor: AccentColor
  setAccentColor: (accentColor: AccentColor) => void
}

export const AccentColorContext = createContext<AccentColorContextValue | null>(
  null,
)

export function useAccentColor() {
  const value = useContext(AccentColorContext)
  if (!value) throw new Error('useAccentColor needs <AppThemeProvider>')
  return value
}

const storageKey = 'accentColor'

// The browser can block localStorage. Then the accent is not saved, but the
// app works.
export function loadAccentColor(): AccentColor {
  try {
    const saved = localStorage.getItem(storageKey)
    return accentColors.find((accent) => accent === saved) ?? accentColors[0]
  } catch {
    return accentColors[0]
  }
}

export function saveAccentColor(accentColor: AccentColor) {
  try {
    localStorage.setItem(storageKey, accentColor)
  } catch {
    // Not saved, see above.
  }
}
