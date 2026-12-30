import { Button } from '@chakra-ui/react'
import { SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { MessagePage } from '@/components/MessagePage'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <MessagePage
      Icon={SearchX}
      title={t('notFound.title')}
      description={t('notFound.description')}
    >
      <Button asChild size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}>
        <Link to="/">{t('notFound.openStart')}</Link>
      </Button>
    </MessagePage>
  )
}
