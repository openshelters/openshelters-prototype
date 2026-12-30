import { mainShelter, riverside } from '@/api/fixtures/branches'
import { people } from '@/api/fixtures/people'
import bella from '@/api/fixtures/photos/bella.webp'
import daisy from '@/api/fixtures/photos/daisy.webp'
import domino from '@/api/fixtures/photos/domino.webp'
import kiwi from '@/api/fixtures/photos/kiwi.webp'
import luna from '@/api/fixtures/photos/luna.webp'
import max from '@/api/fixtures/photos/max.webp'
import milo from '@/api/fixtures/photos/milo.webp'
import rocky from '@/api/fixtures/photos/rocky.webp'
import sharik from '@/api/fixtures/photos/sharik.webp'
import simba from '@/api/fixtures/photos/simba.webp'
import zlata from '@/api/fixtures/photos/zlata.webp'
import type { Animal, Branch } from '@/api/types'

const inShelter = (branch: Branch, cage: string) => ({
  status: 'inShelter' as const,
  branch,
  cage,
  foster: null,
})

/** The animals of the fictional shelter, in the order of their names. */
export const animals: Animal[] = [
  {
    id: 'bella',
    name: 'Bella',
    species: 'dog',
    ...inShelter(mainShelter, 'A1'),
    photo: bella,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'bim',
    name: 'Bim',
    species: 'dog',
    ...inShelter(mainShelter, 'Q1'),
    // It has just arrived.
    photo: null,
    warnings: [{ type: 'quarantine' }],
    responsible: people.omar,
  },
  {
    id: 'daisy',
    name: 'Daisy',
    species: 'dog',
    ...inShelter(mainShelter, 'A5'),
    photo: daisy,
    warnings: [{ type: 'allergy', allergen: 'other', name: 'Amoxicillin' }],
    responsible: people.omar,
  },
  {
    id: 'domino',
    name: 'Domino',
    species: 'cat',
    ...inShelter(riverside, 'C1'),
    photo: domino,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    species: 'rabbit',
    ...inShelter(riverside, 'R1'),
    photo: kiwi,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'luna',
    name: 'Luna',
    species: 'cat',
    status: 'inFoster',
    branch: riverside,
    cage: null,
    foster: people.anna,
    photo: luna,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'max',
    name: 'Max',
    species: 'dog',
    ...inShelter(mainShelter, 'A3'),
    photo: max,
    warnings: [{ type: 'allergy', allergen: 'chicken' }],
    responsible: people.omar,
  },
  {
    id: 'milo',
    name: 'Milo',
    species: 'cat',
    ...inShelter(riverside, 'C4'),
    photo: milo,
    warnings: [{ type: 'bites' }],
    responsible: people.omar,
  },
  {
    id: 'rocky',
    name: 'Rocky',
    species: 'dog',
    ...inShelter(mainShelter, 'A7'),
    photo: rocky,
    warnings: [{ type: 'bites' }, { type: 'allergy', allergen: 'beef' }],
    responsible: people.omar,
  },
  {
    id: 'sharik',
    name: 'Sharik',
    species: 'dog',
    ...inShelter(riverside, 'B2'),
    photo: sharik,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'simba',
    name: 'Simba',
    species: 'cat',
    status: 'adopted',
    branch: mainShelter,
    cage: null,
    foster: null,
    photo: simba,
    warnings: [],
    responsible: people.maria,
  },
  {
    id: 'zlata',
    name: 'Zlata',
    species: 'cat',
    status: 'inFoster',
    branch: mainShelter,
    cage: null,
    foster: people.olha,
    photo: zlata,
    warnings: [],
    responsible: people.omar,
  },
]
