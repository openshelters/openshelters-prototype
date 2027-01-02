import { animals } from '@/api/fixtures/animals'
import { daysAgo } from '@/api/fixtures/history'
import { currentUser, people } from '@/api/fixtures/people'
import type { BoardNote } from '@/api/types'

const { alexandra, anna, daniel, maria, olha, omar, tom } = people

const animal = (id: string) => animals.find((item) => item.id === id) ?? null

/** The end of the day, this number of days from today. */
const endOfDay = (days: number) => daysAgo(-days, '23:59')

/** The days until the next Sunday (0) ... Saturday (6), from tomorrow. */
const daysUntil = (weekday: number) =>
  ((weekday - new Date().getDay() + 6) % 7) + 1

/**
 * The notes of the board, the newest first. The dates are counted from today, and
 * the last visit of the user was yesterday evening.
 */
export function createBoardNotes(): BoardNote[] {
  // The note that most people write. One from yesterday disappears tonight.
  const normalNote = {
    animal: null,
    isImportant: false,
    showUntil: endOfDay(0),
    audience: ['staff', 'managers', 'veterinarians'],
    readBy: [],
    isNew: false,
  } satisfies Partial<BoardNote>
  const forVolunteersToo = [...normalNote.audience, 'volunteers' as const]
  return [
    {
      ...normalNote,
      id: 'note-water',
      text: 'No water today from 2:00 PM to 4:00 PM. Fill all water bowls before that.',
      isImportant: true,
      // The default: until the end of the next day.
      showUntil: endOfDay(1),
      audience: forVolunteersToo,
      createdAt: new Date(Date.now() - 40 * 60_000).toISOString(),
      author: daniel,
      readBy: [omar, olha, tom],
      isNew: true,
    },
    {
      ...normalNote,
      id: 'note-milo-water',
      animal: animal('milo'),
      text: 'He stayed in his box all evening. Please check his water.',
      createdAt: daysAgo(1, '21:30'),
      author: olha,
      isNew: true,
    },
    {
      ...normalNote,
      id: 'note-laundry',
      text: 'The washing machine does not work. The repair is on Monday.',
      showUntil: endOfDay(daysUntil(1)),
      audience: forVolunteersToo,
      createdAt: daysAgo(1, '21:05'),
      author: daniel,
      isNew: true,
    },
    {
      ...normalNote,
      id: 'note-max',
      animal: animal('max'),
      text: 'He pulls hard on the leash. Walk him with two people.',
      isImportant: true,
      showUntil: endOfDay(6),
      audience: forVolunteersToo,
      createdAt: daysAgo(1, '20:40'),
      author: olha,
      readBy: [omar, maria, anna, tom, alexandra, currentUser],
    },
    {
      ...normalNote,
      id: 'note-bella',
      animal: animal('bella'),
      text: 'She likes the new puzzle bowl. It is on the shelf in the kitchen.',
      audience: forVolunteersToo,
      createdAt: daysAgo(1, '16:10'),
      author: alexandra,
    },
    {
      ...normalNote,
      id: 'note-milo-food',
      animal: animal('milo'),
      text: 'He eats more when the food is warm.',
      showUntil: endOfDay(5),
      createdAt: daysAgo(2, '18:30'),
      author: maria,
    },
    {
      ...normalNote,
      id: 'note-rocky',
      animal: animal('rocky'),
      text: 'He is calm when a blanket covers the cage door. Do this before you clean.',
      showUntil: endOfDay(5),
      createdAt: daysAgo(2, '12:15'),
      author: currentUser,
    },
    {
      ...normalNote,
      id: 'note-daisy',
      animal: animal('daisy'),
      text: 'She hides the pill in her mouth. Check that she swallowed it.',
      showUntil: endOfDay(4),
      createdAt: daysAgo(3, '19:45'),
      author: maria,
    },
    {
      ...normalNote,
      id: 'note-food',
      text: 'New dog food is on the lower shelf in the storage room. Please use the old bags first.',
      showUntil: endOfDay(4),
      audience: forVolunteersToo,
      createdAt: daysAgo(3, '11:20'),
      author: alexandra,
    },
    {
      ...normalNote,
      id: 'note-school',
      text: 'A school group visits on Saturday at 11:00 AM. Keep the main hall free.',
      showUntil: endOfDay(daysUntil(6)),
      audience: forVolunteersToo,
      createdAt: daysAgo(4, '15:00'),
      author: currentUser,
    },
    // The past notes.
    {
      ...normalNote,
      id: 'note-heating',
      text: 'The heating in the cat room does not work. Give every cat one more blanket.',
      isImportant: true,
      showUntil: endOfDay(-2),
      audience: forVolunteersToo,
      createdAt: daysAgo(5, '08:50'),
      author: omar,
      readBy: [olha, maria, anna, currentUser],
    },
    {
      ...normalNote,
      id: 'note-sharik',
      animal: animal('sharik'),
      text: 'He ran a lot in the yard today. Let him rest this evening.',
      showUntil: endOfDay(-5),
      audience: forVolunteersToo,
      createdAt: daysAgo(6, '17:25'),
      author: anna,
    },
    {
      ...normalNote,
      id: 'note-towels',
      text: 'We have only a few clean towels. Use paper for small spots on the floor.',
      showUntil: endOfDay(-4),
      createdAt: daysAgo(8, '10:05'),
      author: currentUser,
    },
  ]
}
