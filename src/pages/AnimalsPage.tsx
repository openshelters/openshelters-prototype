import { useState, type ReactNode } from 'react'
import {
  Box,
  Button,
  EmptyState,
  Heading,
  SimpleGrid,
  Skeleton,
  Text,
} from '@chakra-ui/react'
import { PawPrint, SearchX, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useAnimals, useBranches } from '@/api/queries'
import { QueryBar } from '@/components/QueryBar'
import { Sheet } from '@/components/Sheet'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import { AnimalCard } from '@/pages/AnimalCard'
import { AnimalFilterGroups } from '@/pages/AnimalFilterGroups'
import { findAnimals, noFilters } from '@/pages/animalFilters'
import { ListDetail } from '@/shell/ListDetail'

const buttonSize = { base: 'lg', md: 'md', _pointerCoarse: 'lg' } as const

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
      return t('animals.showingFiltered', {
        shown,
        total,
        filters: formatList(filterNames),
      })
    }
    return search.trim()
      ? t('animals.showing', { shown, total })
      : t('animals.count', { count: total })
  }

  return (
    <ListDetail
      emptyDetail={
        <Message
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
          <Message
            Icon={SearchX}
            title={t('animals.notFound')}
            description={t('animals.notFoundDescription')}
          >
            <Button
              size={buttonSize}
              onClick={() => {
                setSearch('')
                setFilters(noFilters)
              }}
            >
              {t('animals.clear')}
            </Button>
          </Message>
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
      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t('filter.title')}
        isLight
        headerAction={
          <Button
            variant="ghost"
            size={buttonSize}
            // The sheet does not get higher because of this button.
            my="-2"
            px="2"
            me="-2"
            disabled={filterCount === 0}
            onClick={() => setFilters(noFilters)}
          >
            {t('action.reset')}
          </Button>
        }
        action={
          <Button flex="1" size={buttonSize} onClick={sheet.close}>
            {t('filter.show', { count: found?.length ?? 0 })}
          </Button>
        }
      >
        <AnimalFilterGroups
          animals={animals ?? []}
          branches={branches}
          search={search}
          filters={filters}
          onChange={setFilters}
        />
      </Sheet>
    </ListDetail>
  )
}

function Message({
  Icon,
  title,
  description,
  children,
}: {
  Icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <EmptyState.Root>
      <EmptyState.Content textAlign="center">
        <EmptyState.Indicator>
          <Icon />
        </EmptyState.Indicator>
        <EmptyState.Title>{title}</EmptyState.Title>
        <EmptyState.Description>{description}</EmptyState.Description>
        {children}
      </EmptyState.Content>
    </EmptyState.Root>
  )
}
