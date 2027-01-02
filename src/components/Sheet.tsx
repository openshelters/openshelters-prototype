import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Button, Portal, useBreakpointValue } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import {
  DrawerBackdrop,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerPositioner,
  DrawerRoot,
  DrawerTitle,
} from '@/components/swipeDrawer'

/**
 * A bottom sheet on a phone, a centred dialog on a larger screen. Open it with
 * useSheet(). docs/ui_rules.md → Phone ergonomics.
 *
 * - Without `action` it is a light sheet: it also closes with a tap outside and
 *   with Escape, and on a phone with a swipe down, if its content does not scroll.
 * - With `action` (the main button) it is a sheet with a form or a decision: it
 *   closes only with its buttons and with the Back button of Android. If it is a
 *   light sheet in spite of the main button, for example a filter, set `isLight`.
 *
 * Close or Cancel is always there.
 *
 * For a second level, change the title, the content and the action of the same
 * sheet: a sheet never opens on top of another sheet.
 */
export function Sheet({
  isOpen,
  onClose,
  title,
  action,
  isLight = !action,
  headerAction,
  isFull = false,
  isPanel = false,
  dialogWidth = 'lg',
  children,
}: {
  isOpen: boolean
  onClose: () => void
  title: string
  action?: ReactNode
  isLight?: boolean
  /** A button next to the title, away from the main button, for example Reset. */
  headerAction?: ReactNode
  /** The full height on a phone, not about 60%. */
  isFull?: boolean
  /** On a larger screen, a panel at the start side, not a dialog. */
  isPanel?: boolean
  /** The width of the dialog on a larger screen. */
  dialogWidth?: 'lg' | 'xl'
  children: ReactNode
}) {
  const { t } = useTranslation()
  const { positionerRef, contentRef, footerRef } = useSheetPosition(isOpen)
  const { isScrollable, scrolledRef } = useIsScrollable()
  const isPhone = useBreakpointValue({ base: true, md: false }, { ssr: false })
  const canSwipe = isLight && isPhone === true && !isScrollable
  return (
    <DrawerRoot
      open={isOpen}
      onOpenChange={({ open }) => {
        if (!open) onClose()
      }}
      closeOnInteractOutside={isLight}
      closeOnEscape={isLight}
      placement={isPanel ? { mdDown: 'bottom', md: 'start' } : 'bottom'}
    >
      <Portal>
        <DrawerBackdrop />
        <DrawerPositioner
          ref={positionerRef}
          pb="var(--keyboard-height, 0px)"
          alignItems={isPanel ? undefined : { md: 'center' }}
          justifyContent={isPanel ? undefined : { md: 'center' }}
        >
          <DrawerContent
            ref={contentRef}
            draggable={canSwipe}
            // After a short swipe, the sheet slides back to its place.
            transition="transform 0.2s"
            // Without it, the browser takes the swipe, for example to reload the
            // page.
            css={
              canSwipe
                ? { '&, & *': { touchAction: 'pan-x pinch-zoom' } }
                : undefined
            }
            height={{
              // On Android, 60% of the page above the keyboard is too low for a
              // form: the sheet is then higher.
              base: isFull
                ? '100dvh'
                : 'max(round(60dvh, 1px), min(100dvh, 25rem))',
              md: 'auto',
            }}
            maxH={{
              base: 'calc(100dvh - var(--keyboard-height, 0px))',
              md: isPanel
                ? '100dvh'
                : 'calc(100dvh - var(--keyboard-height, 0px) - {spacing.8})',
            }}
            maxW={{ base: 'full', md: isPanel ? 'sm' : dialogWidth }}
            roundedTop={{ base: isFull ? 'none' : 'l3', md: 'none' }}
            rounded={isPanel ? undefined : { md: 'l3' }}
            ps={isPanel ? { md: 'env(safe-area-inset-left)' } : undefined}
            pb={{
              base: 'env(safe-area-inset-bottom)',
              md: isPanel ? 'env(safe-area-inset-bottom)' : '0',
            }}
          >
            {/* It shows that a swipe works. It takes no space: a sheet without a
                scroll must not get one because of it. */}
            {canSwipe && (
              <Box
                data-swipe-handle
                position="absolute"
                top="1.5"
                insetX="0"
                mx="auto"
                width="10"
                height="1"
                rounded="full"
                bg="border.emphasized"
              />
            )}
            <DrawerHeader px="4" pt="4" pb="2">
              <DrawerTitle>{title}</DrawerTitle>
              {headerAction}
            </DrawerHeader>
            <DrawerBody
              px="4"
              // On a phone, the place for a toast above the buttons, so that it
              // does not cover the end of a form.
              pb={{ base: isLight ? '2' : '20', md: '2' }}
            >
              <div ref={scrolledRef}>{children}</div>
            </DrawerBody>
            <DrawerFooter ref={footerRef} px="4" pt="3">
              <Button
                variant="outline"
                size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
                flex="1"
                onClick={onClose}
              >
                {t(isLight ? 'action.close' : 'action.cancel')}
              </Button>
              {action}
            </DrawerFooter>
          </DrawerContent>
        </DrawerPositioner>
      </Portal>
    </DrawerRoot>
  )
}

/** Whether the content of the sheet is higher than its place. */
function useIsScrollable() {
  const [isScrollable, setIsScrollable] = useState(false)
  const scrolledRef = useCallback((content: HTMLDivElement | null) => {
    const body = content?.parentElement
    if (!body) return
    const observer = new ResizeObserver(() =>
      // One pixel can be a rounding error.
      setIsScrollable(body.scrollHeight > body.clientHeight + 1),
    )
    observer.observe(content)
    observer.observe(body)
    return () => observer.disconnect()
  }, [])
  return { isScrollable, scrolledRef }
}

// A toast with two lines of text and the space around it, in pixels.
const toastSpace = 100

/**
 * Keeps the sheet above the keyboard of the device, and the toasts above the
 * buttons of the sheet. CSS does not know the height of the keyboard: on an iPhone
 * it covers the page and does not make it smaller. On Android the page gets
 * smaller (index.html), and the height of the keyboard here is 0.
 */
function useSheetPosition(isOpen: boolean) {
  const [positioner, positionerRef] = useState<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const content = contentRef.current
    const footer = footerRef.current
    if (!isOpen || !positioner || !content || !footer) return
    const viewport = window.visualViewport
    const root = document.documentElement

    const update = () => {
      const { bottom } = positioner.getBoundingClientRect()
      const keyboard =
        // When the user zooms in, the visible part is also smaller.
        viewport && viewport.scale === 1
          ? Math.max(0, bottom - viewport.offsetTop - viewport.height)
          : 0
      positioner.style.setProperty('--keyboard-height', `${keyboard}px`)

      const contentEnd = content.offsetTop + content.offsetHeight
      const spaceBelow = positioner.offsetHeight - keyboard - contentEnd
      const buttonsStart = content.offsetTop + footer.offsetTop
      root.style.setProperty(
        '--sheet-bar-height',
        spaceBelow >= toastSpace
          ? `${keyboard}px`
          : `${positioner.offsetHeight - buttonsStart}px`,
      )
    }

    const observer = new ResizeObserver(update)
    observer.observe(content)
    observer.observe(footer)
    viewport?.addEventListener('resize', update)
    viewport?.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      viewport?.removeEventListener('resize', update)
      viewport?.removeEventListener('scroll', update)
      root.style.removeProperty('--sheet-bar-height')
    }
  }, [isOpen, positioner])

  return { positionerRef, contentRef, footerRef }
}
