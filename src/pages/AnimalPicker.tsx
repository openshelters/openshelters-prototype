import { useState } from 'react'
import { Box, Button, Input, InputGroup, Stack, Text } from '@chakra-ui/react'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Animal } from '@/api/types'
import { findAnimals, noFilters } from '@/pages/animalFilters'
import { AnimalPhoto } from '@/pages/AnimalPhoto'

/** All animals, to choose one of them in a form. */
export function AnimalPicker({
  animals,
  onPick,
}: {
  animals: Animal[]
  onPick: (animal: Animal) => void
}) {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const found = findAnimals(animals, search, noFilters)
  return (
    <Stack gap="2">
      {/* It stays visible while the list scrolls. */}
      <Box position="sticky" top="0" zIndex="1" bg="bg.panel" py="1">
        <InputGroup startElement={<Search size="18" />}>
          <Input
            type="search"
            autoComplete="off"
            size="lg"
            aria-label={t('animals.search')}
            placeholder={t('animals.search')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      </Box>
      <Text role="status" color="fg.muted" _empty={{ srOnly: true }}>
        {found.length === 0 && t('animals.notFound')}
      </Text>
      <Stack as="ul" gap="0" listStyleType="none">
        {found.map((animal) => (
          <li key={animal.id}>
            <Button
              variant="ghost"
              width="full"
              height="auto"
              minH="14"
              gap="3"
              px="2"
              py="1.5"
              justifyContent="flex-start"
              textAlign="start"
              whiteSpace="normal"
              onClick={() => onPick(animal)}
            >
              <AnimalPhoto
                animal={animal}
                boxSize="11"
                flexShrink="0"
                rounded="full"
                css={{ '& svg': { boxSize: '50%' } }}
              />
              <Box minW="0">
                <Text textStyle="md" fontWeight="medium">
                  <bdi>{animal.name}</bdi>
                </Text>
                <Text textStyle="sm" fontWeight="normal" color="fg.muted">
                  {animal.cage
                    ? t('animal.cage', { cage: animal.cage })
                    : t(`animal.status.${animal.status}`)}
                </Text>
              </Box>
            </Button>
          </li>
        ))}
      </Stack>
    </Stack>
  )
}
