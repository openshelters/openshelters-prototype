import { useEffect } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Separator,
  Skeleton,
  Stack,
  Text,
  useBreakpointValue,
  Wrap,
} from '@chakra-ui/react'
import { CheckCheck, Pin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  useBoardNotes,
  useCurrentUser,
  useMarkBoardNotesSeen,
} from '@/api/queries'
import type { BoardNote } from '@/api/types'
import { Chip } from '@/components/Chip'
import { FilterGroup } from '@/components/FilterGroup'
import { FilterSheet } from '@/components/FilterSheet'
import { ListMessage } from '@/components/ListMessage'
import { NothingFound } from '@/components/NothingFound'
import { QueryBar } from '@/components/QueryBar'
import { SegmentedControl } from '@/components/SegmentedControl'
import { useHistoryState } from '@/components/useHistoryState'
import { useNow } from '@/components/useNow'
import { useSheet } from '@/components/useSheet'
import { useFormat } from '@/i18n/format'
import {
  findNotes,
  isPast,
  needsConfirmation,
  noFilters,
  noteKinds,
  noteSubjects,
  noteTimes,
  type BoardFilters,
} from '@/pages/boardFilters'
import type { NoteAction } from '@/pages/noteActions'
import { NoteCard } from '@/pages/NoteCard'
import { taskButtonStyle } from '@/pages/taskButtonStyle'
import { useNoteActions } from '@/pages/useNoteActions'
import { useNoteEditor } from '@/pages/useNoteEditor'
import { useNotePlaces } from '@/pages/useNotePlaces'
import { useRole } from '@/shell/role'
import { pageColor } from '@/theme/pageColor'

/**
 * The notes that people leave for each other. The notes that the user has to see
 * are above a line. On a desktop, the form for a new note is always open next to
 * the notes. Volunteers only read.
 */
