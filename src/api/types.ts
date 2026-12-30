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

/** The allergens with a name in every language: the text `allergen.<name>`. */
export type Allergen =
  | 'beef'
  | 'chicken'
  | 'corn'
  | 'dairy'
  | 'egg'
  | 'fish'
  | 'insectStings'
  | 'lamb'
  | 'pork'
  | 'soy'
  | 'wheat'

/** What can harm the animal or people. Shown by SafetyWarnings.tsx. */
export type SafetyWarning =
  | { type: 'bites' }
  | { type: 'allergy'; allergen: Allergen }
  /** Not in the list, for example a drug: `name` stays as a person typed it. */
  | { type: 'allergy'; allergen: 'other'; name: string }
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
  /** Answers questions about the animal, also after an adoption. */
  responsible: Person
}

/** What happened to an animal. A note is the only event with a typed text. */
export type HistoryEvent = {
  id: string
  /** Date and time in the ISO format. */
  createdAt: string
  author: Person
} & (
  | { type: 'note'; text: string }
  | { type: 'arrived' }
  | { type: 'moved'; cage: string }
  | { type: 'wentToFoster'; foster: Person }
  | { type: 'adopted' }
)
