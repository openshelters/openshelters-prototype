import {
  Button,
  Container,
  DataList,
  Heading,
  Stack,
  Text,
} from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { StatusAlert } from '@/components/StatusAlert'
import { LanguageSelect } from '@/i18n/LanguageSelect'
import { useFormat } from '@/i18n/format'
import { PageLink } from '@/pages/PageLink'
import { AccentColorSelect } from '@/theme/AccentColorSelect'
import { ColorModeSelect } from '@/theme/ColorModeSelect'

// Always the same values, so that they are easy to check: the day is more than
// 12 (which number is the month?) and the time is in the afternoon (2 PM or 14?).
const exampleDate = new Date(2026, 11, 30, 14, 30)
const exampleNumber = 1234.5

// A placeholder until milestone 1. It shows that the theme, the translations,
// RTL and the colours work together.
export function HomePage() {
  const { t } = useTranslation()
  const { formatNumber, formatDate, formatTime } = useFormat()

  const values = [
    { label: t('example.number'), value: formatNumber(exampleNumber) },
    { label: t('example.date'), value: formatDate(exampleDate) },
    { label: t('example.time'), value: formatTime(exampleDate) },
  ]

  // One message for each status colour.
  const messages = [
    { status: 'danger', text: t('medication.overdueDoses', { count: 3 }) },
    { status: 'warning', text: t('example.cannotBeDone') },
    { status: 'lowStock', text: t('example.lowStock') },
    { status: 'done', text: t('example.done') },
    { status: 'info', text: t('example.information') },
  ] as const

  return (
    <Container as="main" py="8" maxW="md">
      <Stack gap="6">
        <Heading as="h1">OpenShelters</Heading>
        <Text>{t('example.greeting', { name: 'Olena' })}</Text>
        <LanguageSelect />
        <ColorModeSelect />
        <AccentColorSelect />
        <DataList.Root orientation="horizontal">
          {values.map(({ label, value }) => (
            <DataList.Item key={label}>
              <DataList.ItemLabel>{label}</DataList.ItemLabel>
              <DataList.ItemValue>{value}</DataList.ItemValue>
            </DataList.Item>
          ))}
        </DataList.Root>
        <Text>
          {t('example.vaccination', { name: 'Max', day: exampleDate })}
        </Text>
        <Stack gap="3">
          {messages.map(({ status, text }) => (
            <StatusAlert key={status} status={status}>
              {text}
            </StatusAlert>
          ))}
          <Button
            alignSelf="start"
            size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
          >
            {t('example.button')}
          </Button>
        </Stack>
        <PageLink to="/settings">{t('page.settings')}</PageLink>
      </Stack>
    </Container>
  )
}
