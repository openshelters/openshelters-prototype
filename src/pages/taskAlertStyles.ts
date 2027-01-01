import { BellRing, ClockAlert, Hourglass } from 'lucide-react'

/** The colour and the icon of each alert: docs/ui_rules.md → Colours. */
export const taskAlertStyles = {
  overdue: { colorPalette: 'red', Icon: ClockAlert },
  urgent: { colorPalette: 'orange', Icon: BellRing },
  late: { colorPalette: 'yellow', Icon: Hourglass },
} as const
