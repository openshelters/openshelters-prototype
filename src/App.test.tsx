import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from '@/App'

test('shows the name of the app', () => {
  render(
    <ChakraProvider value={defaultSystem}>
      <App />
    </ChakraProvider>,
  )

  expect(
    screen.getByRole('heading', { name: 'OpenShelters' }),
  ).toBeInTheDocument()
})
