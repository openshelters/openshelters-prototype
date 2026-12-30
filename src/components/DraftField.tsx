import { Button, Field, Textarea } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { showToast } from '@/components/toast'
import type { Draft } from '@/components/useDraft'

/** A text field that keeps its text (useDraft), with Reset and Undo. */
export function DraftField({ label, draft }: { label: string; draft: Draft }) {
  const { t } = useTranslation()
  const { text, setText } = draft

  const reset = () => {
    setText('')
    showToast(t('draft.deleted'), () => setText(text))
  }

  return (
    <Field.Root>
      <Field.Label>{label}</Field.Label>
      <Textarea
        dir="auto"
        // On an iPhone, a smaller text makes the page zoom in.
        size="lg"
        rows={4}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Button
        variant="ghost"
        size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
        alignSelf="flex-end"
        disabled={!text}
        onClick={reset}
      >
        {t('action.reset')}
      </Button>
    </Field.Root>
  )
}
