import { useLayoutEffect, useState, type ReactNode } from 'react'
import { ChakraProvider } from '@chakra-ui/react'
import { ThemeProvider } from 'next-themes'
import {
  AccentColorContext,
  loadAccentColor,
  saveAccentColor,
  type AccentColor,
} from '@/theme/accentColor'
import { system } from '@/theme/system'

/**
 * Chakra theme, colour mode and accent colour for the whole app.
 *
 * Colour mode: `useTheme()` from next-themes, with the values "system" (Auto,
 * the default), "light" and "dark". Accent colour: `useAccentColor()`.
 * Both are saved on the device.
 */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [accentColor, setAccentColor] = useState(loadAccentColor)

  // Before the first paint, so that the default accent is never visible.
  useLayoutEffect(() => {
    document.documentElement.dataset.accent = accentColor
  }, [accentColor])

  const changeAccentColor = (next: AccentColor) => {
    setAccentColor(next)
    saveAccentColor(next)
  }

  return (
    <ChakraProvider value={system}>
      <ThemeProvider
        attribute="class"
        storageKey="colorMode"
        disableTransitionOnChange
        // Its built-in script works only with server rendering; here React
        // reports it as an error in development. index.html does its job.
        scriptProps={{ type: 'application/json' }}
      >
        <AccentColorContext
          value={{ accentColor, setAccentColor: changeAccentColor }}
        >
          {children}
        </AccentColorContext>
      </ThemeProvider>
    </ChakraProvider>
  )
}
