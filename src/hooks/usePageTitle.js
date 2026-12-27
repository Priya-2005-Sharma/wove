import { useEffect } from 'react'

// Sets the text on the browser tab, for example "Wardrobe | Wove".
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Wove` : 'Wove'
  }, [title])
}
