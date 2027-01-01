import { currentUser, people } from '@/api/fixtures/people'
import type { HistoryEvent } from '@/api/types'

const { anna, maria, olha, omar } = people

/** Counted from today, so that the history never looks old. */
export function daysAgo(days: number, time: string) {
  const date = new Date()
  const [hours, minutes] = time.split(':').map(Number)
  date.setDate(date.getDate() - days)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

/** The history of each animal by its id. The newest event is first. */
export const history: Record<string, HistoryEvent[]> = {
  bella: [
    {
      id: 'bella-2',
      type: 'note',
      text: 'Walks well on a leash. Likes other dogs.',
      createdAt: daysAgo(3, '16:20'),
      author: currentUser,
    },
    {
      id: 'bella-1',
      type: 'arrived',
      createdAt: daysAgo(24, '11:05'),
      author: maria,
    },
  ],
  bim: [
    {
      id: 'bim-1',
      type: 'arrived',
      createdAt: daysAgo(1, '17:40'),
      author: omar,
    },
  ],
  daisy: [
    {
      id: 'daisy-2',
      type: 'note',
      text: 'Red skin and swelling after Amoxicillin. The veterinarian stopped it.',
      createdAt: daysAgo(12, '09:15'),
      author: omar,
    },
    {
      id: 'daisy-1',
      type: 'arrived',
      createdAt: daysAgo(40, '13:30'),
      author: omar,
    },
  ],
  domino: [
    {
      id: 'domino-1',
      type: 'arrived',
      createdAt: daysAgo(15, '10:10'),
      author: maria,
    },
  ],
  kiwi: [
    {
      id: 'kiwi-1',
      type: 'arrived',
      createdAt: daysAgo(2, '14:45'),
      author: maria,
    },
  ],
  luna: [
    {
      id: 'luna-3',
      type: 'note',
      text: 'Eats well and sleeps on the sofa.',
      createdAt: daysAgo(2, '19:30'),
      author: anna,
    },
    {
      id: 'luna-2',
      type: 'wentToFoster',
      foster: anna,
      createdAt: daysAgo(18, '12:00'),
      author: maria,
    },
    {
      id: 'luna-1',
      type: 'arrived',
      createdAt: daysAgo(31, '15:25'),
      author: maria,
    },
  ],
  max: [
    {
      id: 'max-4',
      type: 'note',
      text: 'Ate all his food. Pulls on the leash for the first minutes, then walks calmly.',
      createdAt: daysAgo(1, '18:10'),
      author: currentUser,
    },
    {
      id: 'max-3',
      type: 'note',
      text: 'Itchy skin after food with chicken. Now he gets only food without chicken.',
      createdAt: daysAgo(20, '09:40'),
      author: omar,
    },
    {
      id: 'max-2',
      type: 'moved',
      cage: 'A3',
      createdAt: daysAgo(49, '10:30'),
      author: omar,
    },
    {
      id: 'max-1',
      type: 'arrived',
      createdAt: daysAgo(63, '16:05'),
      author: maria,
    },
  ],
  milo: [
    {
      id: 'milo-2',
      type: 'note',
      text: 'Bites when someone touches his back. Use thick gloves.',
      createdAt: daysAgo(6, '08:50'),
      author: omar,
    },
    {
      id: 'milo-1',
      type: 'arrived',
      createdAt: daysAgo(8, '12:35'),
      author: maria,
    },
  ],
  rocky: [
    {
      id: 'rocky-3',
      type: 'moved',
      cage: 'A7',
      createdAt: daysAgo(5, '18:30'),
      author: omar,
    },
    {
      id: 'rocky-2',
      type: 'note',
      text: 'Bit a volunteer during feeding. Only staff go into the cage.',
      createdAt: daysAgo(5, '18:00'),
      author: omar,
    },
    {
      id: 'rocky-1',
      type: 'arrived',
      createdAt: daysAgo(35, '11:20'),
      author: omar,
    },
  ],
  sharik: [
    {
      id: 'sharik-1',
      type: 'arrived',
      createdAt: daysAgo(70, '09:55'),
      author: maria,
    },
  ],
  simba: [
    {
      id: 'simba-2',
      type: 'adopted',
      createdAt: daysAgo(4, '15:00'),
      author: maria,
    },
    {
      id: 'simba-1',
      type: 'arrived',
      createdAt: daysAgo(52, '10:40'),
      author: maria,
    },
  ],
  zlata: [
    {
      id: 'zlata-2',
      type: 'wentToFoster',
      foster: olha,
      createdAt: daysAgo(7, '17:15'),
      author: omar,
    },
    {
      id: 'zlata-1',
      type: 'arrived',
      createdAt: daysAgo(21, '13:10'),
      author: maria,
    },
  ],
}
