/**
 * For the `ref` of a bar at the bottom of the page: saves its height in a CSS
 * variable, so that toasts appear above it (Toaster.tsx). The height is not fixed,
 * because long words in some languages need more lines.
 */
const saveHeight = (variable: string) => (bar: HTMLElement | null) => {
  if (!bar) return
  const { style } = document.documentElement
  const observer = new ResizeObserver(() =>
    style.setProperty(variable, `${bar.offsetHeight}px`),
  )
  observer.observe(bar)
  return () => {
    observer.disconnect()
    style.removeProperty(variable)
  }
}

export const queryBarRef = saveHeight('--query-bar-height')
export const bottomBarRef = saveHeight('--bottom-bar-height')
export const actionBarRef = saveHeight('--action-bar-height')
