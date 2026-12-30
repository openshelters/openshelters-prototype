import { Button, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { SelectField } from '@/components/SelectField'
import { LanguageSelect } from '@/i18n/LanguageSelect'
import { ExampleNotificationButton } from '@/shell/ExampleNotificationButton'
import { LatestVersionButton } from '@/shell/LatestVersionButton'
import { ResetSettingsButton } from '@/shell/ResetSettingsButton'
import { roles, useRole, type Role } from '@/shell/role'
import { AccentColorSelect } from '@/theme/AccentColorSelect'
import { ColorModeSelect } from '@/theme/ColorModeSelect'

/** The content of the demo panel. */
export function DemoSettings({
  onRoleChange,
  onResetData,
}: {
  onRoleChange: (role: Role) => void
  onResetData: () => void
}) {
  const { t } = useTranslation()
  const { role } = useRole()
  return (
    <Stack gap="4">
      <Text color="fg.muted">{t('demo.description')}</Text>
      {/* At the top: visible without a scroll. */}
      <ResetSettingsButton onRoleChange={onRoleChange} />
      <Button
        variant="outline"
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        onClick={onResetData}
      >
        {t('resetData.open')}
      </Button>
      <ExampleNotificationButton />
      <SelectField
        label={t('role.label')}
        value={role}
        onChange={(value) => onRoleChange(value as Role)}
      >
        {roles.map((option) => (
          <option key={option} value={option}>
            {t(`role.${option}`)}
          </option>
        ))}
      </SelectField>
      <LanguageSelect />
      <ColorModeSelect />
      <AccentColorSelect />
      <LatestVersionButton />
    </Stack>
  )
}
