import { useCallback, useEffect, useRef, useState } from 'react'
import { getExtraIds } from '../../domain/outfit/look.js'
import * as service from '../../services/wardrobeService.js'

const FAILED = { text: 'That did not work. Please try again.' }

async function fetchCalendar() {
  const [
    plans,
    pieces,
    occasions,
    weatherOptions,
    savedLooks,
    wearHistory,
    missing,
    context,
  ] = await Promise.all([
    service.getPlans(),
    service.getPieces(),
    service.getOccasions(),
    service.getWeatherOptions(),
    service.getSavedLooks(),
    service.getWearHistory(),
    service.getMissingPieces(),
    service.getLookContext(),
  ])
  return {
    plans,
    pieces,
    occasions,
    weatherOptions,
    savedLooks,
    wearHistory,
    missing,
    context,
  }
}

/*
  The calendar's memory and actions.
  calendar: null while loading, then everything the three views need
*/
export function useCalendar() {
  const [calendar, setCalendar] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [toast, setToast] = useState(null)
  const latestRequest = useRef(0)
  const closeToast = useCallback(() => setToast(null), [])

  // Loads everything, and again after each change, also one made in "Your week"
  // beside this screen. Only the newest answer is used.
  useEffect(() => {
    // Set when the person leaves before the answer arrives.
    let isIgnored = false
    function load() {
      const request = ++latestRequest.current
      const isNewest = () => !isIgnored && request === latestRequest.current
      fetchCalendar().then(
        (loaded) => isNewest() && setCalendar(loaded),
        () => isNewest() && setHasFailed(true),
      )
    }
    load()
    const unsubscribe = service.subscribe(load)
    return () => {
      unsubscribe()
      isIgnored = true
    }
  }, [])

  // Shows the new plans at once, and puts the old ones back if saving fails.
  // text: a message with an Undo button, for changes that are easy to regret.
  async function changePlans(plans, text, previous = calendar.plans) {
    const show = (shown) =>
      setCalendar((current) => ({ ...current, plans: shown }))

    // An answer from before this change would bring the old plans back.
    latestRequest.current++
    show(plans)
    const undo = () => changePlans(previous, null, plans)
    setToast(text ? { text, onUndo: undo } : null)
    try {
      await service.savePlans(plans)
    } catch {
      show(previous)
      setToast(FAILED)
    }
  }

  async function toggleWorn({ look, occasion }) {
    try {
      await service.toggleWornToday(look.id, occasion, getExtraIds(look))
    } catch {
      setToast(FAILED)
    }
  }

  return { calendar, hasFailed, toast, closeToast, changePlans, toggleWorn }
}
