import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { ChakraProvider } from '@chakra-ui/react'
import { ThemeProvider, useTheme } from 'next-themes'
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
          <SystemBarColor />
          {children}
        </AccentColorContext>
      </ThemeProvider>
    </ChakraProvider>
  )
}

/**
 * Gives the bars of the system (the status bar of a phone, the title bar of a
 * window) the background colour of the page, also when the mode in the app is
 * not the mode of the device. index.html sets the first colour.
 */
function SystemBarColor() {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    // The values of the "bg.page" colour role; the browser needs a real colour here.
    const color = system.token(
      resolvedTheme === 'dark' ? 'colors.black' : 'colors.gray.50',
    )
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', color)
  }, [resolvedTheme])

  return null
}
