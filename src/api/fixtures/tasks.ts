import { animals } from '@/api/fixtures/animals'
import { currentUser, people } from '@/api/fixtures/people'
import type { Task } from '@/api/types'

const animal = (id: string) => animals.find((item) => item.id === id) ?? null

/**
 * The tasks of the shelter for today, in the order of their time. The times are
 * counted from now, so that every demo has an overdue task, an urgent task, a
 * late task and tasks for later.
 */
export function createTasks(): Task[] {
  const quarter = 15 * 60_000
  const now = Math.floor(Date.now() / quarter) * quarter
  // For the reminder and the urgent task of the demo: 10 to 15 minutes from now.
  const soon = new Date(
    (Math.floor(Date.now() / (5 * 60_000)) + 3) * 5 * 60_000,
  ).toISOString()
  const inMinutes = (minutes: number) =>
    new Date(now + minutes * 60_000).toISOString()

  return [
    {
      id: 'feed-bella',
      type: 'feeding',
      dueAt: inMinutes(-150),
      isImportant: false,
      place: 'Dog wing',
      instructions: 'One bowl of dry food and fresh water.',
      articleIds: [],
      animal: animal('bella'),
      isForVolunteers: true,
      takenBy: currentUser,
      result: { type: 'done', comment: '', author: currentUser },
    },
    {
      id: 'dishes',
      type: 'dishes',
      dueAt: inMinutes(-90),
      isImportant: false,
      place: 'Kitchen',
      instructions: '',
      articleIds: [],
      animal: null,
      isForVolunteers: true,
      takenBy: currentUser,
      result: {
        type: 'notNeeded',
        comment: 'There are no dirty bowls.',
        author: currentUser,
      },
    },
    {
      id: 'walk-max',
      type: 'walk',
      dueAt: inMinutes(-45),
      isImportant: false,
      place: 'Park behind the shelter',
      instructions: '30 minutes. Do not let him eat anything outside.',
      articleIds: ['pull', 'harness'],
      animal: animal('max'),
      isForVolunteers: true,
      takenBy: currentUser,
      result: null,
    },
    {
      id: 'medicine-max',
      type: 'medication',
      dueAt: inMinutes(-30),
      isImportant: true,
      place: 'Dog wing',
      instructions:
        'One tablet from the box with his name. Never hide it in chicken.',
      articleIds: [],
      animal: animal('max'),
      isForVolunteers: false,
      takenBy: people.omar,
      result: null,
    },
    {
      id: 'clean-rocky',
      type: 'cleaning',
      dueAt: inMinutes(15),
      isImportant: false,
      place: 'Dog wing',
      instructions:
        'Clean only the floor in front of the cage. Do not open it.',
      articleIds: [],
      animal: animal('rocky'),
      isForVolunteers: true,
      takenBy: null,
      result: null,
    },
    {
      id: 'medicine-daisy',
      type: 'medication',
      dueAt: soon,
      isImportant: true,
      place: 'Dog wing',
      instructions: 'One tablet from the box with her name, before food.',
      articleIds: [],
      animal: animal('daisy'),
      isForVolunteers: false,
      takenBy: null,
      result: null,
    },
    {
      id: 'feed-max',
      type: 'feeding',
      dueAt: inMinutes(45),
      isImportant: false,
      place: 'Dog wing',
      instructions: 'Only the food from the box with his name.',
      articleIds: [],
      animal: animal('max'),
      isForVolunteers: true,
      takenBy: people.tom,
      result: null,
    },
    {
      id: 'feed-milo',
      type: 'feeding',
      dueAt: inMinutes(60),
      isImportant: false,
      place: 'Cat room',
      instructions: 'Wear thick gloves. Fill the water bowl too.',
      articleIds: ['feed-bites'],
      animal: animal('milo'),
      isForVolunteers: false,
      takenBy: currentUser,
      result: null,
    },
    {
      id: 'laundry',
      type: 'laundry',
      dueAt: inMinutes(75),
      isImportant: false,
      place: 'Laundry room',
      instructions: 'Blankets and towels from the dog wing.',
      articleIds: ['laundry'],
      animal: null,
      isForVolunteers: true,
      takenBy: null,
      result: null,
    },
    {
      id: 'play-bella',
      type: 'play',
      dueAt: inMinutes(105),
      isImportant: false,
      place: 'Yard',
      instructions: '',
      articleIds: ['play-dog'],
      animal: animal('bella'),
      isForVolunteers: true,
      takenBy: null,
      result: null,
    },
    {
      id: 'clean-bim',
      type: 'cleaning',
      dueAt: inMinutes(120),
      isImportant: false,
      place: 'Quarantine room',
      instructions:
        'Clean his cage after all other cages. Wear gloves, and wash your hands after that.',
      articleIds: ['quarantine'],
      animal: animal('bim'),
      isForVolunteers: false,
      takenBy: currentUser,
      result: null,
    },
    {
      id: 'feed-bim',
      type: 'feeding',
      dueAt: inMinutes(135),
      isImportant: false,
      place: 'Quarantine room',
      instructions:
        'Feed him after all other animals. Wear gloves, and wash your hands after that.',
      articleIds: [],
      animal: animal('bim'),
      isForVolunteers: false,
      takenBy: null,
      result: null,
    },
  ]
}