export function BoardPage() {
  const { t } = useTranslation()
  const { formatList } = useFormat()
  const { role } = useRole()
  const canWrite = role !== 'volunteer'
  const { data: user } = useCurrentUser()
  const { data: notes } = useBoardNotes(role)
  const now = useNow()
  const isDesktop =
    useBreakpointValue({ base: false, xl: true }, { ssr: false }) === true
  const [search, setSearch] = useHistoryState('boardSearch', '')
  const [filters, setFilters] = useHistoryState('boardFilters', noFilters)
  const filterSheet = useSheet('filter')
  const actions = useNoteActions(user)
  const showAll = () => {
    setSearch('')
    setFilters(noFilters)
  }
  const editor = useNoteEditor({
    notes,
    user,
    now,
    canWrite,
    // A filter could hide the new note.
    onAdded: showAll,
  })

  const getPlace = useNotePlaces(notes, user?.id)
  useMarkSeen(notes)

  const userId = user?.id ?? ''
  const isUnread = (note: BoardNote) =>
    note.isImportant
      ? needsConfirmation(note, userId)
      : note.author.id !== userId && getPlace(note) === 'above'
  const find = (chosen: BoardFilters) =>
    findNotes(notes ?? [], search, chosen, {
      userId,
      now,
      isUnread,
      generalName: t('board.about.general'),
    })
  const count = (change: Partial<BoardFilters>) =>
    find({ ...filters, ...change }).length

  const found = find(filters)
  const total = (notes ?? []).filter(
    (note) => isPast(note, now) === (filters.when === 'past'),
  ).length
  const isLoaded = Boolean(notes && user)

  const filterNames = [
    ...(filters.about === 'all' ? [] : [t(`board.about.${filters.about}`)]),
    ...filters.show.map((kind) => t(`board.show.${kind}`)),
    ...(filters.when === 'past' ? [t('board.when.past')] : []),
  ]
  const getSummary = () => {
    if (filterNames.length > 0) {
      return t('filter.showingFiltered', {
        shown: found.length,
        total,
        filters: formatList(filterNames),
      })
    }
    return search.trim() && t('filter.showing', { shown: found.length, total })
  }

  // Volunteers cannot write notes.
  const kinds = noteKinds.filter((kind) => kind !== 'mine' || canWrite)
  const toggle = (kind: (typeof noteKinds)[number]) =>
    setFilters({
      ...filters,
      show: filters.show.includes(kind)
        ? filters.show.filter((item) => item !== kind)
        : [...filters.show, kind],
    })

  const renderNotes = (shown: BoardNote[]) =>
    user &&
    shown.length > 0 && (
      <Stack as="ul" gap="3" listStyleType="none">
        {shown.map((note) => {
          const canChange = canWrite && note.author.id === user.id
          const act = (action: NoteAction) =>
            action === 'edit' ? editor.edit(note) : void actions.remove(note)
          return (
            <NoteCard
              key={note.id}
              note={note}
              user={user}
              now={now}
              onConfirm={() => actions.confirm(note)}
              onAction={canChange ? act : undefined}
              onOpenMore={() => editor.openMore(note)}
            />
          )
        })}
      </Stack>
    )

  const above = found.filter((note) => getPlace(note) === 'above')
  const below = found.filter((note) => getPlace(note) === 'below')
  const hasNew = (notes ?? []).some(
    (note) => getPlace(note) === 'above' && !isPast(note, now),
  )

  return (
    <Flex as="main" flex="1" minW="0" bg={pageColor}>
      <Flex
        flex="1"
        minW="0"
        // Together with the form, or as wide as the notes next to it.
        maxW={{ xl: canWrite ? '90rem' : '62rem' }}
        mx="auto"
      >
        <Flex direction="column" flex="1" minW="0">
          {/* On a phone, the search is at the bottom of the page (QueryBar), so the
            title and the search have no common box. */}
          <Box
            display={{ base: 'contents', md: 'block' }}
            position="sticky"
            top="0"
            zIndex="docked"
            px="6"
            pt="5"
            pb="4"
            bg={pageColor}
          >
            <Flex
              display={{ base: 'contents', md: 'flex' }}
              align="center"
              justify="space-between"
              gap="6"
            >
              <Box
                flexShrink={{ md: '0' }}
                maxW={{ md: '50%' }}
                px={{ base: '4', md: '0' }}
                pt={{ base: '4', md: '0' }}
              >
                <Heading as="h1" size="2xl">
                  {t('section.board')}
                </Heading>
                {!canWrite && (
                  <Text color="fg.muted">{t('board.tellStaff')}</Text>
                )}
              </Box>
              <Box
                display={{ base: 'contents', md: 'block' }}
                flex="1"
                maxW="lg"
              >
                <QueryBar
                  label={t('board.search')}
                  search={search}
                  onSearch={setSearch}
                  filterCount={filterNames.length}
                  onOpenFilters={() => filterSheet.open('filter')}
                  isInHeader
                  isFilterOnPhoneOnly
                  action={
                    canWrite && (
                      <Button
                        {...taskButtonStyle}
                        px={{ base: '3', md: '4' }}
                        flexGrow={{ base: '1', md: '0' }}
                        hideFrom="xl"
                        aria-haspopup="dialog"
                        onClick={editor.add}
                      >
                        {t('board.new')}
                      </Button>
                    )
                  }
                />
              </Box>
            </Flex>
            <Wrap hideBelow="md" mt="4" columnGap="4" rowGap="2" align="center">
              <SegmentedControl
                label={t('board.about')}
                options={noteSubjects.map((about) => ({
                  value: about,
                  name: t('filter.option', {
                    name: t(`board.about.${about}`),
                    count: count({ about }),
                  }),
                }))}
                value={filters.about}
                onChange={(about) => setFilters({ ...filters, about })}
              />
              <Wrap gap="2">
                {kinds
                  // Only the filter sheet of a phone has "My notes". It is here
                  // when the user has turned the phone.
                  .filter(
                    (kind) => kind !== 'mine' || filters.show.includes('mine'),
                  )
                  .map((kind) => (
                    <Chip
                      key={kind}
                      isChosen={filters.show.includes(kind)}
                      bg={filters.show.includes(kind) ? undefined : 'bg'}
                      onClick={() => toggle(kind)}
                    >
                      {t(`board.show.${kind}`)}
                    </Chip>
                  ))}
                <Chip
                  isChosen={filters.when === 'past'}
                  bg={filters.when === 'past' ? undefined : 'bg'}
                  onClick={() =>
                    setFilters({
                      ...filters,
                      when: filters.when === 'past' ? 'current' : 'past',
                    })
                  }
                >
                  {t('board.when.past')}
                </Chip>
              </Wrap>
            </Wrap>
          </Box>

          <Stack
            flex="1"
            gap="3"
            px={{ base: '4', md: '6' }}
            pt={{ base: '3', md: '0' }}
            pb={{ base: '4', md: '8' }}
            aria-busy={!isLoaded}
          >
            {/* A larger screen shows the filters and their counts above. */}
            <Text
              aria-live="polite"
              color="fg.muted"
              srOnly={{ base: false, md: true }}
              _empty={{ srOnly: true }}
            >
              {isLoaded && getSummary()}
            </Text>
            {!isLoaded &&
              Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} height="28" rounded="l3" />
              ))}
            {isLoaded &&
              found.length === 0 &&
              (filterNames.length > 0 || search.trim() ? (
                <NothingFound title={t('board.notFound')} onClear={showAll} />
              ) : (
                <ListMessage
                  Icon={Pin}
                  title={t('board.empty')}
                  description={t('board.emptyDescription')}
                />
              ))}
            {isLoaded && filters.when === 'past' && renderNotes(found)}
            {isLoaded && filters.when === 'current' && (
              <>
                {renderNotes(above)}
                {below.length > 0 && (
                  <HStack gap="3" py="1" color="fg.muted">
                    <Separator flex="1" />
                    <HStack gap="2" minW="0" textStyle="sm">
                      <Box asChild flexShrink="0">
                        <CheckCheck size="16" />
                      </Box>
                      <Text>
                        {t(hasNew ? 'board.seenBelow' : 'board.seenAll')}
                      </Text>
                    </HStack>
                    <Separator flex="1" />
                  </HStack>
                )}
                {renderNotes(below)}
              </>
            )}
          </Stack>
        </Flex>

        {isDesktop && canWrite && (
          <Box
            as="aside"
            flexShrink="0"
            pe="6"
            width={{ base: '24rem', '2xl': '29rem' }}
          >
            {editor.panel}
          </Box>
        )}
        {editor.sheet}
        <FilterSheet
          isOpen={filterSheet.isOpen}
          onClose={filterSheet.close}
          filterCount={filterNames.length}
          onReset={() => setFilters(noFilters)}
          foundCount={found.length}
          showLabel={t('board.showNotes', { count: found.length })}
        >
          <Stack gap="5">
            {/* In these two groups, one value is always chosen: a new value takes the
              place of the old one. */}
            <FilterGroup
              label={t('board.about')}
              options={noteSubjects.map((about) => ({
                value: about,
                name: t(`board.about.${about}`),
              }))}
              chosen={[filters.about]}
              onChange={(chosen) =>
                setFilters({ ...filters, about: chosen.at(-1) ?? 'all' })
              }
              count={(about) => count({ about })}
            />
            <FilterGroup
              label={t('board.show')}
              options={kinds.map((kind) => ({
                value: kind,
                name: t(`board.show.${kind}`),
              }))}
              chosen={filters.show}
              onChange={(show) => setFilters({ ...filters, show })}
              count={(kind) => count({ show: [kind] })}
            />
            <FilterGroup
              label={t('board.when')}
              options={noteTimes.map((when) => ({
                value: when,
                name: t(`board.when.${when}`),
              }))}
              chosen={[filters.when]}
              onChange={(chosen) =>
                setFilters({ ...filters, when: chosen.at(-1) ?? 'current' })
              }
              count={(when) => count({ when })}
            />
          </Stack>
        </FilterSheet>
      </Flex>
    </Flex>
  )
}

/** Tells the server which notes the user has seen: the next visit starts there. */
function useMarkSeen(notes: BoardNote[] | undefined) {
  const { mutate } = useMarkBoardNotesSeen()
  useEffect(() => {
    const newIds = notes?.filter(({ isNew }) => isNew).map(({ id }) => id)
    if (newIds?.length) mutate(newIds)
  }, [notes, mutate])
}
