import { Badge } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { taskAlertStyles } from '@/pages/taskAlertStyles'
import type { TaskAlert } from '@/pages/taskAlerts'

/**
 * The alert of a task: its icon and its name. The label is filled, because pale
 * orange and yellow look alike in the dark mode.
 */
export function TaskAlertLabel({ alert }: { alert: TaskAlert }) {
  const { t } = useTranslation()
  const { colorPalette, Icon } = taskAlertStyles[alert]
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
