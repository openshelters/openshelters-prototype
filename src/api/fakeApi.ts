import { animals } from '@/api/fixtures/animals'
import { branches } from '@/api/fixtures/branches'
import type { Animal, Branch } from '@/api/types'

// Imitates the future Symfony API: every function is one request. At the freeze,
// real requests replace this file and the fixtures; the queries stay.

/** The time of a request on a normal connection: the loading state is visible. */
const responseTime = 400

/** Answers with a copy, as a server does: a screen cannot change the data. */
async function respond<Data>(data: Data): Promise<Data> {
  await new Promise((resolve) => setTimeout(resolve, responseTime))
  return structuredClone(data)
}

/** GET /animals */
export const getAnimals = (): Promise<Animal[]> => respond(animals)

/** GET /branches */
export const getBranches = (): Promise<Branch[]> => respond(branches)
