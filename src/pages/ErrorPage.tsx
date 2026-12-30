import { Button } from '@chakra-ui/react'
import { OctagonAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MessagePage } from '@/components/MessagePage'

/** Replaces a page that has an error in its code. */
export function ErrorPage() {
  const { t } = useTranslation()
  return (
    <MessagePage
      Icon={OctagonAlert}
      title={t('error.title')}
      description={t('error.description')}
    >
      <Button
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        onClick={() => window.location.reload()}
      >
        {t('error.reload')}
      </Button>
    </MessagePage>
  )
}
