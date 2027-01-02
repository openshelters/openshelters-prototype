import { Button, type ButtonProps } from '@chakra-ui/react'

/** A round button that is on or off: a filter or an answer in a form. */
export function Chip({
  isChosen,
  ...props
}: { isChosen: boolean } & ButtonProps) {
  return (
    <Button
      variant={isChosen ? 'solid' : 'outline'}
      size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
      rounded="full"
      px="4"
      aria-pressed={isChosen}
      {...props}
    />
  )
}
