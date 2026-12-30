import type { Plugin } from 'vite'
import { isolateValues, pseudoLocalize, readXliff } from './messages.ts'

/**
 * Converts imported XLIFF files to JSON for i18next, in the build, in tests and
 * in development (Vite reloads the page when an .xlf file changes).
 *
 * `import en from './en/common.xlf'` gives the texts of the file;
 * `import pseudo from './en/common.xlf?pseudo'` gives the pseudo-locale.
 */
export function xliffPlugin(): Plugin {
  return {
    name: 'openshelters:xliff',
    transform: {
      filter: { id: /\.xlf(\?pseudo)?$/ },
      async handler(xml, id) {
        const isPseudo = id.endsWith('?pseudo')
        const { messages } = await readXliff(xml)
        for (const [key, text] of Object.entries(messages)) {
          try {
            messages[key] = isolateValues(
              isPseudo ? pseudoLocalize(text) : text,
            )
          } catch (error) {
            throw new Error(`The text "${key}" is not valid ICU`, {
              cause: error,
            })
          }
        }
        return {
          code: `export default ${JSON.stringify(messages)}`,
          map: null,
          moduleType: 'js',
        }
      },
    },
  }
}
