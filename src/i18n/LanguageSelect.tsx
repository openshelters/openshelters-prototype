import { Field, NativeSelect } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { languages } from '@/i18n/languages'

export function LanguageSelect() {
  const { t, i18n } = useTranslation()
  return (
    <Field.Root>
      <Field.Label>{t('language.label')}</Field.Label>
      <NativeSelect.Root size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}>
        <NativeSelect.Field
          value={i18n.language}
          onChange={(event) => void i18n.changeLanguage(event.target.value)}
        >
          {languages.map(({ code, name }) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
    </Field.Root>
  )
}
