import { useTheme } from 'next-themes'
import { useTranslation } from 'react-i18next'
import { SelectField } from '@/components/SelectField'

// The values of next-themes. "system" is Auto: the mode of the device.
const colorModes = ['system', 'light', 'dark'] as const

export function ColorModeSelect() {
  const { t } = useTranslation()
  const { theme = 'system', setTheme } = useTheme()
  return (
    <SelectField label={t('colorMode.label')} value={theme} onChange={setTheme}>
      {colorModes.map((mode) => (
        <option key={mode} value={mode}>
          {t(`colorMode.${mode}`)}
        </option>
      ))}
    </SelectField>
  )
}
