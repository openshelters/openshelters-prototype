import { beforeEach, expect, test } from 'vitest'
import { i18n } from '@/i18n'
import { createFormat, isolateNumeric } from '@/i18n/format'

const day = new Date(2026, 11, 30, 14, 30)

// The invisible direction marks: LRI…PDI and FSI…PDI.
const leftToRight = (value: string) => `\u2066${value}\u2069`
const isolated = (value: string) => `\u2068${value}\u2069`

// Texts only for these tests, with the marks that the build puts around values.
i18n.addResources('ar', 'common', {
  greeting: `مرحبًا، ${isolated('{name}')}!`,
  vaccination: `التطعيم التالي لـ ${isolated('{name}')} في ${isolated('{day, date, ::yMd}')}.`,
})

beforeEach(async () => {
  await i18n.changeLanguage('en')
})

test.each([
  ['en', '1,234.5', 'Dec 30, 2026', '2:30 PM'],
  ['uk', '1 234,5', '30 груд. 2026 р.', '14:30'],
  ['ar', '1,234.5', '30/12/2026', '2:30 م'],
  ['en-XA', '1,234.5', 'Dec 30, 2026', '2:30 PM'],
])('formats values in %s', (language, number, date, time) => {
  const format = createFormat(language)
  // `Intl` uses special spaces, and the direction marks have their own tests.
  const plain = (text: string) =>
    text.replace(/\s/g, ' ').replace(/[\u2066\u2069]/g, '')

  expect(plain(format.formatNumber(1234.5))).toBe(number)
  expect(plain(format.formatDate(day))).toBe(date)
  expect(plain(format.formatTime(day))).toBe(time)
})

test.each([
  ['en', '8.6 lb'],
  ['uk', '3,9 кг'],
  ['ar', '3.9 كغم'],
])('formats a weight in the unit of the region in %s', (language, weight) => {
  const text = createFormat(language).formatWeight(3.9)
  expect(text.replace(/\s/g, ' ')).toBe(weight)
})

test('keeps numeric values in the left-to-right order in Arabic', () => {
  const { formatNumber, formatDate } = createFormat('ar')
  expect(formatDate(day)).toBe(leftToRight('30/12/2026'))
  expect(formatDate(day, { month: 'numeric', year: 'numeric' })).toBe(
    leftToRight('12/2026'),
  )
  expect(formatNumber(-5)).toBe(leftToRight('-5'))
})

test.each(['6 / 9', '1:32', '3–5', '50%'])('isolates "%s"', (text) => {
  expect(isolateNumeric(text)).toBe(leftToRight(text))
})

test.each(['Max', 'A-12', '30 ديسمبر 2026', '2:30 م', '—', ''])(
  'does not change "%s"',
  (text) => {
    expect(isolateNumeric(text)).toBe(text)
  },
)

test('isolates a numeric date and a name in an Arabic sentence', async () => {
  await i18n.changeLanguage('ar')
  const text = i18n.t('vaccination', { name: 'Max', day })
  expect(text).toContain(isolated('Max'))
  expect(text).toContain(leftToRight('30/12/2026'))
})

test('isolates a numeric text that is a value of a string', async () => {
  await i18n.changeLanguage('ar')
  const text = i18n.t('greeting', { name: '6 / 9' })
  expect(text).toContain(leftToRight('6 / 9'))
})

test.each([
  ['en', ', '],
  ['uk', ' і '],
  ['ar', ' و'],
])('joins and isolates the items of a list in %s', (language, separator) => {
  expect(createFormat(language).formatList(['Dog', 'Main shelter'])).toBe(
    isolated('Dog') + separator + isolated('Main shelter'),
  )
})
