import type { Animal, AnimalStatus, Species } from '@/api/types'

/** The chosen values of each group. An empty group shows all animals. */
export type AnimalFilters = {
  status: AnimalStatus[]
  species: Species[]
  /** The ids of the branches. */
  branch: string[]
}

export const noFilters: AnimalFilters = { status: [], species: [], branch: [] }

const isIn = <Value>(chosen: Value[], value: Value) =>
  chosen.length === 0 || chosen.includes(value)

/** The animals that match the search text and every group of filters. */
export function findAnimals(
  animals: Animal[],
  search: string,
  { status, species, branch }: AnimalFilters,
) {
  const text = search.trim().toLowerCase()
  return animals.filter(
    (animal) =>
      [animal.name, animal.cage ?? ''].some((value) =>
        value.toLowerCase().includes(text),
      ) &&
      isIn(status, animal.status) &&
      isIn(species, animal.species) &&
      isIn(branch, animal.branch.id),
  )
}
