import { Badge, Wrap } from '@chakra-ui/react'
import { Ban, OctagonAlert, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SafetyWarning } from '@/api/types'

const icons = {
  bites: OctagonAlert,
  // A general sign: an allergy can be to food, a drug or an insect sting.
  allergy: Ban,
  quarantine: ShieldAlert,
}

/**
 * The safety warnings of an animal. Every screen uses these labels, always in
 * red, because each warning is about something that can cause harm.
 */
export function SafetyWarnings({ warnings }: { warnings: SafetyWarning[] }) {
  const { t } = useTranslation()
  if (warnings.length === 0) return null

  const getLabel = (warning: SafetyWarning) => {
    if (warning.type !== 'allergy') return t(`animal.${warning.type}`)
    return t('animal.allergy', {
      allergen:
        warning.allergen === 'other'
          ? warning.name
          : t(`allergen.${warning.allergen}`),
    })
  }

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
            {getLabel(warning)}
          </Badge>
        )
      })}
    </Wrap>
  )
}

/** Only the icons, one of each type, for the one-line header of a screen. */
export function SafetyWarningIcons({
  warnings,
}: {
  warnings: SafetyWarning[]
}) {
  return [...new Set(warnings.map(({ type }) => type))].map((type) => {
    const Icon = icons[type]
    return <Icon key={type} size="20" />
  })
}
