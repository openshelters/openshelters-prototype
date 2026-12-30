import { useState } from 'react'
import { Button, Flex, Separator, SimpleGrid, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { resetData } from '@/api/queries'
import { Sheet } from '@/components/Sheet'
import { showToast } from '@/components/toast'
import { deleteAllDrafts } from '@/components/useDraft'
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
import { useOpenNotification } from '@/shell/useOpenNotification'
import { getStartPath, navigation } from '@/shell/sections'

/** The parts around every page: the navigation, Menu and the demo panel. */
export function AppShell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { role, setRole } = useRole()
  const { main, other } = navigation[role]
  useOpenNotification()
  // One sheet for all: a sheet never opens on top of another sheet, so the demo
  // panel replaces the content of Menu, and the question replaces the demo panel.
  const sheet = useSheet('menu', 'demo', 'resetData')

  const changeRole = (next: Role) => {
    setRole(next)
    // Closes the panel too, so that the user sees the start page and the
    // navigation of the new role.
    void navigate(getStartPath(next), { replace: true })
  }

  // A new number removes the page and opens it again, without its typed text.
  const [resetCount, setResetCount] = useState(0)
  const resetDemo = () => {
    deleteAllDrafts()
    resetData()
    setResetCount(resetCount + 1)
    sheet.close()
    showToast(t('resetData.done'))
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
      <Outlet key={resetCount} />
      <BottomBar onOpenMenu={() => sheet.open('menu')} />
      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t(`${sheet.content}.title`)}
        isPanel
        action={
          sheet.content === 'resetData' && (
            <Button
              flex="1"
              size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
              colorPalette="red"
              onClick={resetDemo}
            >
              {t('resetData.confirm')}
            </Button>
          )
        }
      >
        {sheet.content === 'menu' && (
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
        )}
        {sheet.content === 'demo' && (
          <DemoSettings
            onRoleChange={changeRole}
            onResetData={() => sheet.open('resetData')}
          />
        )}
        {sheet.content === 'resetData' && (
          <Text>{t('resetData.description')}</Text>
        )}
      </Sheet>
    </Flex>
  )
}
