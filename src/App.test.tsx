import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from '@/App'
import { AppThemeProvider } from '@/theme/AppThemeProvider'

test('opens the start page of a new visitor: the home screen of the staff', async () => {
  render(
    <AppThemeProvider>
      <App />
    </AppThemeProvider>,
  )

  expect(
    await screen.findByRole('heading', { name: /^Good .+James/ }),
  ).toBeInTheDocument()
})
