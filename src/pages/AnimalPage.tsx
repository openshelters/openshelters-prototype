import { Box, Center, Spinner, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useAnimals } from '@/api/queries'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { NestedScreen } from '@/shell/NestedScreen'

/**
 * Temporary: only the name and the safety warnings of an animal. Task 10 of
 * docs/milestone-1.md makes it the animal profile.
 */
export function AnimalPage() {
  const { t } = useTranslation()
  const { animalId } = useParams()
  const { data: animals } = useAnimals()

  if (!animals) {
    return (
      <Center flex="1" minH="70dvh" aria-busy>
        <Spinner />
      </Center>
    )
  }

  const animal = animals.find(({ id }) => id === animalId)
  return (
    <NestedScreen
      title={animal?.name ?? t('notFound.title')}
      facts={
        animal && (
          <Box mt="2">
            <SafetyWarnings warnings={animal.warnings} />
          </Box>
        )
      }
      parentPath="/animals"
    >
      <Text color="fg.muted">
        {t(animal ? 'comingSoon.description' : 'animal.notFound')}
      </Text>
    </NestedScreen>
  )
}
