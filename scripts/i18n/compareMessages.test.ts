import { expect, test } from 'vitest'
import { compareMessages } from './compareMessages.ts'

const english = {
  greeting: 'Hello, {name}',
  doses: '{n, plural, one {# dose} other {# doses}}',
}

test('accepts a translation with other plural forms', () => {
  const ukrainian = {
    greeting: 'Вітаємо, {name}',
    doses: '{n, plural, one {# доза} few {# дози} many {# доз} other {# дози}}',
  }
  expect(compareMessages(english, ukrainian)).toEqual([])
})

test('finds missing and unknown keys', () => {
  const translation = { greeting: 'Вітаємо, {name}', dose: 'Доза' }
  expect(compareMessages(english, translation)).toEqual([
    '"doses" has no translation',
    '"dose" does not exist in English',
  ])
})

test('finds a changed placeholder', () => {
  const translation = { ...english, greeting: 'Вітаємо, {імʼя}' }
  expect(compareMessages(english, translation)).toEqual([
    expect.stringContaining('"greeting" has other placeholders'),
  ])
})

test('finds broken ICU syntax', () => {
  const translation = { ...english, greeting: 'Вітаємо, {name' }
  expect(compareMessages(english, translation)).toEqual([
    expect.stringContaining('"greeting" is not valid ICU'),
  ])
})
