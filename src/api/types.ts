// The data of the API. Dates and texts are as they come from the server: the
// screens format and translate them.

export type Branch = {
  id: string
  name: string
}

export type Person = {
  id: string
  name: string
  email: string
}

/** What can harm the animal or people. Shown by SafetyWarnings.tsx. */
export type SafetyWarning =
  | { type: 'bites' }
  | { type: 'allergy'; allergen: string }
  | { type: 'quarantine' }

export const animalStatuses = ['inShelter', 'inFoster', 'adopted'] as const
export type AnimalStatus = (typeof animalStatuses)[number]

export const speciesList = ['dog', 'cat', 'rabbit'] as const
export type Species = (typeof speciesList)[number]

export type Animal = {
  id: string
  name: string
  species: Species
  status: AnimalStatus
  branch: Branch
  /** Only for an animal in the shelter. */
  cage: string | null
  /** Only for an animal in foster care: the person who takes care of it. */
  foster: Person | null
  /** The address of the photo. A new animal can have none. */
  photo: string | null
  warnings: SafetyWarning[]
}
