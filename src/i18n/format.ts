import type { PostProcessorModule } from 'i18next'
import { useTranslation } from 'react-i18next'
import { getLocale } from '@/i18n/languages'

// Invisible direction marks. LRI…PDI: the text between them goes from left to
// right. FSI…PDI: the first letter between them decides the direction.
const LRI = '\u2066'
const FSI = '\u2068'
const PDI = '\u2069'
// ALM, LRM and RLM. In Arabic, `Intl` puts them inside dates and numbers.
const innerMarks = /[\u061c\u200e\u200f]/g

// Digits with only signs, spaces and marks around them: 30/12/2026, 6 / 9, 3–5.
const numeric =
  /^[\p{P}\p{S}\s\u061c\u200e\u200f]*\d[\d\p{P}\p{S}\s\u061c\u200e\u200f]*$/u

/**
 * Keeps a numeric text in the left-to-right order inside Arabic text. A text
 * with letters ("30 ديسمبر", "2:30 م") does not change.
 */
export const isolateNumeric = (text: string) =>
  numeric.test(text) ? LRI + text.replace(innerMarks, '') + PDI : text

const isolatedValue = new RegExp(`${FSI}([^${LRI}-${PDI}]*)${PDI}`, 'g')

/**
 * Does the same for every value in a translated string. The build has already
 * put FSI…PDI around the values (scripts/i18n/messages.ts), but only the
 * finished text shows which values are numeric.
 */
export const numericValues: PostProcessorModule = {
  type: 'postProcessor',
  name: 'numericValues',
  process: (text: string) =>
    text.replace(isolatedValue, (match, value: string) =>
      numeric.test(value) ? isolateNumeric(value) : match,
    ),
}

/** Formats values that are shown alone, not inside a translated string. */
export function createFormat(language: string) {
  const locale = getLocale(language)
  return {
    formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
      isolateNumeric(new Intl.NumberFormat(locale, options).format(value)),
    formatDate: (
      value: Date,
      options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
    ) => isolateNumeric(new Intl.DateTimeFormat(locale, options).format(value)),
    formatTime: (
      value: Date,
      options: Intl.DateTimeFormatOptions = { timeStyle: 'short' },
    ) => isolateNumeric(new Intl.DateTimeFormat(locale, options).format(value)),
    /** The data has kilograms; people in the US see pounds. */
    formatWeight: (kilograms: number) => {
      const isInPounds = new Intl.Locale(locale).region === 'US'
      return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: isInPounds ? 'pound' : 'kilogram',
        maximumFractionDigits: 1,
      }).format(isInPounds ? kilograms / 0.45359237 : kilograms)
    },
    /** "Dog, Main shelter". Each item keeps its own direction. */
    formatList: (items: string[]) =>
      new Intl.ListFormat(locale, { type: 'unit', style: 'short' }).format(
        items.map((item) => FSI + item + PDI),
      ),
  }
}

/** `createFormat` for the active language. */
export function useFormat() {
  const { i18n } = useTranslation()
  return createFormat(i18n.language)
}
