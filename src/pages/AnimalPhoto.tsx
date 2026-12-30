import { Center, Image, type CenterProps } from '@chakra-ui/react'
import { Cat, Dog, Rabbit } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Animal } from '@/api/types'

const speciesIcons = { dog: Dog, cat: Cat, rabbit: Rabbit }

/** The photo of an animal, or the icon of its species. The place sets the size. */
export function AnimalPhoto({
  animal: { photo, species },
  ...props
}: { animal: Animal } & CenterProps) {
  const { t } = useTranslation()
  const SpeciesIcon = speciesIcons[species]
  return (
    <Center
      rounded="l2"
      overflow="hidden"
      bg="bg.muted"
      color="fg.muted"
      {...props}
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
  )
}
