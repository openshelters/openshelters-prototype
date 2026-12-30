import {
  isPluralElement,
  isSelectElement,
  isStructurallySame,
  type MessageFormatElement,
} from '@formatjs/icu-messageformat-parser'
import { parseMessage, type Messages, type Translation } from './messages.ts'

/** The plural forms that a language needs and the message does not have. */
function missingPluralForms(
  elements: MessageFormatElement[],
  language: string,
): string[] {
  const missing = elements.flatMap((element) => {
    if (!isPluralElement(element) && !isSelectElement(element)) return []
    const nested = Object.values(element.options).flatMap(({ value }) =>
      missingPluralForms(value, language),
    )
    if (!isPluralElement(element)) return nested
    const rules = new Intl.PluralRules(language, { type: element.pluralType })
    const needed = rules.resolvedOptions().pluralCategories
    return [...needed.filter((form) => !(form in element.options)), ...nested]
  })
  return [...new Set(missing)]
}

/**
 * Compares a translation with the current English texts.
 *
 * `errors` break a text in the app. `toTranslate` is work for later: the app
 * shows the English text or the old translation.
 */
export function compareMessages(
  english: Messages,
  { language, sources, messages }: Translation,
) {
  const errors: string[] = []
  const toTranslate: string[] = []
  for (const [key, text] of Object.entries(english)) {
    if (!(key in messages)) {
      toTranslate.push(`"${key}" has no translation`)
      continue
    }
    if (sources[key] !== text) {
      toTranslate.push(`"${key}" is outdated: the English text has changed`)
    }
    try {
      const translated = parseMessage(messages[key])
      const { success, error } = isStructurallySame(
        parseMessage(text),
        translated,
      )
      if (!success) {
        errors.push(`"${key}" has other placeholders: ${error?.message}`)
      }
      const missing = missingPluralForms(translated, language)
      if (missing.length > 0) {
        errors.push(`"${key}" has no plural forms: ${missing.join(', ')}`)
      }
    } catch (error) {
      errors.push(`"${key}" is not valid ICU: ${(error as Error).message}`)
    }
  }
  for (const key of Object.keys(messages)) {
    if (!(key in english)) errors.push(`"${key}" does not exist in English`)
  }
  return { errors, toTranslate }
}
