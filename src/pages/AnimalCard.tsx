import { Card, Heading, HStack, Span, Stack } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import type { Animal } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { AnimalStatusLabel } from '@/pages/AnimalStatusLabel'

/** One animal in the list. The whole card is a link. */
export function AnimalCard({
  animal,
  replace,
}: {
  animal: Animal
  /** Another animal is open next to the list: this one takes its place. */
  replace: boolean
}) {
  const { t } = useTranslation()
  const { name, status, cage, foster, warnings } = animal
  return (
    <Card.Root
      asChild
      flexDirection="row"
      gap="3"
      height="full"
      p="3"
      focusVisibleRing="outside"
      _hover={{ bg: { base: 'bg.muted', _dark: 'bg.subtle' } }}
      _currentPage={{
        bg: 'colorPalette.subtle',
        borderColor: 'colorPalette.solid',
      }}
    >
      <NavLink to={`/animals/${animal.id}`} replace={replace}>
        <AnimalPhoto animal={animal} flexShrink="0" boxSize="24" />
        <Stack gap="1.5" minW="0" flex="1">
          <Heading as="h2" size="lg" overflowWrap="anywhere">
            <bdi>{name}</bdi>
          </Heading>
          <HStack wrap="wrap" gapX="3" gapY="0.5" textStyle="sm">
            <AnimalStatusLabel status={status} color="fg.muted" />
            {cage && (
              <Span fontWeight="semibold">{t('animal.cage', { cage })}</Span>
            )}
            {foster && <bdi>{foster.name}</bdi>}
          </HStack>
          <SafetyWarnings warnings={warnings} />
        </Stack>
      </NavLink>
    </Card.Root>
  )
}
