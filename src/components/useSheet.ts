import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * The state of one sheet. `contents` are the names of everything that it can
 * show: its first level and its second levels. The names must be different from
 * those of the other sheets on the page.
 *
 * An open sheet is an entry in the browser history, so the Back button of
 * Android closes the sheet and not the page. A link or navigate() inside an open
 * sheet needs `replace`: the new page then takes the place of the sheet in the
 * history.
 */
export function useSheet<Content extends string>(
  ...contents: [Content, ...Content[]]
) {
  const navigate = useNavigate()
  const location = useLocation()
  const openContent = contents.find((name) => name === location.state?.sheet)
  const isOpen = openContent !== undefined

  // While the sheet closes, it still shows its last content.
  const [lastContent, setLastContent] = useState<Content>(contents[0])
  if (isOpen && openContent !== lastContent) setLastContent(openContent)

  // For close() after a request: the user may have closed the sheet meanwhile,
  // and then one more step back would leave the page.
  const isOpenNow = useRef(isOpen)
  useEffect(() => {
    isOpenNow.current = isOpen
  }, [isOpen])

  return {
    isOpen,
    content: openContent ?? lastContent,
    /** Opens the sheet, or changes the content of the open sheet. */
    open: (content: Content) =>
      void navigate(location, {
        state: { sheet: content },
        replace: isOpen,
        // The page under the sheet stays where it is.
        preventScrollReset: true,
      }),
    close: () => {
      if (isOpenNow.current) void navigate(-1)
    },
  }
}
