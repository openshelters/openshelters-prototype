import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { i18n } from '@/i18n'
import { LanguageSelect } from '@/i18n/LanguageSelect'
import { loadLanguage } from '@/i18n/languages'

// The invisible direction marks LRI…PDI: a number goes from left to right.
const isolated = (value: string) => `\u2066${value}\u2069`

beforeEach(async () => {
  await i18n.changeLanguage('en')
})

test.each([
  ['zero', 0, 'لا توجد جرعات متأخرة'],
  ['one', 1, 'جرعة واحدة متأخرة'],
  ['two', 2, 'جرعتان متأخرتان'],
  ['few', 3, `${isolated('3')} جرعات متأخرة`],
  ['many', 11, `${isolated('11')} جرعة متأخرة`],
  ['other', 100, `${isolated('100')} جرعة متأخرة`],
])('uses the Arabic plural form "%s" for %i', async (_form, count, text) => {
  await i18n.changeLanguage('ar')
  expect(i18n.t('medication.overdueDoses', { count })).toBe(text)
})

test('uses Latin digits in Arabic', async () => {
  await i18n.changeLanguage('ar')
  expect(i18n.t('medication.overdueDoses', { count: 1500 })).toContain('1,500')
})

test('the language selector changes and saves the language', async () => {
  render(
    <ChakraProvider value={defaultSystem}>
      <LanguageSelect />
    </ChakraProvider>,
  )
  const select = screen.getByRole('combobox', { name: 'Language' })
  expect(
    screen.getAllByRole('option').map((option) => option.textContent),
  ).toEqual(['English', 'Українська', 'العربية', 'Pseudo (testing)'])

  await userEvent.selectOptions(select, 'العربية')

  expect(screen.getByRole('combobox', { name: 'اللغة' })).toBe(select)
  expect(document.documentElement).toHaveAttribute('lang', 'ar')
  expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  expect(loadLanguage()).toBe('ar')

  await userEvent.selectOptions(select, 'Pseudo (testing)')

  expect(select).toHaveAccessibleName(/^\[Ļåñĝüåĝé .+\]$/)
  expect(document.documentElement).toHaveAttribute('dir', 'ltr')
})
