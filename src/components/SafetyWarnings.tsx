import { Badge, Wrap } from '@chakra-ui/react'
import { OctagonAlert, ShieldAlert, WheatOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SafetyWarning } from '@/api/types'

const icons = {
  bites: OctagonAlert,
  allergy: WheatOff,
  quarantine: ShieldAlert,
}

/**
 * The safety warnings of an animal. Every screen uses these labels, always in
 * red, because each warning is about something that can cause harm.
 */
export function SafetyWarnings({ warnings }: { warnings: SafetyWarning[] }) {
  const { t } = useTranslation()
  if (warnings.length === 0) return null
  return (
    <Wrap gap="1.5">
      {warnings.map((warning, index) => {
        const Icon = icons[warning.type]
        return (
          <Badge
            key={index}
            size="lg"
            colorPalette="red"
            variant="solid"
            // A long label uses more lines: a warning is never cut.
            height="auto"
            py="0.5"
            whiteSpace="normal"
            overflowWrap="anywhere"
          >
            <Icon size="16" />
            {t(`animal.${warning.type}`, warning)}
          </Badge>
        )
      })}
    </Wrap>
  )
}
