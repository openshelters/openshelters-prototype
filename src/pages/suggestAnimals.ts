import type { Animal, Task } from '@/api/types'

/**
 * The animals that the user probably writes about: first those of the next tasks
 * of the user, then the other animals in the shelter.
 */
export function suggestAnimals(
  animals: Animal[],
  tasks: Task[],
  userId: string | undefined,
) {
  const taskAnimals = tasks
    .filter(({ takenBy, result }) => takenBy?.id === userId && !result)
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))
    .map(({ animal }) => animal?.id)
  const getOrder = ({ id }: Animal) => {
    const index = taskAnimals.indexOf(id)
    return index === -1 ? taskAnimals.length : index
  }
  return animals
    .filter(({ status }) => status === 'inShelter')
    .sort((a, b) => getOrder(a) - getOrder(b))
}
