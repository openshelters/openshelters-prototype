import { useEffect, useState } from 'react'
import { Portal, Toast, Toaster as ChakraToaster } from '@chakra-ui/react'
import { toaster, undoDelay } from '@/components/toast'

// Above every bar at the bottom: barHeight.ts and Sheet.tsx set the variables.
// The query bar of a list is above the bottom bar.
const bars = [
  'var(--query-bar-height, 0px) + var(--bottom-bar-height, 0px)',
  'var(--action-bar-height, 0px)',
  'var(--sheet-bar-height, 0px)',
].join(', ')

/** The place where the messages of showToast() appear. */
export function Toaster() {
  return (
    <Portal>
      <ChakraToaster
        toaster={toaster}
        style={{
          bottom: `calc(max(env(safe-area-inset-bottom), ${bars}) + 1rem)`,
        }}
      >
        {({ title, action }) => (
          <Toast.Root
            width={{ base: 'full', md: 'sm' }}
            alignItems="center"
            minH="14"
            py="1.5"
            pe="2"
            bg="bg.inverted"
            color="fg.inverted"
          >
            <Toast.Title flex="1">{title}</Toast.Title>
            {action && <UndoButton label={String(action.label)} />}
          </Toast.Root>
        )}
      </ChakraToaster>
    </Portal>
  )
}

/** It becomes visible during the delay and is active when it is fully visible. */
function UndoButton({ label }: { label: string }) {
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsActive(true), undoDelay)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Toast.ActionTrigger
      disabled={!isActive}
      minH="11"
      minW="11"
      fontWeight="semibold"
      cursor={isActive ? 'pointer' : 'default'}
      animationName="fade-in"
      animationDuration={`${undoDelay}ms`}
      animationTimingFunction="ease-in"
      _hover={{ bg: 'transparent', textDecoration: 'underline' }}
    >
      {label}
    </Toast.ActionTrigger>
  )
}
