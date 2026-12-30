import { animals } from '@/api/fixtures/animals'
import type { Task } from '@/api/types'

const animal = (id: string) => animals.find((item) => item.id === id) ?? null

/**
 * The tasks of the current user for today, in the order of their time. The times
 * are counted from now, so that every demo has one overdue task and tasks for
 * later.
 */
export function createTasks(): Task[] {
  const quarter = 15 * 60_000
  const now = Math.floor(Date.now() / quarter) * quarter
  const inMinutes = (minutes: number) =>
    new Date(now + minutes * 60_000).toISOString()

  return [
    {
      id: 'feed-bella',
      type: 'feeding',
      dueAt: inMinutes(-150),
      place: 'Dog wing',
      instructions: 'One bowl of dry food and fresh water.',
      animal: animal('bella'),
      result: { type: 'done', comment: '' },
    },
    {
      id: 'dishes',
      type: 'dishes',
      dueAt: inMinutes(-90),
      place: 'Kitchen',
      instructions: '',
      animal: null,
      result: { type: 'notNeeded', comment: 'Maria has already washed them.' },
    },
    {
      id: 'walk-max',
      type: 'walk',
      dueAt: inMinutes(-45),
      place: 'Park behind the shelter',
      instructions: '30 minutes. Do not let him eat anything outside.',
      animal: animal('max'),
      result: null,
    },
    {
      id: 'clean-rocky',
      type: 'cleaning',
      dueAt: inMinutes(15),
      place: 'Dog wing',
      instructions:
        'Clean only the floor in front of the cage. Do not open it.',
      animal: animal('rocky'),
      result: null,
    },
    {
      id: 'feed-max',
      type: 'feeding',
      dueAt: inMinutes(45),
      place: 'Dog wing',
      instructions: 'Only the food from the box with his name.',
      animal: animal('max'),
      result: null,
    },
    {
      id: 'laundry',
      type: 'laundry',
      dueAt: inMinutes(75),
      place: 'Laundry room',
      instructions: 'Blankets and towels from the dog wing.',
      animal: null,
      result: null,
    },
    {
      id: 'play-bella',
      type: 'play',
      dueAt: inMinutes(105),
      place: 'Yard',
      instructions: '',
      animal: animal('bella'),
      result: null,
    },
    {
      id: 'feed-bim',
      type: 'feeding',
      dueAt: inMinutes(135),
      place: 'Quarantine room',
      instructions:
        'Feed him after all other animals. Wear gloves, and wash your hands after that.',
      animal: animal('bim'),
      result: null,
    },
  ]
}
