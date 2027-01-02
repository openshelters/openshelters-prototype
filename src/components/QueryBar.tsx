import { useRef, type ReactNode } from 'react'
import {
  Box,
  Button,
  Flex,
  IconButton,
  Input,
  InputGroup,
} from '@chakra-ui/react'
import { ListFilter, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { queryBarRef } from '@/components/barHeight'

/**
 * The search field of a list and its Filter button, for a child of ListDetail.
 * On a phone it is above the bottom bar, near the thumb; on a larger screen it
 * is above the list. docs/ui_rules.md → Phone ergonomics.
 */
export function QueryBar({
  label,
  search,
  onSearch,
  filterCount = 0,
  onOpenFilters,
  isInHeader = false,
  isFilterOnPhoneOnly = false,
  action,
}: {
  /** What the search looks for, for example "Name or cage". */
  label: string
  search: string
  onSearch: (search: string) => void
  /** The number of active filters. */
  filterCount?: number
  /** Without it, the list has no filters and no button. */
  onOpenFilters?: () => void
  /** On a larger screen, it is next to the title: the header sets its place. */
  isInHeader?: boolean
  /** On a larger screen, the page shows its filters above the list. */
  isFilterOnPhoneOnly?: boolean
  /** The main button of the list, for example "New note". */
  action?: ReactNode
}) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <Box
      role="search"
      // The last on a phone, also when the list is long or empty.
      order={{ base: '1', md: '0' }}
      position={{ base: 'sticky', md: isInHeader ? 'static' : 'sticky' }}
      top={{ md: '0' }}
      bottom={{ base: 'var(--bottom-bar-height, 0px)', md: 'auto' }}
      zIndex="docked"
      px={{ base: '4', md: isInHeader ? '0' : '4' }}
      py={{ base: '2', md: isInHeader ? '0' : '3' }}
      // The header has its own colour.
      bg={{ base: 'bg', md: isInHeader ? 'transparent' : 'bg' }}
      borderTopWidth={{ base: '1px', md: '0' }}
    >
      {/* As high as the bar on a phone, and 0 on a larger screen, where the bar
          is at the top: the toasts need this height. */}
      <Box ref={queryBarRef} hideFrom="md" position="absolute" insetY="0" />
      {/* With long words, `action` is in its own line and as wide as the bar. */}
      <Flex gap="2" wrap={action ? 'wrap' : undefined}>
        <InputGroup
          flex={action ? '100 1 7rem' : '1'}
          width="auto"
          maxW={{ md: isInHeader ? 'none' : 'md' }}
          startElement={<Search size="18" />}
          endElementProps={{ px: '0' }}
          endElement={
            search && (
              <IconButton
                variant="ghost"
                size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
                aria-label={t('search.clear')}
                onClick={() => {
                  onSearch('')
                  inputRef.current?.focus()
                }}
              >
                <X />
              </IconButton>
            )
          }
        >
          <Input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
            aria-label={label}
            placeholder={label}
            // The header can have a grey background.
            bg="bg"
            value={search}
            onChange={(event) => {
              onSearch(event.target.value)
              // The new results are visible from the first one.
              window.scrollTo({ top: 0 })
            }}
            onKeyDown={(event) => {
              // The list is already filtered: this closes the keyboard.
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
          />
        </InputGroup>
        {onOpenFilters && (
          <Button
            variant={filterCount > 0 ? 'solid' : 'outline'}
            bg={filterCount > 0 ? undefined : 'bg'}
            size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
            px="4"
            hideFrom={isFilterOnPhoneOnly ? 'md' : undefined}
            // A long word uses two lines and leaves half of the bar for the text.
            maxW="50%"
            height="auto"
            whiteSpace="normal"
            aria-haspopup="dialog"
            onClick={onOpenFilters}
          >
            <ListFilter />
            {filterCount > 0
              ? t('filter.active', { count: filterCount })
              : t('filter.title')}
          </Button>
        )}
        {action}
      </Flex>
    </Box>
  )
}
