import { useState } from 'react'
import { Flex, Separator, SimpleGrid } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { Outlet, useNavigate } from 'react-router'
import { Sheet } from '@/components/Sheet'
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
  const [isOpen, setIsOpen] = useState(false)
  const [content, setContent] = useState<'menu' | 'demo'>('menu')

  const open = (next: 'menu' | 'demo') => {
    setContent(next)
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)

  const changeRole = (next: Role) => {
    setRole(next)
    void navigate(getStartPath(next))
    // Shows the start page and the navigation of the new role.
    close()
  }

  return (
    <Flex
      direction={{ base: 'column', md: 'row' }}
      minH="100dvh"
      // The camera cutout of a phone in landscape.
      ps="env(safe-area-inset-left)"
      pe="env(safe-area-inset-right)"
    >
      <NavigationRail onOpenMenu={() => open('menu')} />
      <Sidebar onOpenDemo={() => open('demo')} />
      <Outlet />
      <BottomBar onOpenMenu={() => open('menu')} />
      <Sheet isOpen={isOpen} onClose={close} title={t(`${content}.title`)}>
        {content === 'menu' ? (
          <>
            {/* Four columns, so that the demo item fits on a small phone. */}
            <SimpleGrid as="nav" columns={4} gap="2">
              {[...main, ...other].map((section) => (
                <SectionLink
                  key={section}
                  section={section}
                  layout="column"
                  onClick={close}
                />
              ))}
            </SimpleGrid>
            <Separator my="3" />
            <DemoButton onClick={() => setContent('demo')} />
          </>
        ) : (
          <DemoSettings onRoleChange={changeRole} />
        )}
      </Sheet>
    </Flex>
  )
}
