import { isStructurallySame } from '@formatjs/icu-messageformat-parser'
import { parseMessage, type Messages } from './messages.ts'

/** Compares a translation with English. Returns the problems as sentences. */
export function compareMessages(
  english: Messages,
  translation: Messages,
): string[] {
  const problems: string[] = []
  for (const [key, text] of Object.entries(english)) {
    if (!(key in translation)) {
      problems.push(`"${key}" has no translation`)
      continue
    }
    try {
      const { success, error } = isStructurallySame(
        parseMessage(text),
        parseMessage(translation[key]),
      )
      if (!success) {
        problems.push(`"${key}" has other placeholders: ${error?.message}`)
      }
    } catch (error) {
      problems.push(`"${key}" is not valid ICU: ${(error as Error).message}`)
    }
  }
  for (const key of Object.keys(translation)) {
    if (!(key in english)) problems.push(`"${key}" does not exist in English`)
  }
  return problems
}
