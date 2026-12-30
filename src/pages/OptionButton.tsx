import { Button, Span, Stack } from '@chakra-ui/react'

/** One of the choices in a sheet: its name and what it means. */
export function OptionButton({
  title,
  description,
  isSaving,
  onClick,
}: {
  title: string
  description: string
  isSaving?: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="outline"
      justifyContent="flex-start"
      textAlign="start"
      height="auto"
      minH="11"
      px="4"
      py="2.5"
      whiteSpace="normal"
      disabled={isSaving}
      onClick={onClick}
    >
      <Stack gap="0.5">
        <Span>{title}</Span>
        <Span color="fg.muted" fontWeight="normal">
          {description}
        </Span>
      </Stack>
    </Button>
  )
}
