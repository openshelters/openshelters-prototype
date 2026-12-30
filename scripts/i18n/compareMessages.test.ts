import { expect, test } from 'vitest'
import { compareMessages } from './compareMessages.ts'
import type { Messages } from './messages.ts'

const english = {
  greeting: 'Hello, {name}',
  doses: '{n, plural, one {# dose} other {# doses}}',
}
const ukrainian = {
  greeting: 'Вітаємо, {name}',
  doses: '{n, plural, one {# доза} few {# дози} many {# доз} other {# дози}}',
}

const compare = (messages: Messages, sources: Messages = english) =>
  compareMessages(english, { language: 'uk', sources, messages })

test('accepts a complete translation with its own plural forms', () => {
  expect(compare(ukrainian)).toEqual({ errors: [], toTranslate: [] })
})

test('lists a missing translation without an error', () => {
  expect(compare({ doses: ukrainian.doses })).toEqual({
    errors: [],
    toTranslate: ['"greeting" has no translation'],
  })
})

test('lists a translation of an old English text without an error', () => {
  const oldEnglish = { ...english, greeting: 'Hi, {name}' }
  expect(compare(ukrainian, oldEnglish)).toEqual({
    errors: [],
    toTranslate: ['"greeting" is outdated: the English text has changed'],
  })
})

test('finds a key that does not exist in English', () => {
  expect(compare({ ...ukrainian, dose: 'Доза' }).errors).toEqual([
    '"dose" does not exist in English',
  ])
})

test('finds a changed placeholder', () => {
  const messages = { ...ukrainian, greeting: 'Вітаємо, {імʼя}' }
  expect(compare(messages).errors).toEqual([
    expect.stringContaining('"greeting" has other placeholders'),
  ])
})

test('finds missing plural forms, also inside a select', () => {
  const plural = '{n, plural, one {# доза} other {# дози}}'
  expect(compare({ ...ukrainian, doses: plural }).errors).toEqual([
    '"doses" has no plural forms: few, many',
  ])

  const select = `{kind, select, pill {${plural}} other {}}`
  const { errors } = compareMessages(
    { doses: select },
    { language: 'uk', sources: { doses: select }, messages: { doses: select } },
  )
  expect(errors).toEqual(['"doses" has no plural forms: few, many'])
})

test('finds broken ICU syntax', () => {
  const messages = { ...ukrainian, greeting: 'Вітаємо, {name' }
  expect(compare(messages).errors).toEqual([
    expect.stringContaining('"greeting" is not valid ICU'),
  ])
})
