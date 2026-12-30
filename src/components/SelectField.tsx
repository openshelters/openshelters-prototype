import type { ReactNode } from 'react'
import { Field, NativeSelect } from '@chakra-ui/react'

/** A select of the device with a label. `children` are the <option> elements. */
export function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <Field.Root>
      <Field.Label>{label}</Field.Label>
      <NativeSelect.Root size={{ base: 'lg', md: 'md', _pointerCoarse: 'lg' }}>
        <NativeSelect.Field
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
    </Field.Root>
  )
}
