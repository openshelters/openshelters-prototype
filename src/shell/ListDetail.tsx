import type { ReactNode } from 'react'
import { Flex, type FlexProps } from '@chakra-ui/react'
import { useLocation, useOutlet } from 'react-router'

/**
 * A list and the nested screen of its selected item. A desktop shows them next
 * to each other; a smaller screen shows the nested screen instead of the list.
 * The nested screens are the child routes of the list. docs/ui_rules.md → Layouts.
 */
export function ListDetail({
  children,
  emptyDetail,
  listWidth,
}: {
  children: ReactNode
  /**
   * For a desktop, in place of the nested screen when no item is selected: the
   * list does not change its width when the user selects an item.
   */
  emptyDetail?: ReactNode
  /**
   * For a desktop, when the nested screen needs more space than the list. Without
   * it, both have the same width.
   */
  listWidth?: FlexProps['width']
}) {
  const detail = useOutlet()
  const { pathname } = useLocation()
  return (
    <Flex as="main" flex="1" minW="0">
      {/* Hidden, not removed: the list keeps its search and filters. */}
      <Flex
        direction="column"
        flex={{ base: '1', xl: listWidth ? 'none' : '1' }}
        width={listWidth}
        minW="0"
        hideBelow={detail ? 'xl' : undefined}
        // It scrolls on its own: it stays where it is when an item opens.
        position={{ xl: 'sticky' }}
        top={{ xl: '0' }}
        height={{ xl: '100dvh' }}
        overflowY={{ xl: 'auto' }}
      >
        {children}
      </Flex>
      {(detail ?? emptyDetail) && (
        <Flex
          // A new item opens at its top, where its safety warnings are, and
          // with its own state.
          key={pathname}
          flex="1"
          minW="0"
          hideBelow={detail ? undefined : 'xl'}
          // As high as its content, so that the header stays at the top during
          // the whole scroll. On a phone, the action bar needs the full height.
          alignItems={{ base: 'stretch', xl: 'flex-start' }}
          position={{ xl: 'sticky' }}
          top={{ xl: '0' }}
          height={{ xl: '100dvh' }}
          overflowY={{ xl: 'auto' }}
          borderStartWidth={{ xl: '1px' }}
        >
          {detail ?? emptyDetail}
        </Flex>
      )}
    </Flex>
  )
}
