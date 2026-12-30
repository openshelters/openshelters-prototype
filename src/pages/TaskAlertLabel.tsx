import { Badge } from '@chakra-ui/react'
import { BellRing, ClockAlert, Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TaskAlert } from '@/pages/taskAlerts'

// The colours: docs/ui_rules.md → Colours. The labels are filled, because pale
// orange and yellow look alike in the dark mode.
const alerts = {
  overdue: { colorPalette: 'red', Icon: ClockAlert },
  urgent: { colorPalette: 'orange', Icon: BellRing },
  late: { colorPalette: 'yellow', Icon: Hourglass },
} as const

/** The alert of a task: its icon and its name. */
export function TaskAlertLabel({ alert }: { alert: TaskAlert }) {
  const { t } = useTranslation()
  const { colorPalette, Icon } = alerts[alert]
  return (
    <Badge
      colorPalette={colorPalette}
      size="lg"
      variant="solid"
      // A long word in some languages uses more lines.
      height="auto"
      whiteSpace="normal"
    >
      <Icon size="16" />
      {t(`task.${alert}`)}
    </Badge>
  )
}
