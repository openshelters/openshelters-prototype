import { Skeleton, Stack, Text, Timeline } from '@chakra-ui/react'
import { Heart, HouseHeart, PawPrint, MapPin, StickyNote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useHistory } from '@/api/queries'
import type { HistoryEvent } from '@/api/types'
import { useFormat } from '@/i18n/format'

const icons = {
  note: StickyNote,
  arrived: PawPrint,
  moved: MapPin,
  wentToFoster: HouseHeart,
  adopted: Heart,
}

/** What happened to an animal, the newest event first. */
export function AnimalHistory({ animalId }: { animalId: string }) {
  const { t } = useTranslation()
  const { formatDate, formatTime } = useFormat()
  const { data: events } = useHistory(animalId)

  if (!events) {
    return (
      <Stack gap="4" aria-busy>
        <Skeleton height="16" />
        <Skeleton height="16" />
      </Stack>
    )
  }

  const getTitle = (event: HistoryEvent) => {
    switch (event.type) {
      case 'moved':
        return t('history.moved', { cage: event.cage })
      case 'wentToFoster':
        return t('history.wentToFoster', { name: event.foster.name })
      default:
        return t(`history.${event.type}`)
    }
  }

  return (
    <Timeline.Root size="xl" variant="subtle">
      {events.map((event) => {
        const Icon = icons[event.type]
        return (
          <Timeline.Item key={event.id}>
            <Timeline.Connector>
              <Timeline.Separator />
              {/* The space around the icon has the colour of the card. */}
              <Timeline.Indicator outlineColor="bg.panel">
                <Icon />
              </Timeline.Indicator>
            </Timeline.Connector>
            <Timeline.Content gap="1" minW="0">
              <Timeline.Title>{getTitle(event)}</Timeline.Title>
              {event.type === 'note' && (
                <Text dir="auto" whiteSpace="pre-wrap" overflowWrap="anywhere">
                  {event.text}
                </Text>
              )}
              <Timeline.Description textStyle="sm">
                {t('history.info', {
                  date: formatDate(new Date(event.createdAt)),
                  time: formatTime(new Date(event.createdAt)),
                  name: event.author.name,
                })}
              </Timeline.Description>
            </Timeline.Content>
          </Timeline.Item>
        )
      })}
    </Timeline.Root>
  )
}
