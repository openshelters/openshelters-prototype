import type { Person } from '@/api/types'

const person = (id: string, name: string): Person => ({
  id,
  name,
  email: `${id}@example.org`,
})

export const people = {
  anna: person('anna', 'Anna Smith'),
  james: person('james', 'James Miller'),
  maria: person('maria', 'Maria Garcia'),
  olha: person('olha', 'Olha Kovalenko'),
  omar: person('omar', 'Omar Haddad'),
}

/** The person who uses the app: the author of every new note. */
export const currentUser = people.james
