import type { ReactNode } from 'react'
import { Button } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { Sheet } from '@/components/Sheet'

const buttonSize = { base: 'lg', md: 'md', _pointerCoarse: 'lg' } as const

/**
 * The filters of a list, for the Filter button of QueryBar. The children are
 * FilterGroups. docs/ui_rules.md → Phone ergonomics.
 */
export function FilterSheet({
  isOpen,
  onClose,
  filterCount,
  onReset,
  foundCount,
  showLabel,
  children,
}: {
  isOpen: boolean
  onClose: () => void
  /** The number of active filters. */
  filterCount: number
  onReset: () => void
  /** The number of items that the list shows. */
  foundCount: number
  /** The text of the main button, when it is not only "Show 4". */
  showLabel?: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={t('filter.title')}
      isLight
      headerAction={
        <Button
          variant="ghost"
          size={buttonSize}
          // The sheet does not get higher because of this button.
          my="-2"
          px="2"
          me="-2"
          disabled={filterCount === 0}
          onClick={onReset}
        >
          {t('action.reset')}
        </Button>
      }
      action={
        <Button
          flex="1"
          size={buttonSize}
          // A long text uses two lines.
          minW="0"
          height="auto"
          minH={{ base: '11', md: '10', _pointerCoarse: '11' }}
          py="1"
          whiteSpace="normal"
          onClick={onClose}
        >
          {showLabel ?? t('filter.show', { count: foundCount })}
        </Button>
      }
    >
      {children}
    </Sheet>
  )
}
