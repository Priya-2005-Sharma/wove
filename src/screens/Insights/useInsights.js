import { useEffect, useState } from 'react'
import * as service from '../../services/wardrobeService.js'

// Loads the insights, and again after each change to the clothes or the wear
// history. insights: null while loading, then see getInsights in the service
export function useInsights() {
  const [insights, setInsights] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    // Counts the requests, so that only the newest answer is used.
    let latest = 0
    function load() {
      const request = ++latest
      service.getInsights().then(
        (loaded) => {
          if (request !== latest) return
          setInsights(loaded)
          setHasFailed(false)
        },
        () => request === latest && setHasFailed(true),
      )
    }
    load()
    const unsubscribe = service.subscribe(load)
    return () => {
      unsubscribe()
      latest = null
    }
  }, [])

  return { insights, hasFailed }
}
