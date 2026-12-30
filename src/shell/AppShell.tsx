import { Flex, Separator, SimpleGrid } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { Sheet } from '@/components/Sheet'
import { useSheet } from '@/components/useSheet'
import { DemoSettings } from '@/shell/DemoSettings'
import { SectionLink } from '@/shell/NavItem'
import {
  BottomBar,
  DemoButton,
  NavigationRail,
  Sidebar,
} from '@/shell/Navigation'
import { useRole, type Role } from '@/shell/role'
import { getStartPath, navigation } from '@/shell/sections'

/** The parts around every page: the navigation, Menu and the demo panel. */
export function AppShell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { role, setRole } = useRole()
  const { main, other } = navigation[role]
  // One sheet for both: a sheet never opens on top of another sheet, so the
  // demo panel replaces the content of Menu.
  const sheet = useSheet('menu', 'demo')

  const changeRole = (next: Role) => {
    setRole(next)
    // Closes the panel too, so that the user sees the start page and the
    // navigation of the new role.
    void navigate(getStartPath(next), { replace: true })
  }

  return (
    <Flex
      direction={{ base: 'column', md: 'row' }}
      minH="100dvh"
      // The camera cutout of a phone in landscape.
      ps="env(safe-area-inset-left)"
      pe="env(safe-area-inset-right)"
      // The action bar of a nested screen takes the place of the bottom bar.
      css={{
        '&:has([data-action-bar]) [data-bottom-bar]': { display: 'none' },
      }}
    >
      {/* A new page opens at its top; Back opens it where the user left it. */}
      <ScrollRestoration />
      <NavigationRail onOpenMenu={() => sheet.open('menu')} />
      <Sidebar onOpenDemo={() => sheet.open('demo')} />
      <Outlet />
      <BottomBar onOpenMenu={() => sheet.open('menu')} />
      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t(`${sheet.content}.title`)}
        isPanel
      >
        {sheet.content === 'menu' ? (
          <>
            {/* Four columns, so that the demo item fits on a small phone. */}
            <SimpleGrid as="nav" columns={4} gap="2">
              {[...main, ...other].map((section) => (
                <SectionLink
                  key={section}
                  section={section}
                  layout="column"
                  replace
                />
              ))}
            </SimpleGrid>
            <Separator my="3" />
            <DemoButton onClick={() => sheet.open('demo')} />
          </>
        ) : (
          <DemoSettings onRoleChange={changeRole} />
        )}
      </Sheet>
    </Flex>
  )
}
