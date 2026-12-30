import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Button, Flex, Heading, HStack, Span } from '@chakra-ui/react'
import { ArrowLeft, Ellipsis } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { actionBarRef } from '@/components/barHeight'
import { NavItemButton } from '@/shell/NavItem'
import { useGoBack } from '@/shell/useGoBack'

type Actions = {
  onBack: () => void
  mainAction?: { label: string; onClick: () => void }
  onOpenMore?: () => void
}

/**
 * A screen inside a section, for example one animal. Its actions are in a bar at
 * the bottom of a phone, and in the header on a larger screen.
 * docs/ui_rules.md → Layouts, Phone ergonomics.
 */
export function NestedScreen({
  title,
  facts,
  warningIcons,
  parentPath,
  mainAction,
  onOpenMore,
  children,
}: Omit<Actions, 'onBack'> & {
  title: string
  /** The key facts under the title. */
  facts?: ReactNode
  /** Icons of the safety warnings: they stay visible in the one-line header. */
  warningIcons?: ReactNode
  /** The section that Back opens after a direct link. */
  parentPath: string
  children: ReactNode
}) {
  const actions = { onBack: useGoBack(parentPath), mainAction, onOpenMore }
  const { endOfTitleRef, isTitleHidden } = useIsTitleHidden()
  return (
    <Flex direction="column" flex="1" minW="0">
      <HeaderBar {...actions}>
        {isTitleHidden && (
          // A copy of the title for the eyes only.
          <HStack aria-hidden flex="1" minW="0" animationName="fade-in">
            <Box truncate fontWeight="semibold" dir="auto">
              {title}
            </Box>
            <HStack color="fg.error" flexShrink="0">
              {warningIcons}
            </HStack>
          </HStack>
        )}
      </HeaderBar>
      <Box
        flex="1"
        width="full"
        maxW="3xl"
        px="4"
        pt={{ base: '4', md: '2' }}
        pb="6"
      >
        <Box as="header" mb="6">
          <Box position="relative">
            <Heading as="h1" size="2xl" overflowWrap="anywhere">
              {title}
            </Heading>
            {/* On a larger screen, the bar covers the title a little earlier. */}
            <Box
              ref={endOfTitleRef}
              position="absolute"
              bottom={{ base: '0', md: '14' }}
              height="1px"
              width="1px"
            />
          </Box>
          {facts}
        </Box>
        {children}
      </Box>
      <ActionBar {...actions} />
    </Flex>
  )
}

/** True after the user scrolls and the title is not visible any more. */
function useIsTitleHidden() {
  const endOfTitleRef = useRef<HTMLDivElement>(null)
  const [isTitleHidden, setIsTitleHidden] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      setIsTitleHidden(!entries.at(-1)!.isIntersecting),
    )
    observer.observe(endOfTitleRef.current!)
    return () => observer.disconnect()
  }, [])

  return { endOfTitleRef, isTitleHidden }
}

/**
 * The line at the top. On a phone it has no controls, so it exists only after a
 * scroll (`children`), above the content: the content does not move. The panel of a
 * desktop is narrow, so Back and More have no text there: the title and the
 * warnings must stay visible.
 */
function HeaderBar({
  onBack,
  mainAction,
  onOpenMore,
  children,
}: Actions & { children: ReactNode }) {
  const { t } = useTranslation()
  const size = { base: 'md', _pointerCoarse: 'lg' } as const
  return (
    <Box
      position="sticky"
      top="0"
      zIndex="docked"
      height={{ base: '0', md: 'auto' }}
    >
      <Flex
        display={{ base: children ? 'flex' : 'none', md: 'flex' }}
        align="center"
        gap="2"
        minH={{ base: '12', md: '14' }}
        px={{ base: '4', md: '2' }}
        bg="bg"
        borderBottomWidth="1px"
        borderColor={children ? 'border' : 'transparent'}
      >
        <Button
          variant="ghost"
          size={size}
          hideBelow="md"
          aria-label={t('action.back')}
          title={t('action.back')}
          onClick={onBack}
        >
          <BackIcon />
          <Span hideFrom="xl">{t('action.back')}</Span>
        </Button>
        {children}
        <HStack ms="auto" minW="0" hideBelow="md">
          {mainAction && (
            <Button
              size={size}
              minW="0"
              flexShrink="1"
              height="auto"
              minH={{ base: '10', _pointerCoarse: '11' }}
              py="1"
              whiteSpace="normal"
              onClick={mainAction.onClick}
            >
              {mainAction.label}
            </Button>
          )}
          {onOpenMore && (
            <Button
              variant="outline"
              size={size}
              aria-haspopup="dialog"
              aria-label={t('action.more')}
              title={t('action.more')}
              onClick={onOpenMore}
            >
              <Ellipsis />
              <Span hideFrom="xl">{t('action.more')}</Span>
            </Button>
          )}
        </HStack>
      </Flex>
    </Box>
  )
}

/**
 * Phone: the bar that takes the place of the bottom bar (AppShell.tsx). All
 * buttons have the same height, and the main button uses the free width.
 */
function ActionBar({ onBack, mainAction, onOpenMore }: Actions) {
  const { t } = useTranslation()
  return (
    <Flex
      ref={actionBarRef}
      data-action-bar
      hideFrom="md"
      position="sticky"
      bottom="0"
      zIndex="docked"
      gap="2"
      px="4"
      pt="2"
      pb="calc(env(safe-area-inset-bottom) + {spacing.2})"
      bg="bg"
      borderTopWidth="1px"
    >
      <NavItemButton {...sideButton} aria-haspopup={undefined} onClick={onBack}>
        <BackIcon />
        {t('action.back')}
      </NavItemButton>
      {mainAction && (
        <Button
          flex="1"
          minW="0"
          height="auto"
          py="2"
          textStyle="md"
          whiteSpace="normal"
          onClick={mainAction.onClick}
        >
          {mainAction.label}
        </Button>
      )}
      {onOpenMore && (
        <NavItemButton {...sideButton} ms="auto" onClick={onOpenMore}>
          <Ellipsis />
          {t('action.more')}
        </NavItemButton>
      )}
    </Flex>
  )
}

/** Back and More have the same size on every screen. */
const sideButton = {
  layout: 'column',
  flexShrink: '0',
  width: '16',
  minH: '12',
  gap: '0',
  py: '1',
} as const

/** The only icon that is mirrored: docs/ui_rules.md → RTL. */
function BackIcon() {
  return (
    <Box asChild _rtl={{ transform: 'scaleX(-1)' }}>
      <ArrowLeft />
    </Box>
  )
}
