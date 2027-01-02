import { Center, type CenterProps } from '@chakra-ui/react'
import { Megaphone } from 'lucide-react'
import type { Animal } from '@/api/types'
import { AnimalPhoto } from '@/pages/AnimalPhoto'

/** The round picture of a note: its animal, or a sign for a general note. */
export function NotePicture({
  animal,
  ...props
}: { animal: Animal | null } & CenterProps) {
  const style: CenterProps = {
    flexShrink: '0',
    rounded: 'full',
    css: { '& svg': { boxSize: '50%' } },
    ...props,
  }
  if (animal) return <AnimalPhoto animal={animal} {...style} />
  return (
    <Center bg="bg.muted" color="fg.muted" {...style}>
      <Megaphone />
    </Center>
  )
}
