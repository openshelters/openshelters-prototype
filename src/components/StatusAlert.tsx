import type { ReactNode } from 'react'
import { Alert } from '@chakra-ui/react'
import {
  BellRing,
  CircleCheck,
  ClockAlert,
  Info,
  OctagonAlert,
  PackageOpen,
  TriangleAlert,
} from 'lucide-react'

// The meaning of each colour and why every status has its own icon:
// docs/ui_rules.md → Colours.
const statuses = {
  danger: { colorPalette: 'red', Icon: OctagonAlert },
  overdue: { colorPalette: 'red', Icon: ClockAlert },
  urgent: { colorPalette: 'orange', Icon: BellRing },
  warning: { colorPalette: 'orange', Icon: TriangleAlert },
  lowStock: { colorPalette: 'yellow', Icon: PackageOpen },
  done: { colorPalette: 'green', Icon: CircleCheck },
  info: { colorPalette: 'blue', Icon: Info },
} as const

export type Status = keyof typeof statuses

/** A message in the page: a bright block with an icon and a calm text area. */
export function StatusAlert({
  status,
  children,
}: {
  status: Status
  children: ReactNode
}) {
  const { colorPalette, Icon } = statuses[status]
  return (
    <Alert.Root
      colorPalette={colorPalette}
      alignItems="stretch"
      gap="0"
      p="0"
      overflow="hidden"
    >
      <Alert.Indicator
        width="12"
        height="auto"
        bg="colorPalette.solid"
        color="colorPalette.contrast"
        _icon={{ boxSize: '5' }}
      >
        <Icon />
      </Alert.Indicator>
      <Alert.Content p="4" justifyContent="center">
        <Alert.Title>{children}</Alert.Title>
      </Alert.Content>
    </Alert.Root>
  )
}
