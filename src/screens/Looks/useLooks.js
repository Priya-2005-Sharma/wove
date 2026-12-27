import { useCallback, useEffect, useState } from 'react'
import * as service from '../../services/wardrobeService.js'

async function fetchOverview() {
  const [looks, missing, occasions, savedLooks] = await Promise.all([
    service.getLooks(),
    service.getMissingPieces(),
    service.getOccasions(),
    service.getSavedLooks(),
  ])
  return { lookCount: looks.length, missing, occasions, savedLooks }
}

/*
  The memory and actions of the Every look screen.
  filter:   what the address asks for, such as 'saved' or 'office'
  overview: null while loading, then { lookCount, missing, occasions, savedLooks }
  list:     null while loading, then { filter, looks }. It keeps its own filter,
            because the old list stays on screen until the new one arrives.
*/
export function useLooks(filter) {
  const [overview, setOverview] = useState(null)
  const [list, setList] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Set when the person leaves before the answer arrives.
    let isIgnored = false
    fetchOverview().then(
      (loaded) => !isIgnored && setOverview(loaded),
      () => !isIgnored && setHasFailed(true),
    )
    return () => {
      isIgnored = true
    }
  }, [])

  useEffect(() => {
    // Set when another filter is chosen before the answer arrives.
    let isIgnored = false
    service
      .browseLooks(filter)
      // The address may name a filter that does not exist.
      .catch(() => service.browseLooks('all'))
      .then(
        (looks) => !isIgnored && setList({ filter, looks }),
        () => !isIgnored && setHasFailed(true),
      )
    return () => {
      isIgnored = true
    }
  }, [filter])

  // The list does not change: under "Saved", a look stays until you leave, so
  // that a wrong press is easy to put right.
  async function toggleSaved(lookId) {
    const isSaved = overview.savedLooks.some((saved) => saved.lookId === lookId)
    try {
      const savedLooks = isSaved
        ? await service.removeSavedLook(lookId)
        : await service.saveLook(lookId)
      setOverview((current) => ({ ...current, savedLooks }))
    } catch {
      setToast({ text: 'That did not work. Please try again.' })
    }
  }

  return { overview, list, hasFailed, toast, closeToast, toggleSaved }
}
