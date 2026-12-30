import type { ReactNode } from 'react'
import { Button } from '@chakra-ui/react'
import { Link } from 'react-router'

/** A link to another page of the app that looks like a button. */
export function PageLink({
  to,
  children,
}: {
  to: string
  children: ReactNode
}) {
  return (
    <Button
      asChild
      variant="outline"
      alignSelf="start"
      size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
    >
      <Link to={to}>{children}</Link>
    </Button>
  )
}
