import { useState } from 'react'
import { Box, Heading, SimpleGrid, Skeleton, Text } from '@chakra-ui/react'
import { PawPrint } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useAnimals, useBranches } from '@/api/queries'
import { FilterSheet } from '@/components/FilterSheet'
import { ListMessage } from '@/components/ListMessage'
import { NothingFound } from '@/components/NothingFound'
import { QueryBar } from '@/components/QueryBar'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { AnimalCard } from '@/pages/AnimalCard'
import { AnimalFilterGroups } from '@/pages/AnimalFilterGroups'
import { findAnimals, noFilters } from '@/pages/animalFilters'
import { ListDetail } from '@/shell/ListDetail'

/** The list of all animals, with search and filters. */
export function AnimalsPage() {
  const { t } = useTranslation()
  const { formatList } = useFormat()
  const { animalId } = useParams()
  const { data: animals } = useAnimals()
  const { data: branches = [] } = useBranches()
  const sheet = useSheet('filter')
  // They stay while an animal is open, because the list is only hidden then.
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(noFilters)

  const found = animals && findAnimals(animals, search, filters)
  const filterNames = [
    ...filters.status.map((status) => t(`animal.status.${status}`)),
    ...filters.species.map((species) => t(`species.${species}`)),
    ...branches
      .filter(({ id }) => filters.branch.includes(id))
      .map(({ name }) => name),
  ]
  const filterCount = Object.values(filters).flat().length

  const getSummary = (shown: number, total: number) => {
    if (filterCount > 0) {
      return t('filter.showingFiltered', {
        shown,
        total,
        filters: formatList(filterNames),
      })
    }
    return search.trim()
      ? t('filter.showing', { shown, total })
      : t('animals.count', { count: total })
  }

  return (
    <ListDetail
      emptyDetail={
        <ListMessage
          Icon={PawPrint}
          title={t('animals.select')}
          description={t('animals.selectDescription')}
        />
      }
    >
      <Heading as="h1" size="2xl" px="4" pt="4">
        {t('section.animals')}
      </Heading>
      <QueryBar
        label={t('animals.search')}
        search={search}
        onSearch={setSearch}
        filterCount={filterCount}
        onOpenFilters={() => sheet.open('filter')}
      />
      <Box flex="1" px="4" pb="4" aria-busy={!found}>
        <Text aria-live="polite" color="fg.muted" minH="6" mb="3">
          {found && getSummary(found.length, animals.length)}
        </Text>
        {found?.length === 0 ? (
          <NothingFound
            title={t('animals.notFound')}
            onClear={() => {
              setSearch('')
              setFilters(noFilters)
            }}
          />
        ) : (
          <SimpleGrid as="ul" minChildWidth="min(100%, 20rem)" gap="3">
            {found
              ? found.map((animal) => (
                  <Box as="li" key={animal.id} listStyleType="none">
                    <AnimalCard
                      animal={animal}
                      replace={animalId !== undefined}
                    />
                  </Box>
                ))
              : Array.from({ length: 6 }, (_, index) => (
                  <Skeleton as="li" key={index} height="32" />
                ))}
          </SimpleGrid>
        )}
      </Box>
      <FilterSheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        filterCount={filterCount}
        onReset={() => setFilters(noFilters)}
        foundCount={found?.length ?? 0}
      >
        <AnimalFilterGroups
          animals={animals ?? []}
          branches={branches}
          search={search}
          filters={filters}
          onChange={setFilters}
        />
      </FilterSheet>
    </ListDetail>
  )
}
