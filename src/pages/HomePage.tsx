import { Container, Heading, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { LanguageSelect } from '@/i18n/LanguageSelect'
import { PageLink } from '@/pages/PageLink'

export function HomePage() {
  const { t } = useTranslation()
  return (
    <Container as="main" py="8" maxW="md">
      <Stack gap="6">
        <Heading as="h1">OpenShelters</Heading>
        <LanguageSelect />
        <Text>{t('medication.overdueDoses', { count: 3 })}</Text>
        <PageLink to="/settings">{t('page.settings')}</PageLink>
      </Stack>
    </Container>
  )
}
