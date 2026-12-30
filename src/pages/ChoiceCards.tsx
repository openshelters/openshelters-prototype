import { RadioCard, Stack } from '@chakra-ui/react'

/**
 * The answers to one question in a sheet. An answer changes nothing until the
 * user presses the main button of the sheet.
 */
export function ChoiceCards<Value extends string>({
  label,
  isLabelHidden = false,
  options,
  value,
  onChange,
  isDisabled,
}: {
  label: string
  /** For a sheet whose title already says it. */
  isLabelHidden?: boolean
  options: { value: Value; title: string; description: string }[]
  /** null: nothing is chosen yet. */
  value: Value | null
  onChange: (value: Value) => void
  isDisabled: boolean
}) {
  return (
    <RadioCard.Root
      value={value}
      disabled={isDisabled}
      onValueChange={(details) => onChange(details.value as Value)}
    >
      <RadioCard.Label
        fontSize="md"
        fontWeight="semibold"
        srOnly={isLabelHidden}
      >
        {label}
      </RadioCard.Label>
      <Stack gap="2">
        {options.map((option) => (
          <RadioCard.Item key={option.value} value={option.value}>
            <RadioCard.ItemHiddenInput />
            <RadioCard.ItemControl>
              <RadioCard.ItemIndicator />
              <RadioCard.ItemContent>
                <RadioCard.ItemText fontSize="md">
                  {option.title}
                </RadioCard.ItemText>
                <RadioCard.ItemDescription>
                  {option.description}
                </RadioCard.ItemDescription>
              </RadioCard.ItemContent>
            </RadioCard.ItemControl>
          </RadioCard.Item>
        ))}
      </Stack>
    </RadioCard.Root>
  )
}
