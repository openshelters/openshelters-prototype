import { Button } from '@chakra-ui/react'
import { SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ListMessage } from '@/components/ListMessage'

/** In place of a list when nothing matches the search text and the filters. */
export function NothingFound({
  title,
  onClear,
}: {
  title: string
  onClear: () => void
}) {
  const { t } = useTranslation()
  return (
    <ListMessage
      Icon={SearchX}
      title={title}
      description={t('filter.notFoundDescription')}
    >
      <Button
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        onClick={onClear}
      >
        {t('filter.clear')}
      </Button>
    </ListMessage>
  )
}
