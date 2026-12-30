import {
  Card,
  Center,
  Heading,
  HStack,
  Image,
  Span,
  Stack,
} from '@chakra-ui/react'
import { Cat, Dog, Heart, House, HouseHeart, Rabbit } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import type { Animal } from '@/api/types'
import { SafetyWarnings } from '@/components/SafetyWarnings'

const statusIcons = { inShelter: House, inFoster: HouseHeart, adopted: Heart }
const speciesIcons = { dog: Dog, cat: Cat, rabbit: Rabbit }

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
  const { name, species, status, cage, foster, photo, warnings } = animal
  const StatusIcon = statusIcons[status]
  const SpeciesIcon = speciesIcons[species]
  return (
    <Card.Root
      asChild
      flexDirection="row"
      gap="3"
      height="full"
      p="3"
      focusVisibleRing="outside"
      _hover={{ bg: 'bg.subtle' }}
      _currentPage={{
        bg: 'colorPalette.subtle',
        borderColor: 'colorPalette.solid',
      }}
    >
      <NavLink to={`/animals/${animal.id}`} replace={replace}>
        <Center
          flexShrink="0"
          boxSize="24"
          rounded="l2"
          overflow="hidden"
          bg="bg.muted"
          color="fg.muted"
        >
          {photo ? (
            <Image
              src={photo}
              alt={t(`species.${species}`)}
              boxSize="full"
              fit="cover"
            />
          ) : (
            <SpeciesIcon
              role="img"
              aria-label={t(`species.${species}`)}
              size="40"
            />
          )}
        </Center>
        <Stack gap="1.5" minW="0" flex="1">
          <Heading as="h2" size="lg" overflowWrap="anywhere">
            <bdi>{name}</bdi>
          </Heading>
          <HStack wrap="wrap" gapX="3" gapY="0.5" textStyle="sm">
            <HStack gap="1.5" color="fg.muted">
              <StatusIcon size="16" />
              {t(`animal.status.${status}`)}
            </HStack>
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
