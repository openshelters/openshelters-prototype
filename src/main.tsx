import '@fontsource-variable/inter'
import '@fontsource/noto-sans-arabic/arabic-400.css'
import '@fontsource/noto-sans-arabic/arabic-500.css'
import '@fontsource/noto-sans-arabic/arabic-600.css'
import '@fontsource/noto-sans-arabic/arabic-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/App'
import { startAutoUpdate } from '@/autoUpdate'
import '@/i18n'
import { ComponentLocaleProvider } from '@/i18n/ComponentLocaleProvider'
import { AppThemeProvider } from '@/theme/AppThemeProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppThemeProvider>
      <ComponentLocaleProvider>
        <App />
      </ComponentLocaleProvider>
    </AppThemeProvider>
  </StrictMode>,
)

startAutoUpdate()
