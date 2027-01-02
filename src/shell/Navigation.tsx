import { Flex, Grid, Heading, HStack, Image, Stack } from '@chakra-ui/react'
import { LayoutGrid, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { matchPath, useLocation } from 'react-router'
import { bottomBarRef } from '@/components/barHeight'
import { NavItemButton, SectionLink } from '@/shell/NavItem'
import { useRole } from '@/shell/role'
import { navigation, sections } from '@/shell/sections'
import { useIsKeyboardOpen } from '@/shell/useIsKeyboardOpen'

// One navigation for each size of the screen; only one of them is visible.
// docs/ui_rules.md → Layouts.

/** Phone: a bar at the bottom. */
export function BottomBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { t } = useTranslation()
  const { main } = navigation[useRole().role]
  const isKeyboardOpen = useIsKeyboardOpen()
  return (
    <Grid
      ref={bottomBarRef}
      data-bottom-bar
      as="nav"
      aria-label={t('navigation.label')}
      hideFrom="md"
      // The keyboard leaves little space for the list.
      display={isKeyboardOpen ? 'none' : 'grid'}
      // Sticky, not fixed: the bar has its own place after the content, so it
      // never covers the end of the page.
      position="sticky"
      bottom="0"
      zIndex="docked"
      templateColumns={`repeat(${main.length + 1}, minmax(0, 1fr))`}
      px="1"
      pt="1"
      // The home indicator of the phone.
      pb="calc(env(safe-area-inset-bottom) + {spacing.1})"
      bg="bg"
      borderTopWidth="1px"
    >
      {main.map((section) => (
        <SectionLink key={section} section={section} layout="column" />
      ))}
      <MenuButton onClick={onOpenMenu} />
    </Grid>
  )
}

/** Tablet: a narrow column at the start side. */
export function NavigationRail({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { t } = useTranslation()
  const { main } = navigation[useRole().role]
  return (
    <Flex
      as="nav"
      aria-label={t('navigation.label')}
      hideBelow="md"
      hideFrom="xl"
      direction="column"
      position="sticky"
      top="0"
      flexShrink="0"
      width="24"
      height="100dvh"
      overflowY="auto"
      p="2"
      pb="calc(env(safe-area-inset-bottom) + {spacing.2})"
      bg="bg"
      borderEndWidth="1px"
    >
      <Stack gap="2" my="auto">
        {main.map((section) => (
          <SectionLink key={section} section={section} layout="column" />
        ))}
      </Stack>
      <MenuButton onClick={onOpenMenu} />
    </Flex>
  )
}

/** Desktop: all sections and the demo panel at the start side. */
export function Sidebar({ onOpenDemo }: { onOpenDemo: () => void }) {
  const { t } = useTranslation()
  const { main, other } = navigation[useRole().role]
  return (
    <Flex
      as="nav"
      aria-label={t('navigation.label')}
      hideBelow="xl"
      direction="column"
      gap="1"
      position="sticky"
      top="0"
      flexShrink="0"
      width="60"
      height="100dvh"
      overflowY="auto"
      p="3"
      bg="bg"
      borderEndWidth="1px"
    >
      <HStack px="3" pt="2" pb="5">
        <Image src="/favicon.svg" alt="" boxSize="6" />
        <Heading as="span" size="md">
          OpenShelters
        </Heading>
      </HStack>
      {[...main, ...other].map((section) => (
        <SectionLink key={section} section={section} layout="row" />
      ))}
      <DemoButton onClick={onOpenDemo} mt="auto" />
    </Flex>
  )
}

function MenuButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { other } = navigation[useRole().role]
  const isCurrent = other.some((section) =>
    matchPath({ path: sections[section].path, end: false }, pathname),
  )
  return (
    <NavItemButton
      layout="column"
      onClick={onClick}
      data-current={isCurrent ? '' : undefined}
    >
      <LayoutGrid />
      {t('menu.title')}
    </NavItemButton>
  )
}

/** The entry point to the demo panel: the last item of Menu or the sidebar. */
export function DemoButton({
  onClick,
  mt,
}: {
  onClick: () => void
  mt?: 'auto'
}) {
  const { t } = useTranslation()
  return (
    <NavItemButton layout="row" onClick={onClick} mt={mt}>
      <SlidersHorizontal />
      {t('demo.title')}
    </NavItemButton>
  )
}
