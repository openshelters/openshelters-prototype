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

/** The kinds of tasks with a name in every language: the text `task.type.<name>`. */
export type TaskType =
  'cleaning' | 'dishes' | 'feeding' | 'laundry' | 'medication' | 'play' | 'walk'

export const taskResultTypes = ['done', 'notNeeded', 'cannotBeDone'] as const
export type TaskResultType = (typeof taskResultTypes)[number]

export type TaskResult = {
  type: TaskResultType
  /** The text that a person typed. It can be empty, but not for `cannotBeDone`. */
  comment: string
  /** The person who recorded it. This can be another person than `takenBy`. */
  author: Person
}

/** The server adds the author: it is the person who sends the result. */
export type NewTaskResult = Omit<TaskResult, 'author'>

/** A task of the shelter for today. It is about one animal or about no animal. */
export type Task = {
  id: string
  type: TaskType
  /** The date and time when it must be done, in the ISO format. */
  dueAt: string
  /** Must not be late, for example a medicine: src/pages/taskAlerts.ts. */
  isImportant: boolean
  /** A place in the shelter, as the staff typed it. */
  place: string
  /** What is important to know, as the staff typed it. It can be empty. */
  instructions: string
  animal: Animal | null
  /** Volunteers can do it too. It is always false for a medication task. */
  isForVolunteers: boolean
  /** null: the task is free. The person stays here after the task is finished. */
  takenBy: Person | null
  /** null: nobody has recorded a result yet. */
  result: TaskResult | null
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
