import { useTranslation } from 'react-i18next'
import { SelectField } from '@/components/SelectField'
import { languages } from '@/i18n/languages'

export function LanguageSelect() {
  const { t, i18n } = useTranslation()
  return (
    <SelectField
      label={t('language.label')}
      value={i18n.language}
      onChange={(code) => void i18n.changeLanguage(code)}
    >
      {languages.map(({ code, name }) => (
        <option key={code} value={code} lang={code}>
          {name}
        </option>
      ))}
    </SelectField>
  )
}
