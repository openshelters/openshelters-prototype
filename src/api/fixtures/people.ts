import type { Person, TaskType } from '@/api/types'

const person = (id: string, name: string): Person => ({
  id,
  name,
  email: `${id}@example.org`,
})

export const people = {
  alexandra: person('alexandra', 'Alexandra Papadopoulos'),
  anna: person('anna', 'Anna Smith'),
  daniel: person('daniel', 'Daniel Reyes'),
  james: person('james', 'James Miller'),
  maria: person('maria', 'Maria Garcia'),
  olha: person('olha', 'Olha Kovalenko'),
  omar: person('omar', 'Omar Haddad'),
  tom: person('tom', 'Tom Baker'),
}

/** The person who uses the app, in every role: the author of every new note. */
export const currentUser = people.james

/** The tasks that the current user chose to do as a volunteer: no laundry. */
export const chosenTaskTypes: TaskType[] = [
  'cleaning',
  'dishes',
  'feeding',
  'play',
  'walk',
]
