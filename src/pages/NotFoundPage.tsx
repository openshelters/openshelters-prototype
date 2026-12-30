import { Container, Heading, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { PageLink } from '@/pages/PageLink'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <Container as="main" py="8" maxW="md">
      <Stack gap="6">
        <Heading as="h1">{t('notFound.title')}</Heading>
        <Text>{t('notFound.description')}</Text>
        <PageLink to="/">{t('page.home')}</PageLink>
      </Stack>
    </Container>
  )
}
