import { Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useAnimals } from '@/api/queries'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { NestedScreen } from '@/shell/NestedScreen'

/** Only "Coming soon": the medical record is not in docs/milestone-1.md. */
export function MedicalRecordPage() {
  const { t } = useTranslation()
  const { animalId } = useParams()
  const { data: animals } = useAnimals()
  const animal = animals?.find(({ id }) => id === animalId)
  return (
    <NestedScreen
      title={t('medicalRecord.title')}
      facts={
        animal && (
          <Stack gap="2" mt="2">
            <Text>
              <bdi>{animal.name}</bdi>
            </Text>
            <SafetyWarnings warnings={animal.warnings} />
          </Stack>
        )
      }
      parentPath={`/animals/${animalId}`}
    >
      <Text color="fg.muted">{t('comingSoon.description')}</Text>
    </NestedScreen>
  )
}
