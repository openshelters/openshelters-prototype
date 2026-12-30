import { Container, Heading, Stack } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { PageLink } from '@/pages/PageLink'

export function SettingsPage() {
  const { t } = useTranslation()
  return (
    <Container as="main" py="8" maxW="md">
      <Stack gap="6">
        <Heading as="h1">{t('page.settings')}</Heading>
        <PageLink to="/">{t('page.home')}</PageLink>
      </Stack>
    </Container>
  )
}
