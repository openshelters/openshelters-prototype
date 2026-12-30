import { Container, Heading, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { LanguageSelect } from '@/i18n/LanguageSelect'

export function App() {
  const { t } = useTranslation()
  return (
    <Container as="main" py="8" maxW="md">
      <Stack gap="6">
        <Heading as="h1">OpenShelters</Heading>
        <LanguageSelect />
        <Text>{t('medication.overdueDoses', { count: 3 })}</Text>
      </Stack>
    </Container>
  )
}
