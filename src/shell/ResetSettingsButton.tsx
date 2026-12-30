import { Button } from '@chakra-ui/react'
import { useTheme } from 'next-themes'
import { useTranslation } from 'react-i18next'
import { showToast } from '@/components/toast'
import { languages } from '@/i18n/languages'
import { roles, useRole, type Role } from '@/shell/role'
import { accentColors, useAccentColor } from '@/theme/accentColor'

/**
 * Sets all choices of the demo panel to their defaults. Its text is in English
 * in every language: it is the way back for a person who opened the app in a
 * language that they cannot read. Typed text stays.
 */
export function ResetSettingsButton({
  onRoleChange,
}: {
  onRoleChange: (role: Role) => void
}) {
  const { t, i18n } = useTranslation()
  const { role, setRole } = useRole()
  const { theme = 'system', setTheme } = useTheme()
  const { accentColor, setAccentColor } = useAccentColor()

  const resetSettings = async () => {
    const { language } = i18n
    // First, so that the toast and its Undo button are in English too.
    await i18n.changeLanguage(languages[0].code)
    setTheme('system')
    setAccentColor(accentColors[0])
    onRoleChange(roles[0])
    showToast(i18n.t('demo.settingsReset'), () => {
      void i18n.changeLanguage(language)
      setTheme(theme)
      setAccentColor(accentColor)
      setRole(role)
    })
  }

  return (
    <Button
      lang="en"
      size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
      onClick={() => void resetSettings()}
    >
      {t('demo.resetSettings', { lng: 'en' })}
    </Button>
  )
}
