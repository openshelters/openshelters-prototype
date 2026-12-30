import { createToaster } from '@chakra-ui/react'
import { i18n } from '@/i18n'

export const toaster = createToaster({ placement: 'bottom' })

/**
 * Undo is inactive for this time, so that a tap meant for the screen below does
 * not press it. docs/ui_rules.md → Phone ergonomics.
 */
export const undoDelay = 600

/** A short message at the bottom, with Undo for an action that can be undone. */
export function showToast(text: string, onUndo?: () => void) {
  // Only one at a time: Undo always belongs to the last action.
  toaster.dismiss()
  toaster.create({
    title: text,
    // The time to press Undo starts after the delay.
    duration: undoDelay + 5000,
    action: onUndo && { label: i18n.t('action.undo'), onClick: onUndo },
  })
}
