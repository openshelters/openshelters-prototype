import type { ReactNode } from 'react'
import { Button, Drawer, Portal } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'

/**
 * A light sheet: a bottom sheet on a phone, a panel at the start side on a
 * larger screen. It closes with its button, with a tap outside and with Escape.
 * docs/ui_rules.md → Phone ergonomics.
 */
export function Sheet({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={({ open }) => {
        if (!open) onClose()
      }}
      placement={{ mdDown: 'bottom', md: 'start' }}
    >
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content
            height={{ base: '60dvh', md: 'auto' }}
            maxW={{ base: 'full', md: 'sm' }}
            roundedTop={{ base: 'l3', md: 'none' }}
            ps={{ md: 'env(safe-area-inset-left)' }}
            pb="env(safe-area-inset-bottom)"
          >
            <Drawer.Header px="4" pt="4" pb="2">
              <Drawer.Title>{title}</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body px="4">{children}</Drawer.Body>
            <Drawer.Footer px="4" pt="3">
              <Button
                variant="outline"
                size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
                flex="1"
                onClick={onClose}
              >
                {t('action.close')}
              </Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}
