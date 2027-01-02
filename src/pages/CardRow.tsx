import type { ReactNode } from 'react'
import { Box, Grid, type GridProps } from '@chakra-ui/react'
import { Link } from 'react-router'

// The rows of HomeListCard.

/** The content of a row: a picture at the start and the text next to it. */
export function RowGrid(props: GridProps) {
  return (
    <Grid
      gridTemplateColumns="auto minmax(0, 1fr)"
      columnGap="3"
      // In a row that is higher than its content.
      alignContent="center"
      height="full"
      px={{ base: '4', md: '5' }}
      py="3"
      {...props}
    />
  )
}

/** The line above each row also separates the first row from the title. */
export function Row({ children }: { children: ReactNode }) {
  return (
    <Box as="li" minW="0" borderTopWidth="1px" borderColor="border.muted">
      {children}
    </Box>
  )
}

/** A row that opens something. */
export function LinkRow({
  to,
  replace,
  preventScrollReset,
  isCurrent = false,
  children,
  ...props
}: {
  to: string
  replace?: boolean
  preventScrollReset?: boolean
  /** It is open now, next to the list. */
  isCurrent?: boolean
  children: ReactNode
} & GridProps) {
  return (
    <Row>
      <RowGrid
        asChild
        bg={isCurrent ? 'bg.emphasized' : undefined}
        // In the dark mode, bg.subtle is the colour of the card.
        _hover={
          isCurrent
            ? undefined
            : { bg: { base: 'bg.subtle', _dark: 'bg.muted' } }
        }
        // Inside: the card cuts everything that is outside the row.
        _focusVisible={{
          outline: '2px solid',
          outlineColor: 'colorPalette.focusRing',
          outlineOffset: '-2px',
        }}
        {...props}
      >
        <Link
          to={to}
          replace={replace}
          preventScrollReset={preventScrollReset}
          aria-current={isCurrent ? 'page' : undefined}
        >
          {children}
        </Link>
      </RowGrid>
    </Row>
  )
}
