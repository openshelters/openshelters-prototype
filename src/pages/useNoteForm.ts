import { useTranslation } from 'react-i18next'
import {
  noteAudiences,
  type BoardNote,
  type NewBoardNote,
  type NoteAudience,
} from '@/api/types'
import { showToast } from '@/components/toast'
import { useDraft } from '@/components/useDraft'

const daysShown = { tomorrow: 1, oneWeek: 7, twoWeeks: 14 }

export const untilOptions = ['tomorrow', 'oneWeek', 'twoWeeks', 'date'] as const
type UntilOption = (typeof untilOptions)[number]

export type NoteValues = {
  text: string
  about: 'general' | 'animal'
  /** It stays when the user switches to a general note and back. */
  animalId: string | null
  isImportant: boolean
  until: UntilOption
  /** Only for the option "date": "2027-01-08". */
  date: string
  audience: NoteAudience[]
}

const emptyValues: NoteValues = {
  text: '',
  about: 'general',
  animalId: null,
  isImportant: false,
  until: 'tomorrow',
  date: '',
  audience: noteAudiences.filter((name) => name !== 'volunteers'),
}

/** The value of a date field: "2027-01-08" in the time zone of the device. */
export const toDateValue = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-')

const getDate = ({ until, date }: NoteValues, now: Date) => {
  if (until === 'date') return date
  const day = new Date(now)
  day.setDate(day.getDate() + daysShown[until])
  return toDateValue(day)
}

const getValues = (note: BoardNote, now: Date): NoteValues => {
  const date = toDateValue(new Date(note.showUntil))
  const until =
    untilOptions.find(
      (option) =>
        option !== 'date' &&
        getDate({ ...emptyValues, until: option }, now) === date,
    ) ?? 'date'
  return {
    text: note.text,
    about: note.animal ? 'animal' : 'general',
    animalId: note.animal?.id ?? null,
    isImportant: note.isImportant,
    until,
    date: until === 'date' ? date : '',
    audience: note.audience,
  }
}

function readDraft(text: string): Partial<NoteValues> {
  try {
    return JSON.parse(text)
  } catch {
    // Empty: the user has not changed anything.
    return {}
  }
}

/**
 * The form for a new note, or for a change of `note`. Everything that the user
 * typed and chose is saved on the device (useDraft).
 */
export function useNoteForm(note: BoardNote | null, now: Date) {
  const { t } = useTranslation()
  const draft = useDraft(`boardNote:${note?.id ?? 'new'}`)
  const initial = note ? getValues(note, now) : emptyValues
  const values: NoteValues = { ...initial, ...readDraft(draft.text) }
  const date = getDate(values, now)
  const isDateValid = date >= toDateValue(now)
  const isChanged = draft.text !== ''

  const animalId = values.about === 'animal' ? values.animalId : null
  return {
    values,
    isDateValid,
    isChanged,
    canSave:
      values.text.trim() !== '' &&
      (values.about === 'general' || animalId !== null) &&
      isDateValid &&
      values.audience.length > 0 &&
      (!note || isChanged),
    /** The day of the chosen answer: the first value of the date field. */
    date,
    change: (change: Partial<NoteValues>) => {
      const next = JSON.stringify({ ...values, ...change })
      draft.setText(next === JSON.stringify(initial) ? '' : next)
    },
    reset: () => {
      draft.setText('')
      showToast(t('board.form.reset'), () => draft.setText(draft.text))
    },
    /** After the note is saved. The result brings everything back. */
    clear: () => {
      draft.setText('')
      return () => draft.setText(draft.text)
    },
    getNote: (): NewBoardNote => ({
      text: values.text.trim(),
      animalId,
      isImportant: values.isImportant,
      // Until the end of this day in the time zone of the device.
      showUntil: new Date(`${date}T23:59:59`).toISOString(),
      audience: values.audience,
    }),
  }
}

export type NoteFormState = ReturnType<typeof useNoteForm>
