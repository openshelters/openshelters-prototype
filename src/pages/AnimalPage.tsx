import type { ReactNode } from 'react'
import {
  Box,
  Button,
  Center,
  DataList,
  Heading,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react'
import { Stethoscope } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { useAddNote, useAnimals, useDeleteNote } from '@/api/queries'
import type { Animal } from '@/api/types'
import { DraftField } from '@/components/DraftField'
import { SafetyWarningIcons, SafetyWarnings } from '@/components/SafetyWarnings'
import { Sheet } from '@/components/Sheet'
import { StatusAlert } from '@/components/StatusAlert'
import { showToast } from '@/components/toast'
import { useDraft } from '@/components/useDraft'
import { useSheet } from '@/components/useSheet'
import { AnimalHistory } from '@/pages/AnimalHistory'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { AnimalStatusLabel } from '@/pages/AnimalStatusLabel'
import { NestedScreen } from '@/shell/NestedScreen'

/** The text is on a white card. In the dark mode, it is on the page. */
const cardStyle = {
  p: { base: '4', _dark: '0' },
  bg: { base: 'bg.panel', _dark: 'transparent' },
  borderWidth: { base: '1px', _dark: '0' },
  rounded: 'l3',
}

const buttonSize = { base: 'lg', md: 'md', _pointerCoarse: 'lg' } as const

/** The address of one animal: its profile, or a message when there is none. */
export function AnimalPage() {
  const { t } = useTranslation()
  const { animalId } = useParams()
  const { data: animals } = useAnimals()

  if (!animals) {
    return (
      <Center flex="1" minH="70dvh" aria-busy>
        <Spinner />
      </Center>
    )
  }

  const animal = animals.find(({ id }) => id === animalId)
  if (animal) return <AnimalProfile animal={animal} />
  return (
    <NestedScreen title={t('notFound.title')} parentPath="/animals">
      <Text color="fg.muted">{t('animal.notFound')}</Text>
    </NestedScreen>
  )
}

/** What is dangerous comes first, then the main facts and the history. */
function AnimalProfile({ animal }: { animal: Animal }) {
  const { t } = useTranslation()
  const { id, name, warnings, status, cage, branch } = animal
  const sheet = useSheet('note')
  const draft = useDraft(`note:${id}`)
  const addNote = useAddNote(id)
  const deleteNote = useDeleteNote(id)

  const openNote = () => {
    // A message about an earlier attempt.
    addNote.reset()
    sheet.open('note')
  }

  const saveNote = async () => {
    const { text } = draft
    // After an error, the form shows a message (addNote.isError).
    const note = await addNote.mutateAsync(text).catch(() => null)
    if (!note) return
    draft.setText('')
    sheet.close()
    showToast(t('note.saved'), () => void undoNote(note.id, text))
  }

  const undoNote = async (noteId: string, text: string) => {
    try {
      await deleteNote.mutateAsync(noteId)
      // The text is not lost: it is in the form again.
      draft.setText(text)
    } catch {
      showToast(t('note.notDeleted'))
    }
  }

  return (
    <NestedScreen
      title={name}
      parentPath="/animals"
      warningIcons={<SafetyWarningIcons warnings={warnings} />}
      facts={
        <Box mt="2">
          <SafetyWarnings warnings={warnings} />
        </Box>
      }
      mainAction={{ label: t('note.add'), onClick: openNote }}
    >
      <Stack gap="6">
        {/* The facts are next to the photo when there is space for both. */}
        <SimpleGrid minChildWidth="min(100%, 18rem)" gap="6">
          <AnimalPhoto
            animal={animal}
            width="full"
            aspectRatio="4 / 3"
            // Without a photo, the grey place is not clear on the grey page.
            {...(!animal.photo && {
              bg: { base: 'bg.panel', _dark: 'bg.muted' },
              borderWidth: { base: '1px', _dark: '0' },
            })}
          />
          <Stack gap="5" {...cardStyle}>
            <DataList.Root orientation="horizontal" size="lg" gap="3">
              <Fact label={t('filter.status')}>
                <AnimalStatusLabel status={status} />
              </Fact>
              {cage && (
                <Fact label={t('animal.cageLabel')}>
                  <bdi>{cage}</bdi>
                </Fact>
              )}
              <Fact label={t('filter.branch')}>
                <bdi>{branch.name}</bdi>
              </Fact>
              {animal.foster && (
                <Fact label={t('animal.foster')}>
                  <bdi>{animal.foster.name}</bdi>
                </Fact>
              )}
              <Fact label={t('animal.responsible')}>
                <bdi>{animal.responsible.name}</bdi>
              </Fact>
            </DataList.Root>
            <Button asChild variant="outline" size={buttonSize}>
              <Link to="medical-record">
                <Stethoscope />
                {t('medicalRecord.title')}
              </Link>
            </Button>
          </Stack>
        </SimpleGrid>
        <Stack as="section" gap="4">
          <Heading as="h2" size="lg">
            {t('history.title')}
          </Heading>
          <Box {...cardStyle}>
            <AnimalHistory animalId={id} />
          </Box>
        </Stack>
      </Stack>

      <Sheet
        isOpen={sheet.isOpen}
        onClose={sheet.close}
        title={t('note.add')}
        action={
          <Button
            flex="1"
            size={buttonSize}
            disabled={!draft.text.trim()}
            loading={addNote.isPending}
            onClick={() => void saveNote()}
          >
            {t('action.save')}
          </Button>
        }
      >
        <Stack gap="4">
          <Box role="alert">
            {addNote.isError && (
              <StatusAlert status="warning">{t('note.notSent')}</StatusAlert>
            )}
          </Box>
          <DraftField label={t('note.label')} draft={draft} />
        </Stack>
      </Sheet>
    </NestedScreen>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DataList.Item alignItems="flex-start">
      <DataList.ItemLabel width="2/5" flexShrink="0">
        {label}
      </DataList.ItemLabel>
      <DataList.ItemValue overflowWrap="anywhere" fontWeight="medium">
        {children}
      </DataList.ItemValue>
    </DataList.Item>
  )
}
