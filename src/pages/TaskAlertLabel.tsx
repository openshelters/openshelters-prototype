import { Badge } from '@chakra-ui/react'
import { BellRing, ClockAlert, Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TaskAlert } from '@/pages/taskAlerts'

// The colours: docs/ui_rules.md → Colours. A filled label means "act now": in the
// dark mode, orange and yellow look alike.
const alerts = {
  overdue: { colorPalette: 'red', variant: 'solid', Icon: ClockAlert },
  urgent: { colorPalette: 'orange', variant: 'solid', Icon: BellRing },
  late: { colorPalette: 'yellow', variant: 'surface', Icon: Hourglass },
} as const

/** The alert of a task: its icon and its name. */
export function TaskAlertLabel({ alert }: { alert: TaskAlert }) {
  const { t } = useTranslation()
  const { colorPalette, variant, Icon } = alerts[alert]
  return (
    <Badge colorPalette={colorPalette} size="lg" variant={variant}>
      <Icon size="16" />
      {t(`task.${alert}`)}
    </Badge>
  )
}
