import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Stack,
  useBreakpointValue,
} from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'
import { useAnimals, useSaveBoardNote, useTasks } from '@/api/queries'
import type { BoardNote, Person } from '@/api/types'
import { Sheet } from '@/components/Sheet'
import { showToast, toaster } from '@/components/toast'
import { useSheet } from '@/components/useSheet'
import { AnimalPicker } from '@/pages/AnimalPicker'
import { noteActions } from '@/pages/noteActions'
import { NoteForm } from '@/pages/NoteForm'
import { suggestAnimals } from '@/pages/suggestAnimals'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { useNoteActions } from '@/pages/useNoteActions'
import { useNoteForm } from '@/pages/useNoteForm'
import { useRole } from '@/shell/role'

/**
 * Writes and changes notes. On a desktop, the form is in `panel`; on a smaller
 * screen, it is in `sheet`.
 */
export function useNoteEditor({
  notes,
  user,
  now,
  canWrite,
  onAdded,
}: {
  notes: BoardNote[] | undefined
  user: Person | undefined
  now: Date
  canWrite: boolean
  onAdded: () => void
}) {
  const { t } = useTranslation()
  const { role } = useRole()
  const { data: animals = [] } = useAnimals()
  const { data: tasks } = useTasks(role)
  const isDesktop =
    useBreakpointValue({ base: false, xl: true }, { ssr: false }) === true
  const actions = useNoteActions(user)
  const saveNote = useSaveBoardNote()
  // Separate, so that its error is not shown in the form.
  const undoChange = useSaveBoardNote()

  const ownNotes = (notes ?? []).filter(
    ({ author }) => canWrite && author.id === user?.id,
  )
  const sheet = useSheet(
    'newNote',
    ...ownNotes.flatMap(
      ({ id }) => [`moreNote:${id}`, `editNote:${id}`] as const,
    ),
  )
  const [mode, noteId] = sheet.content.split(':')
  const isMore = mode === 'moreNote'
  const sheetNote = ownNotes.find(({ id }) => id === noteId)
  // When the sheet is closed, the panel of a desktop is for a new note.
  const edited =
    mode === 'editNote' && (sheet.isOpen || !isDesktop)
      ? (sheetNote ?? null)
      : null
  const form = useNoteForm(edited, now)
  const [isPicking, setIsPicking] = useState(false)

  // After the sheet has closed, the list shows the new note.
  const [addedId, setAddedId] = useState<string | null>(null)
  const shownId = useRef<string | null>(null)
  useEffect(() => {
    if (sheet.isOpen || addedId === shownId.current) return
    shownId.current = addedId
    window.scrollTo({ top: 0 })
  }, [addedId, sheet.isOpen])

  const open = (content: typeof sheet.content) => {
    // The last message would cover the form, and its error is from an earlier
    // attempt.
    toaster.dismiss()
    saveNote.reset()
    setIsPicking(false)
    sheet.open(content)
  }

  const save = async () => {
    const previous = edited
    const saved = await saveNote
      .mutateAsync({ noteId: previous?.id, note: form.getNote() })
      // The form shows a message (saveNote.isError).
      .catch(() => null)
    if (!saved) return
    const bringBack = form.clear()
    sheet.close()
    if (previous) {
      showToast(t('note.saved'), () => {
        const { animal, ...rest } = previous
        undoChange
          .mutateAsync({
            noteId: previous.id,
            note: {
              text: rest.text,
              isImportant: rest.isImportant,
              showUntil: rest.showUntil,
              audience: rest.audience,
              animalId: animal?.id ?? null,
            },
          })
          .catch(() => showToast(t('board.notSaved')))
      })
      return
    }
    onAdded()
    setAddedId(saved.id)
    showToast(t('board.added'), () => actions.removeAtOnce(saved.id, bringBack))
  }

  const title = isPicking
    ? t('board.form.chooseAnimal')
    : t(edited ? 'board.editTitle' : 'board.new')
  const fields = isPicking ? (
    <AnimalPicker
      animals={animals}
      onPick={({ id }) => {
        form.change({ animalId: id })
        setIsPicking(false)
      }}
    />
  ) : (
    <NoteForm
      form={form}
      animals={animals}
      suggestedAnimals={suggestAnimals(animals, tasks ?? [], user?.id)}
      now={now}
      // On a desktop, the form for a new note follows the form for a change.
      hasError={saveNote.isError && saveNote.variables.noteId === edited?.id}
      onPickAnimal={() => setIsPicking(true)}
    />
  )
  const reset = !isPicking && (
    <Button
      variant="ghost"
      size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
      // The header does not get higher because of this button.
      my="-2"
      px="2"
      me="-2"
      disabled={!form.isChanged}
      onClick={form.reset}
    >
      {t('action.reset')}
    </Button>
  )
  const mainButton = !isPicking && (
    <Button
      {...taskButtonStyle}
      flex="1"
      disabled={!form.canSave}
      loading={saveNote.isPending}
      onClick={() => void save()}
    >
      {t(edited ? 'action.save' : 'note.add')}
    </Button>
  )
  // From the list of animals, back to the form.
  const cancel = isPicking ? () => setIsPicking(false) : sheet.close

  return {
    add: () => open('newNote'),
    edit: ({ id }: BoardNote) => open(`editNote:${id}`),
    openMore: ({ id }: BoardNote) => open(`moreNote:${id}`),
    sheet: isMore ? (
      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t('action.more')}
      >
        <Stack gap="1">
          {noteActions.map(({ name, Icon }) => (
            <Button
              key={name}
              variant="ghost"
              size="lg"
              gap="3"
              px="2"
              justifyContent="flex-start"
              onClick={() => {
                if (!sheetNote) return
                if (name === 'edit') return open(`editNote:${sheetNote.id}`)
                sheet.close()
                void actions.remove(sheetNote)
              }}
            >
              <Icon />
              {t(`board.${name}`)}
            </Button>
          ))}
        </Stack>
      </Sheet>
    ) : (
      <Sheet
        // Back can lead a volunteer to a sheet that the staff had opened.
        isOpen={sheet.isOpen && !isDesktop && canWrite}
        onClose={cancel}
        title={title}
        isLight={false}
        isFull
        dialogWidth="xl"
        headerAction={reset}
        action={mainButton}
      >
        {fields}
      </Sheet>
    ),
    panel: (
      <Flex
        direction="column"
        position="sticky"
        top="5"
        mt="5"
        maxH="calc(100dvh - {spacing.10})"
        borderWidth="1px"
        rounded="l3"
        bg="bg.panel"
        overflow="hidden"
      >
        <HStack justify="space-between" px="4" pt="4" pb="3">
          <Heading as="h2" size="lg">
            {title}
          </Heading>
          {reset}
        </HStack>
        <Box flex="1" minH="0" overflowY="auto" px="4" pb="4">
          {fields}
        </Box>
        <Flex gap="3" px="4" py="3" borderTopWidth="1px">
          {(edited || isPicking) && (
            <Button
              {...taskButtonStyle}
              flex="1"
              variant="outline"
              onClick={cancel}
            >
              {t('action.cancel')}
            </Button>
          )}
          {mainButton}
        </Flex>
      </Flex>
    ),
  }
}
