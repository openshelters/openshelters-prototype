import { HStack, type StackProps } from '@chakra-ui/react'
import { Heart, House, HouseHeart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AnimalStatus } from '@/api/types'

const statusIcons = { inShelter: House, inFoster: HouseHeart, adopted: Heart }

/** The status of an animal: its icon and its name. */
export function AnimalStatusLabel({
  status,
  ...props
}: { status: AnimalStatus } & StackProps) {
  const { t } = useTranslation()
  const Icon = statusIcons[status]
  return (
    <HStack gap="1.5" {...props}>
      <Icon size="16" />
      {t(`animal.status.${status}`)}
    </HStack>
  )
}
