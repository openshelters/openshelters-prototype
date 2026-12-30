import { useId } from 'react'
import { Button, Stack, Text, Wrap } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import {
  animalStatuses,
  speciesList,
  type Animal,
  type Branch,
} from '@/api/types'
import { findAnimals, type AnimalFilters } from '@/pages/animalFilters'

/** The content of the filter sheet of the animal list. */
export function AnimalFilterGroups({
  animals,
  branches,
  search,
  filters,
  onChange,
}: {
  animals: Animal[]
  branches: Branch[]
  search: string
  filters: AnimalFilters
  onChange: (filters: AnimalFilters) => void
}) {
  const { t } = useTranslation()
  const groupProps = <Group extends keyof AnimalFilters>(group: Group) => ({
    label: t(`filter.${group as keyof AnimalFilters}`),
    chosen: filters[group],
    onChange: (chosen: AnimalFilters[Group]) =>
      onChange({ ...filters, [group]: chosen }),
    // How many animals this option shows with the search text and with the
    // other groups.
    count: (option: AnimalFilters[Group][number]) =>
      findAnimals(animals, search, { ...filters, [group]: [option] }).length,
  })
  return (
    <Stack gap="5">
      <FilterGroup
        {...groupProps('status')}
        options={animalStatuses.map((status) => ({
          value: status,
          name: t(`animal.status.${status}`),
        }))}
      />
      <FilterGroup
        {...groupProps('species')}
        options={speciesList.map((species) => ({
          value: species,
          name: t(`species.${species}`),
        }))}
      />
      <FilterGroup
        {...groupProps('branch')}
        options={branches.map(({ id, name }) => ({ value: id, name }))}
      />
    </Stack>
  )
}

function FilterGroup<Value extends string>({
  label,
  options,
  chosen,
  onChange,
  count,
}: {
  label: string
  options: { value: Value; name: string }[]
  chosen: Value[]
  onChange: (chosen: Value[]) => void
  count: (option: Value) => number
}) {
  const { t } = useTranslation()
  const labelId = useId()
  return (
    <Stack role="group" aria-labelledby={labelId} gap="2">
      <Text id={labelId} fontWeight="medium">
        {label}
      </Text>
      <Wrap gap="2">
        {options.map(({ value, name }) => {
          const isChosen = chosen.includes(value)
          return (
            <Button
              key={value}
              variant={isChosen ? 'solid' : 'outline'}
              size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
              rounded="full"
              px="4"
              aria-pressed={isChosen}
              onClick={() =>
                onChange(
                  isChosen
                    ? chosen.filter((item) => item !== value)
                    : [...chosen, value],
                )
              }
            >
              {t('filter.option', { name, count: count(value) })}
            </Button>
          )
        })}
      </Wrap>
    </Stack>
  )
}
