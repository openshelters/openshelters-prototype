import type { ReactNode } from 'react'
import { Box, Flex } from '@chakra-ui/react'
import { useOutlet } from 'react-router'

/**
 * A list and the nested screen of its selected item. A desktop shows them next
 * to each other; a smaller screen shows the nested screen instead of the list.
 * The nested screens are the child routes of the list. docs/ui_rules.md → Layouts.
 */
export function ListDetail({ children }: { children: ReactNode }) {
  const detail = useOutlet()
  return (
    <Flex as="main" flex="1" minW="0">
      {/* Hidden, not removed: the list keeps its search and filters. */}
      <Box flex="1" minW="0" hideBelow={detail ? 'xl' : undefined}>
        {children}
      </Box>
      {detail && (
        <Flex
          flex="1"
          minW="0"
          // As high as its content, so that the header stays at the top during
          // the whole scroll. On a phone, the action bar needs the full height.
          alignItems={{ base: 'stretch', xl: 'flex-start' }}
          position={{ xl: 'sticky' }}
          top={{ xl: '0' }}
          height={{ xl: '100dvh' }}
          overflowY={{ xl: 'auto' }}
          borderStartWidth={{ xl: '1px' }}
        >
          {detail}
        </Flex>
      )}
    </Flex>
  )
}
