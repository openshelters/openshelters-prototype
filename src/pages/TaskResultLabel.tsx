import { Badge } from '@chakra-ui/react'
import { CircleCheck, CircleMinus, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TaskResultType } from '@/api/types'

// The colours: docs/ui_rules.md → Colours.
const results = {
  done: { colorPalette: 'green', Icon: CircleCheck },
  notNeeded: { colorPalette: 'gray', Icon: CircleMinus },
  cannotBeDone: { colorPalette: 'orange', Icon: TriangleAlert },
} as const

/** The result of a task: its icon and its name. */
export function TaskResultLabel({ type }: { type: TaskResultType }) {
  const { t } = useTranslation()
  const { colorPalette, Icon } = results[type]
  return (
    <Badge
      colorPalette={colorPalette}
      size="lg"
      height="auto"
      py="1"
      whiteSpace="normal"
    >
      <Icon size="16" />
      {t(`task.result.${type}`)}
    </Badge>
  )
}
