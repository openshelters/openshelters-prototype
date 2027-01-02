import { SegmentGroup } from '@chakra-ui/react'

/** A choice of one value from a few, all in one row. */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  isFullWidth = false,
}: {
  /** Only for screen readers. */
  label: string
  options: { value: Value; name: string }[]
  value: Value
  onChange: (value: Value) => void
  isFullWidth?: boolean
}) {
  return (
    <SegmentGroup.Root
      aria-label={label}
      value={value}
      onValueChange={(details) => onChange(details.value as Value)}
      size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
      display={isFullWidth ? 'flex' : 'inline-flex'}
      // Long words in some languages use more lines.
      minW="0"
      maxW="full"
    >
      <SegmentGroup.Indicator />
      {options.map((option) => (
        <SegmentGroup.Item
          key={option.value}
          value={option.value}
          flex={isFullWidth ? '1 1 0' : undefined}
          minW="0"
          height="auto"
          minH={{ base: '11', md: '10', _pointerCoarse: '11' }}
          px={{ base: '3', md: '4' }}
          _checked={{ fontWeight: 'semibold' }}
        >
          <SegmentGroup.ItemText>{option.name}</SegmentGroup.ItemText>
          <SegmentGroup.ItemHiddenInput />
        </SegmentGroup.Item>
      ))}
    </SegmentGroup.Root>
  )
}
