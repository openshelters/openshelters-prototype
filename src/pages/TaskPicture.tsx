import { Center } from '@chakra-ui/react'
import type { Task } from '@/api/types'
import { AnimalPhoto } from '@/pages/AnimalPhoto'
import { taskIcons } from '@/pages/taskIcons'

/** A small photo of the animal of a task, or the icon of the task. */
export function TaskPicture({ task: { animal, type } }: { task: Task }) {
  const Icon = taskIcons[type]
  return animal ? (
    <AnimalPhoto
      animal={animal}
      boxSize="12"
      flexShrink="0"
      css={{ '& svg': { boxSize: '6' } }}
    />
  ) : (
    <Center
      boxSize="12"
      flexShrink="0"
      rounded="l2"
      bg="bg.muted"
      color="fg.muted"
    >
      <Icon size="24" />
    </Center>
  )
}
