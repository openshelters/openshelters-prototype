import i18n from 'i18next'
import ICU from 'i18next-icu'
import { initReactI18next } from 'react-i18next'
import { numericValues } from '@/i18n/format'
import {
  getLocale,
  loadLanguage,
  saveLanguage,
  type LanguageCode,
} from '@/i18n/languages'
import ar from '@/locales/ar/common.xlf'
import en from '@/locales/en/common.xlf'
import pseudo from '@/locales/en/common.xlf?pseudo'
import uk from '@/locales/uk/common.xlf'

const messages: Record<LanguageCode, Record<string, string>> = {
  en,
  uk,
  ar,
  'en-XA': pseudo,
}

// To translate: const { t } = useTranslation(), then t('medication.overdueDoses', { count: 3 }).
void i18n
  .use(ICU)
  .use(initReactI18next)
  .use(numericValues)
  .init({
    lng: loadLanguage(),
    fallbackLng: 'en',
    defaultNS: 'common',
    resources: Object.fromEntries(
      Object.entries(messages).map(([code, common]) => [code, { common }]),
    ),
    // A key is one string: its dots and colons have no special meaning.
    keySeparator: false,
    nsSeparator: false,
    i18nFormat: { parseLngForICU: getLocale },
    postProcess: numericValues.name,
    // React already escapes HTML in every value.
    interpolation: { escapeValue: false },
    // Reports missing keys and missing values in the browser console.
    debug: import.meta.env.MODE === 'development',
  })

function updateDocument() {
  document.documentElement.lang = i18n.language
  document.documentElement.dir = i18n.dir()
}

updateDocument()
i18n.on('languageChanged', (code) => {
  updateDocument()
  saveLanguage(code)
})

export { i18n }
