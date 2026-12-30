import type { ReactNode } from 'react'
import { LocaleProvider } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { getLocale } from '@/i18n/languages'

/**
 * Tells the Chakra components the active language. They need it for the
 * direction of menus, sliders and arrow keys: `dir` on <html> changes only CSS.
 */
export function ComponentLocaleProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  return (
    <LocaleProvider locale={getLocale(i18n.language)}>
      {children}
    </LocaleProvider>
  )
}
