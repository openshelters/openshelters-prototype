import { IntlMessageFormat } from 'intl-messageformat'
import { expect, test } from 'vitest'
import { isolateValues, pseudoLocalize, readXliff } from './messages.ts'

const xliff = (attributes: string, units: string) =>
  `<xliff xmlns="urn:oasis:names:tc:xliff:document:1.2" version="1.2">
    <file source-language="en" ${attributes} original="common">
      <body>${units}</body>
    </file>
  </xliff>`

test('reads English from the source and other languages from the target', async () => {
  const unit = `
    <trans-unit id="menu.food">
      <source>Food &amp; water</source>
      <target state="needs-review-translation">Їжа &amp; вода</target>
      <note>A menu item</note>
    </trans-unit>`

  const english = { 'menu.food': 'Food & water' }
  expect(await readXliff(xliff('', unit))).toEqual({
    language: 'en',
    sources: english,
    messages: english,
  })
  expect(await readXliff(xliff('target-language="uk"', unit))).toEqual({
    language: 'uk',
    sources: english,
    messages: { 'menu.food': 'Їжа & вода' },
  })
})

test('skips a text without a translation, so that the app shows English', async () => {
  const units = `
    <trans-unit id="a"><source>A</source></trans-unit>
    <trans-unit id="b"><source>B</source><target></target></trans-unit>`

  const { messages } = await readXliff(xliff('target-language="uk"', units))
  expect(messages).toEqual({})
})

test('isolates every value that is shown', () => {
  expect(isolateValues('Good morning, {name}')).toBe('Good morning, ⁨{name}⁩')
  expect(isolateValues('{day, date, short} {n, number}')).toBe(
    '⁨{day, date, short}⁩ ⁨{n, number}⁩',
  )
})

test('isolates values inside plural and select forms, but not the selectors', () => {
  expect(
    isolateValues('{n, plural, one {# dose} other {# doses for {name}}}'),
  ).toBe('{n,plural,one{⁨#⁩ dose} other{⁨#⁩ doses for ⁨{name}⁩}}')
  expect(isolateValues('{sex, select, male {He} other {They}}')).toBe(
    '{sex,select,male{He} other{They}}',
  )
})

test('makes the pseudo-locale longer and puts it in brackets', () => {
  expect(pseudoLocalize('Shy')).toBe('[Šĥý ļöŕéɱ]')
})

test.each([
  [5, 15],
  [10, 22],
  [20, 36],
  [50, 75],
  [100, 130],
])('makes %i characters %i characters long', (length, newLength) => {
  const brackets = 2
  expect(pseudoLocalize('a'.repeat(length))).toHaveLength(newLength + brackets)
})

test('changes only the text in the pseudo-locale', () => {
  const pseudo = pseudoLocalize(
    "<b>{name}</b> can't eat {n, plural, one {# meal} other {# meals}}",
  )
  // The same option as in i18next-icu.
  const message = new IntlMessageFormat(pseudo, 'en', {}, { ignoreTag: true })

  expect(message.format({ name: 'Max', n: 2 })).toMatch(
    /^\[<b>Max<\/b> çåñ'ţ éåţ 2 ɱéåļš .+\]$/,
  )
})
