// The languages of the app: docs/ui_rules.md → i18n. The default is first.
// Every name is in its own language, so that people can find it in any language.
export const languages = [
  { code: 'en', locale: 'en-US', name: 'English' },
  { code: 'uk', locale: 'uk-UA', name: 'Українська' },
  // "nu-latn": digits are always 0–9, also on devices that prefer ٠–٩.
  { code: 'ar', locale: 'ar-u-nu-latn', name: 'العربية' },
  // The pseudo-locale. "XA" is the standard code for test languages.
  { code: 'en-XA', locale: 'en-US', name: 'Pseudo (testing)' },
] as const

export type LanguageCode = (typeof languages)[number]['code']

const findLanguage = (code: string | null) =>
  languages.find((language) => language.code === code) ?? languages[0]

/** The locale for `Intl`, for example "en-US" for the language "en". */
export const getLocale = (code: string) => findLanguage(code).locale

const storageKey = 'language'

// The browser can block localStorage. Then the language is not saved, but the
// app works.
export function loadLanguage(): LanguageCode {
  try {
    return findLanguage(localStorage.getItem(storageKey)).code
  } catch {
    return languages[0].code
  }
}

export function saveLanguage(code: string) {
  try {
    localStorage.setItem(storageKey, code)
  } catch {
    // Not saved, see above.
  }
}
