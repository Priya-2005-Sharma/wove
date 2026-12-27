import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/*
  Changing route does not reload the page, so a screen reader would not notice.
  Moving focus to the new screen's heading makes it read the title out.
  "POP" means a first load or the back button, where focus is left alone.
*/
export function useFocusHeading() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType === 'POP') return
    document.querySelector('#main h1')?.focus({ preventScroll: true })
  }, [pathname, navigationType])
}
