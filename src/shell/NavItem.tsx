import type { ComponentProps } from 'react'
import { chakra, defineRecipe } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { sections, type SectionId } from '@/shell/sections'

const navItem = defineRecipe({
  base: {
    display: 'flex',
    alignItems: 'center',
    rounded: 'l2',
    color: 'fg.muted',
    cursor: 'pointer',
    focusVisibleRing: 'inside',
    _hover: { bg: 'bg.muted' },
    // The current section. NavLink sets aria-current on its link; data-current
    // marks Menu when the current section is only there.
    '&:is([aria-current=page], [data-current])': {
      color: 'colorPalette.fg',
      fontWeight: 'semibold',
    },
    '& svg': { boxSize: '5', flexShrink: '0' },
  },
  variants: {
    layout: {
      // The icon above the name: the bottom bar, the rail and Menu.
      column: {
        flexDirection: 'column',
        gap: '1',
        minH: '14',
        minW: '0',
        px: '1',
        py: '1.5',
        textStyle: 'xs',
        lineHeight: 'shorter',
        textAlign: 'center',
        // Without it, a long word is wider than its place in the bottom bar.
        overflowWrap: 'anywhere',
        '& svg': {
          boxSizing: 'content-box',
          px: '4',
          py: '1',
          rounded: 'full',
        },
        '&:is([aria-current=page], [data-current]) svg': {
          bg: 'colorPalette.solid',
          color: 'colorPalette.contrast',
        },
      },
      // The icon next to the name: the sidebar and the demo item.
      row: {
        gap: '3',
        minH: { base: '12', md: '10', _pointerCoarse: '12' },
        px: '3',
        py: '2',
        textStyle: 'sm',
        textAlign: 'start',
        '&:is([aria-current=page], [data-current])': {
          bg: 'colorPalette.solid',
          color: 'colorPalette.contrast',
          // Without it, the grey of the hover makes the text hard to read.
          _hover: { bg: 'colorPalette.solid' },
        },
      },
    },
  },
})

const NavItemLink = chakra(NavLink, navItem)

const PlainButton = chakra('button', navItem)

/** An item of the navigation that opens a panel. */
export function NavItemButton(props: ComponentProps<typeof PlainButton>) {
  return <PlainButton type="button" aria-haspopup="dialog" {...props} />
}

/** An item of the navigation that opens a section. */
export function SectionLink({
  section,
  layout,
  replace,
}: {
  section: SectionId
  layout: 'column' | 'row'
  /** For a link inside a sheet: see useSheet(). */
  replace?: boolean
}) {
  const { t } = useTranslation()
  const { path, Icon } = sections[section]
  return (
    <NavItemLink to={path} layout={layout} replace={replace}>
      <Icon />
      {t(`section.${section}`)}
    </NavItemLink>
  )
}
