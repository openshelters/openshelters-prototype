import type { ReactNode } from 'react'
import { EmptyState } from '@chakra-ui/react'
import type { LucideIcon } from 'lucide-react'

/** A message in place of a list or of its selected item. */
export function ListMessage({
  Icon,
  title,
  description,
  children,
}: {
  Icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <EmptyState.Root>
      <EmptyState.Content textAlign="center">
        <EmptyState.Indicator>
          <Icon />
        </EmptyState.Indicator>
        <EmptyState.Title>{title}</EmptyState.Title>
        <EmptyState.Description>{description}</EmptyState.Description>
        {children}
      </EmptyState.Content>
    </EmptyState.Root>
  )
}
