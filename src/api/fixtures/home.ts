import { animals } from '@/api/fixtures/animals'
import { daysAgo } from '@/api/fixtures/history'
import { people } from '@/api/fixtures/people'
import type { Animal, BoardNote, ShiftMember, WatchedAnimal } from '@/api/types'

// The data of the home screen of the staff.

function animal(id: string): Animal {
  const found = animals.find((item) => item.id === id)
  if (!found) throw new Error(`No animal "${id}"`)
  return found
}

/** The day of the week, so that the typed text agrees with the history. */
const weekday = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { weekday: 'long' })

/** The most important animal is first. */
export const watchedAnimals: WatchedAnimal[] = [
  {
    animal: animal('bim'),
    reason: 'new',
    text: 'Arrived yesterday. Waits for the first check.',
  },
  {
    animal: animal('max'),
    reason: 'didNotEat',
    text: 'Left all his food this morning.',
  },
  {
    animal: animal('milo'),
    reason: 'drinksLittle',
    text: 'Almost no water since yesterday.',
  },
  {
    animal: animal('daisy'),
    reason: 'newTreatment',
    text: 'New medicine, two times a day.',
  },
  {
    animal: animal('domino'),
    reason: 'lostWeight',
    weight: 3.9,
    previousWeight: 4.22,
    previousWeightAt: daysAgo(4, '10:00'),
  },
  {
    animal: animal('kiwi'),
    reason: 'new',
    text: `Arrived on ${weekday(daysAgo(2, '14:45'))}. Needs a quiet place.`,
  },
]

export const boardNotes: BoardNote[] = [
  {
    id: 'note-max',
    animal: animal('max'),
    text: 'He pulls hard on the leash. Walk him with two people.',
    createdAt: daysAgo(1, '20:40'),
    author: people.olha,
  },
  {
    id: 'note-laundry',
    animal: null,
    place: 'Laundry room',
    taskType: 'laundry',
    text: 'The washing machine does not work. The repair is on Monday.',
    createdAt: daysAgo(1, '21:05'),
    author: people.daniel,
  },
  {
    id: 'note-milo',
    animal: animal('milo'),
    text: 'He stayed in his box all evening. Please check his water.',
    createdAt: daysAgo(1, '21:30'),
    author: people.olha,
  },
]

/** Without the current user. The phone numbers are fictional. */
export const shift: ShiftMember[] = [
  {
    person: people.omar,
    role: 'staff',
    place: 'Dog wing',
    phone: '+1 212 555 0142',
  },
  {
    person: people.maria,
    role: 'veterinarian',
    place: 'Medical room',
    phone: '+1 212 555 0143',
  },
  { person: people.anna, role: 'volunteer', place: 'Dog wing', phone: null },
  {
    person: people.alexandra,
    role: 'volunteer',
    place: 'Cat room',
    phone: null,
  },
  { person: people.tom, role: 'volunteer', place: 'Kitchen', phone: null },
]
