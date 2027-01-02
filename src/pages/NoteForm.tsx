import { useId, type ReactNode } from 'react'
import {
  Box,
  Button,
  Center,
  Checkbox,
  Field,
  Grid,
  HStack,
  Input,
  Span,
  Stack,
  Switch,
  Text,
  Textarea,
  Wrap,
} from '@chakra-ui/react'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { noteAudiences, type Animal } from '@/api/types'
import { Chip } from '@/components/Chip'
import { SegmentedControl } from '@/components/SegmentedControl'
import { StatusAlert } from '@/components/StatusAlert'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import {
  toDateValue,
  untilOptions,
  type NoteFormState,
} from '@/pages/useNoteForm'

// On a phone, every row can be tapped with a finger.
const rowHeight = { base: '11', md: '8', _pointerCoarse: '11' }

/** The fields of a note on the board. Only the text has to be filled in. */
export function NoteForm({
  form,
  animals,
  suggestedAnimals,
  now,
  hasError,
  onPickAnimal,
}: {
  form: NoteFormState
  animals: Animal[]
  /** The animals that the note is probably about, the best one first. */
  suggestedAnimals: Animal[]
  now: Date
  /** The note was not sent. */
  hasError: boolean
  /** Opens the list of all animals. */
  onPickAnimal: () => void
}) {
  const { t } = useTranslation()
  const { values, change } = form
  const chosen = animals.find(({ id }) => id === values.animalId)
  const shownAnimals = (
    chosen && !suggestedAnimals.slice(0, 4).includes(chosen)
      ? [chosen, ...suggestedAnimals]
      : suggestedAnimals
  ).slice(0, 4)

  return (
    <Stack gap={{ base: '5', xl: '4' }}>
      <Box role="alert" _empty={{ display: 'none' }}>
        {hasError && (
          <StatusAlert status="warning">{t('note.notSent')}</StatusAlert>
        )}
      </Box>
      <Field.Root>
        <Field.Label>{t('board.form.text')}</Field.Label>
        <Textarea
          dir="auto"
          // On an iPhone, a smaller text makes the page zoom in.
          size="lg"
          rows={3}
          value={values.text}
          onChange={(event) => change({ text: event.target.value })}
        />
      </Field.Root>

      <Group label={t('board.about')}>
        <SegmentedControl
          label={t('board.about')}
          isFullWidth
          options={[
            { value: 'general', name: t('board.about.general') },
            { value: 'animal', name: t('board.form.animal') },
          ]}
          value={values.about}
          onChange={(about) => change({ about })}
        />
        {values.about === 'animal' && (
          <Grid
            templateColumns="repeat(5, minmax(0, 1fr))"
            gap="1"
            mt="1"
            alignItems="start"
          >
            {shownAnimals.map((animal) => (
              <AnimalButton
                key={animal.id}
                isChosen={animal.id === values.animalId}
                name={<bdi>{animal.name}</bdi>}
                onClick={() => change({ animalId: animal.id })}
              >
                <AnimalPhoto
                  animal={animal}
                  boxSize="full"
                  rounded="full"
                  css={{ '& svg': { boxSize: '50%' } }}
                />
              </AnimalButton>
            ))}
            <AnimalButton
              name={t('board.form.allAnimals')}
              onClick={onPickAnimal}
            >
              <Center boxSize="full" rounded="full" bg="bg.muted">
                <Search size="22" />
              </Center>
            </AnimalButton>
          </Grid>
        )}
        {values.about === 'animal' && chosen && (
          <StatusAlert status="info" isCompact>
            {t('board.form.animalInfo', { name: chosen.name })}
          </StatusAlert>
        )}
      </Group>

      <Switch.Root
        size="lg"
        justifyContent="space-between"
        gap="4"
        checked={values.isImportant}
        onCheckedChange={({ checked }) => change({ isImportant: checked })}
      >
        <Switch.HiddenInput />
        <Switch.Label lineHeight="1.25rem">
          {t('board.important')}
          <Span display="block" color="fg.muted" fontWeight="normal">
            {t('board.form.importantHint')}
          </Span>
        </Switch.Label>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Root>

      <Group label={t('board.form.until')}>
        <Wrap gap={{ base: '2', md: '1.5' }}>
          {untilOptions.map((option) => (
            <Chip
              key={option}
              isChosen={values.until === option}
              size={{ base: 'lg', md: 'sm', _pointerCoarse: 'lg' }}
              px="3"
              onClick={() =>
                change({
                  until: option,
                  date: option === 'date' ? form.date : '',
                })
              }
            >
              {t(`board.form.until.${option}`)}
            </Chip>
          ))}
        </Wrap>
        {values.until === 'date' && (
          <Field.Root invalid={!form.isDateValid}>
            <Input
              type="date"
              size="lg"
              aria-label={t('board.form.until.date')}
              min={toDateValue(now)}
              value={values.date}
              onChange={(event) => change({ date: event.target.value })}
            />
            <Field.ErrorText>{t('board.form.dateError')}</Field.ErrorText>
          </Field.Root>
        )}
      </Group>

      <Group label={t('board.form.audience')}>
        <Grid templateColumns="repeat(2, minmax(0, 1fr))" columnGap="4">
          {noteAudiences.map((name) => (
            <Checkbox.Root
              key={name}
              minH={rowHeight}
              checked={values.audience.includes(name)}
              onCheckedChange={({ checked }) =>
                change({
                  // Always in the same order.
                  audience: noteAudiences.filter((item) =>
                    item === name ? checked : values.audience.includes(item),
                  ),
                })
              }
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label minW="0" overflowWrap="anywhere">
                {t(`board.audience.${name}`)}
              </Checkbox.Label>
            </Checkbox.Root>
          ))}
        </Grid>
        {values.audience.length === 0 && (
          <Text color="fg.error" textStyle="xs" fontWeight="medium">
            {t('board.form.audienceError')}
          </Text>
        )}
      </Group>
    </Stack>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  const labelId = useId()
  return (
    <Stack role="group" aria-labelledby={labelId} gap="2">
      <Text id={labelId} textStyle="sm" fontWeight="medium">
        {label}
      </Text>
      {children}
    </Stack>
  )
}

/** A round photo with a name under it. */
function AnimalButton({
  isChosen,
  name,
  onClick,
  children,
}: {
  /** undefined: the button opens something. */
  isChosen?: boolean
  name: ReactNode
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      aria-pressed={isChosen}
      flexDirection="column"
      gap="1.5"
      height="auto"
      minW="0"
      px="0"
      py="1.5"
      fontWeight={isChosen ? 'semibold' : 'normal'}
      onClick={onClick}
    >
      <Box
        boxSize="12"
        rounded="full"
        outline={isChosen ? '3px solid' : undefined}
        outlineColor="colorPalette.solid"
        outlineOffset="2px"
      >
        {children}
      </Box>
      <HStack maxW="full" textStyle="xs">
        <Span truncate>{name}</Span>
      </HStack>
    </Button>
  )
}
