import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from '@/App'
import { AppThemeProvider } from '@/theme/AppThemeProvider'

test('shows the name of the app', () => {
  render(
    <AppThemeProvider>
      <App />
    </AppThemeProvider>,
  )

  expect(
    screen.getByRole('heading', { name: 'OpenShelters' }),
  ).toBeInTheDocument()
})
