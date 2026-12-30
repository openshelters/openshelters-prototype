import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'
import { accentColors } from '@/theme/accentColor'

const fontStack = { value: "'Inter Variable', 'Noto Sans Arabic', sans-serif" }

// After a change here, run `npm run typegen`: it updates the types of the style
// props. `npm install` also runs it.
const config = defineConfig({
  conditions: {
    // The main pointer is a finger: <Button size={{ base: 'sm', _pointerCoarse: 'xl' }}>
    pointerCoarse: '@media (pointer: coarse)',
  },
  theme: {
    tokens: { fonts: { heading: fontStack, body: fontStack } },
  },
  // The accent is on <html>, so sheets and toasts, which are outside #root, get it too.
  globalCss: Object.fromEntries(
    accentColors.map((accent) => [
      `html[data-accent=${accent}]`,
      { colorPalette: accent },
    ]),
  ),
})

export const system = createSystem(defaultConfig, config)
