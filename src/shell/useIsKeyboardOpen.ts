import { useEffect, useState } from 'react'

// In pixels. The address bar of a browser also changes the height of the page,
// but by less than this. A keyboard is always higher.
const minKeyboardHeight = 150

/**
 * True while the keyboard of an Android device is open. The browser does not
 * tell it: the page gets lower while a text field has the focus (index.html).
 * On an iPhone the page keeps its height, so it is always false there.
 *
 * It changes only together with the height of the page, not with the focus: a tap
 * moves the focus before the click, and the button must not move at that moment.
 */
export function useIsKeyboardOpen() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    let width = window.innerWidth
    let fullHeight = window.innerHeight
    const update = () => {
      const { innerWidth, innerHeight, document } = window
      // The width changes when the user turns the phone.
      if (innerWidth !== width || innerHeight > fullHeight) {
        width = innerWidth
        fullHeight = innerHeight
      }
      setIsOpen(
        fullHeight - innerHeight > minKeyboardHeight &&
          document.activeElement?.matches('input, textarea') === true,
      )
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return isOpen
}
