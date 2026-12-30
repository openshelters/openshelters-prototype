import { useId } from 'react'
import { Button, Stack, Text, Wrap } from '@chakra-ui/react'
import { useTranslation } from 'react-i18next'

/** One group of filters in FilterSheet, with the number of items on each chip. */
export function FilterGroup<Value extends string>({
  label,
  options,
  chosen,
  onChange,
  count,
}: {
  label: string
  options: { value: Value; name: string }[]
  chosen: Value[]
  onChange: (chosen: Value[]) => void
  count: (option: Value) => number
}) {
  const { t } = useTranslation()
  const labelId = useId()
  return (
    <Stack role="group" aria-labelledby={labelId} gap="2">
      <Text id={labelId} fontWeight="medium">
        {label}
      </Text>
      <Wrap gap="2">
        {options.map(({ value, name }) => {
          const isChosen = chosen.includes(value)
          return (
            <Button
              key={value}
              variant={isChosen ? 'solid' : 'outline'}
              size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}
              rounded="full"
              px="4"
              aria-pressed={isChosen}
              onClick={() =>
                onChange(
                  isChosen
                    ? chosen.filter((item) => item !== value)
                    : [...chosen, value],
                )
              }
            >
              {t('filter.option', { name, count: count(value) })}
            </Button>
          )
        })}
      </Wrap>
    </Stack>
  )
}
