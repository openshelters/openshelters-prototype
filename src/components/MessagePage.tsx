import type { ReactNode } from 'react'
import { Center, EmptyState, Heading } from '@chakra-ui/react'
import type { LucideIcon } from 'lucide-react'

/** A whole page with only one short message and an optional button. */
export function MessagePage({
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
    <Center as="main" flex="1" minH="70dvh" minW="0">
      <EmptyState.Root maxW="md">
        <EmptyState.Content textAlign="center">
          <EmptyState.Indicator>
            <Icon />
          </EmptyState.Indicator>
          <Heading as="h1">{title}</Heading>
          <EmptyState.Description>{description}</EmptyState.Description>
          {children}
        </EmptyState.Content>
      </EmptyState.Root>
    </Center>
  )
}
