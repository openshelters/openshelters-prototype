import { useState } from 'react'
import { Button, Heading, Stack, Text } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Sheet } from '@/components/Sheet'
import { showToast } from '@/components/toast'
import { useSheet } from '@/components/useSheet'
import { ListDetail } from '@/shell/ListDetail'

const buttonStyle = {
  variant: 'outline',
  size: { base: 'lg', md: 'md', _pointerCoarse: 'lg' },
  height: 'auto',
  py: '2',
  whiteSpace: 'normal',
} as const

/**
 * Temporary: shows the parts of the shell before the real screens exist.
 * docs/milestone-1.md → Pull request 2; task 13 removes it.
 */
export function ExamplesPage() {
  const { t } = useTranslation()
  const sheet = useSheet('full')
  const [count, setCount] = useState(0)
  const [hasError, setHasError] = useState(false)

  if (hasError) throw new Error('The error of the examples page')

  const addOne = () => {
    setCount((current) => current + 1)
    showToast(t('example.added'), () => setCount((current) => current - 1))
  }

  return (
    <ListDetail>
      <Stack gap="4" p="4" maxW="lg">
        <Heading as="h1" size="2xl">
          {t('example.title')}
        </Heading>
        <Text color="fg.muted">{t('example.description')}</Text>
        <Button asChild {...buttonStyle}>
          <Link to="/examples/nested">{t('example.openNested')}</Link>
        </Button>
        <Button {...buttonStyle} onClick={() => sheet.open('full')}>
          {t('example.openFull')}
        </Button>
        <Button {...buttonStyle} onClick={addOne}>
          {t('example.addOne', { count })}
        </Button>
        <Button {...buttonStyle} onClick={() => setHasError(true)}>
          {t('example.causeError')}
        </Button>
      </Stack>
      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t('example.openFull')}
        isFull
      >
        <Stack gap="4">
          {Array.from({ length: 12 }, (_, index) => (
            <Text key={index}>{t('example.text')}</Text>
          ))}
        </Stack>
      </Sheet>
    </ListDetail>
  )
}
