import { Button } from '@chakra-ui/react'
import { SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ListMessage } from '@/components/ListMessage'

/** In place of a list when nothing matches the search text and the filters. */
export function NothingFound({
  title,
  hasFilters = true,
  onClear,
}: {
  title: string
  /** false: the list has only a search field. */
  hasFilters?: boolean
  onClear: () => void
}) {
  const { t } = useTranslation()
  return (
    <ListMessage
      Icon={SearchX}
      title={title}
      description={t(
        hasFilters
          ? 'filter.notFoundDescription'
          : 'search.notFoundDescription',
      )}
    >
      <Button
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        onClick={onClear}
      >
        {t(hasFilters ? 'filter.clear' : 'search.clear')}
      </Button>
    </ListMessage>
  )
}
