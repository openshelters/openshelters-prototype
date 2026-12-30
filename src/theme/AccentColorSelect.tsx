import { useTranslation } from 'react-i18next'
import { SelectField } from '@/components/SelectField'
import {
  accentColors,
  useAccentColor,
  type AccentColor,
} from '@/theme/accentColor'

export function AccentColorSelect() {
  const { t } = useTranslation()
  const { accentColor, setAccentColor } = useAccentColor()
  return (
    <SelectField
      label={t('accentColor.label')}
      value={accentColor}
      onChange={(value) => setAccentColor(value as AccentColor)}
    >
      {accentColors.map((accent) => (
        <option key={accent} value={accent}>
          {t(`accentColor.${accent}`)}
        </option>
      ))}
    </SelectField>
  )
}
