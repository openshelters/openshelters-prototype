import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import { accentColors } from '@/theme/accentColor'

const fontStack = { value: "'Inter Variable', 'Noto Sans Arabic', sans-serif" }

// White text on the default teal and cyan buttons has a contrast of only 3.7:1;
// the accessibility standard (WCAG AA) needs 4.5:1. The light mode gets a darker
// button. The dark mode gets black text, because a darker switch or checkbox
// would be hard to see on the dark page.
const readableSolid = (palette: 'teal' | 'cyan') => ({
  solid: {
    value: {
      _light: `{colors.${palette}.700}`,
      _dark: `{colors.${palette}.600}`,
    },
  },
  contrast: { value: { _light: 'white', _dark: 'black' } },
})

// After a change here, run `npm run typegen`: it updates the types of the style
// props. `npm install` also runs it.
const config = defineConfig({
  conditions: {
    // The main pointer is a finger: <Button size={{ base: 'sm', _pointerCoarse: 'xl' }}>
    pointerCoarse: '@media (pointer: coarse)',
  },
  theme: {
    tokens: { fonts: { heading: fontStack, body: fontStack } },
    semanticTokens: {
      colors: {
        // The background of every page (globalCss): the white cards are clear on
        // it. A bar that covers the page while it scrolls needs it too.
        bg: {
          page: {
            value: { _light: '{colors.gray.50}', _dark: '{colors.black}' },
          },
        },
        teal: readableSolid('teal'),
        cyan: readableSolid('cyan'),
        // The default white on orange (3.6:1) and on green (3.3:1) is also hard
        // to read. This orange is paler than the default: it is less like red.
        orange: {
          solid: { value: '{colors.orange.400}' },
          contrast: { value: 'black' },
        },
        green: { solid: { value: '{colors.green.700}' } },
        // Yellow is not urgent, so on the light page it is paler than the default.
        // On the dark page a paler yellow would look brighter.
        yellow: {
          solid: {
            value: {
              _light: '{colors.yellow.200}',
              _dark: '{colors.yellow.300}',
            },
          },
        },
      },
    },
  },
  globalCss: {
    html: { bg: 'bg.page' },
    // The accent is on <html>, so sheets and toasts, which are outside #root, get it too.
    ...Object.fromEntries(
      accentColors.map((accent) => [
        `html[data-accent=${accent}]`,
        { colorPalette: accent },
      ]),
    ),
  },
})

export const system = createSystem(defaultConfig, config)
