import type { ReactNode } from 'react'
import { Drawer, type DrawerRootBaseProps } from '@ark-ui/react/drawer'
import {
  createSlotRecipeContext,
  type HTMLChakraProps,
  type SlotRecipeProps,
} from '@chakra-ui/react'

/**
 * The Drawer of Chakra cannot close with a swipe. These are the same parts with
 * the same styles, built on the Drawer of Ark UI (the library under Chakra),
 * which can. Remove this file when the Drawer of Chakra supports a swipe.
 */
const { withRootProvider, withContext } = createSlotRecipeContext({
  key: 'drawer',
})

type RootProps = DrawerRootBaseProps &
  SlotRecipeProps<'drawer'> & { children: ReactNode }
type PartProps = HTMLChakraProps<'div'>

export const DrawerRoot = withRootProvider<RootProps>(Drawer.Root, {
  defaultProps: { unmountOnExit: true, lazyMount: true },
})
export const DrawerBackdrop = withContext<HTMLDivElement, PartProps>(
  Drawer.Backdrop,
  'backdrop',
  { forwardAsChild: true },
)
export const DrawerPositioner = withContext<HTMLDivElement, PartProps>(
  Drawer.Positioner,
  'positioner',
  { forwardAsChild: true },
)
export const DrawerContent = withContext<HTMLDivElement, PartProps>(
  Drawer.Content,
  'content',
  { forwardAsChild: true },
)
export const DrawerTitle = withContext<HTMLDivElement, PartProps>(
  Drawer.Title,
  'title',
  { forwardAsChild: true },
)
export const DrawerHeader = withContext<HTMLDivElement, PartProps>(
  'div',
  'header',
)
export const DrawerBody = withContext<HTMLDivElement, PartProps>('div', 'body')
export const DrawerFooter = withContext<HTMLDivElement, PartProps>(
  'div',
  'footer',
)
