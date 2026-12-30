import { useState } from 'react'
import { Badge, Button, Card, Stack, Text, Wrap } from '@chakra-ui/react'
import { OctagonAlert, WheatOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DraftField } from '@/components/DraftField'
import { Sheet } from '@/components/Sheet'
import { showToast } from '@/components/toast'
import { useDraft } from '@/components/useDraft'
import { useSheet } from '@/components/useSheet'
import { NestedScreen } from '@/shell/NestedScreen'

const statuses = ['available', 'quarantine', 'adopted'] as const

const buttonSize = { base: 'lg', md: 'md', _pointerCoarse: 'lg' } as const

/** Temporary, a part of ExamplesPage. The animal here is not real data. */
export function ExampleNestedPage() {
  const { t } = useTranslation()
  // One sheet shows one content at a time; "status" and "delete" are the second
  // level of "more".
  const sheet = useSheet('note', 'more', 'status', 'delete')
  const { content } = sheet
  const [status, setStatus] = useState<(typeof statuses)[number]>('available')
  const [notes, setNotes] = useState<string[]>([])
  const draft = useDraft('note:example')

  const saveNote = () => {
    const { text } = draft
    setNotes([text, ...notes])
    draft.setText('')
    sheet.close()
    showToast(t('example.noteSaved'), () => {
      setNotes(notes)
      // The text is not lost: it is in the form again.
      draft.setText(text)
    })
  }

  const changeStatus = (next: (typeof statuses)[number]) => {
    setStatus(next)
    sheet.close()
    showToast(t('example.statusChanged'), () => setStatus(status))
  }

  const deleteNotes = () => {
    setNotes([])
    sheet.close()
    showToast(t('example.notesDeleted'))
  }

  const titles = {
    note: t('example.addNote'),
    more: t('action.more'),
    status: t('example.changeStatus'),
    delete: t('example.deleteNotes'),
  }
  const mainButtons = {
    note: (
      <Button
        flex="1"
        size={buttonSize}
        disabled={!draft.text.trim()}
        onClick={saveNote}
      >
        {t('action.save')}
      </Button>
    ),
    delete: (
      <Button
        flex="1"
        size={buttonSize}
        colorPalette="red"
        onClick={deleteNotes}
      >
        {t('action.delete')}
      </Button>
    ),
    more: undefined,
    status: undefined,
  }

  return (
    <NestedScreen
      title="Max"
      parentPath="/examples"
      warningIcons={
        <>
          <WheatOff size="20" />
          <OctagonAlert size="20" />
        </>
      }
      facts={
        <Stack gap="3" mt="2">
          <Wrap>
            <Badge size="lg" colorPalette="red" variant="solid">
              <WheatOff size="16" />
              {t('example.allergy')}
            </Badge>
            <Badge size="lg" colorPalette="red" variant="solid">
              <OctagonAlert size="16" />
              {t('example.bites')}
            </Badge>
          </Wrap>
          <Text color="fg.muted">{t(`example.status.${status}`)}</Text>
        </Stack>
      }
      mainAction={{
        label: t('example.addNote'),
        onClick: () => sheet.open('note'),
      }}
      onOpenMore={() => sheet.open('more')}
    >
      <Stack gap="4">
        {notes.map((note, index) => (
          <Card.Root key={index} size="sm">
            <Card.Body>
              <Text dir="auto" whiteSpace="pre-wrap" overflowWrap="anywhere">
                {note}
              </Text>
            </Card.Body>
          </Card.Root>
        ))}
        {Array.from({ length: 24 }, (_, index) => (
          <Text key={index}>{t('example.text')}</Text>
        ))}
      </Stack>

      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={titles[content]}
        action={mainButtons[content]}
      >
        {content === 'note' && (
          <DraftField label={t('example.note')} draft={draft} />
        )}
        {content === 'more' && (
          <Stack gap="1">
            <SheetItem onClick={() => sheet.open('status')}>
              {titles.status}
            </SheetItem>
            <SheetItem onClick={() => sheet.open('delete')}>
              {titles.delete}
            </SheetItem>
          </Stack>
        )}
        {content === 'status' && (
          <Stack gap="1">
            {statuses.map((option) => (
              <SheetItem key={option} onClick={() => changeStatus(option)}>
                {t(`example.status.${option}`)}
              </SheetItem>
            ))}
          </Stack>
        )}
        {content === 'delete' && <Text>{t('example.deleteWarning')}</Text>}
      </Sheet>
    </NestedScreen>
  )
}

function SheetItem(props: { onClick: () => void; children: string }) {
  return (
    <Button
      variant="ghost"
      size={buttonSize}
      justifyContent="flex-start"
      textAlign="start"
      height="auto"
      py="2.5"
      whiteSpace="normal"
      {...props}
    />
  )
}
