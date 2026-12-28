import { useCallback, useEffect, useState } from 'react'
import { changeDay } from '../../domain/calendar/planWeek.js'
import * as service from '../../services/wardrobeService.js'

const FAILED = { text: 'That did not work. Please try again.' }

/*
  The memory and actions of "Your week". AppShell uses it once, and shares the
  answer with Home.
  week: null while loading, then see getYourWeek in the service
*/
export function useYourWeek() {
  const [week, setWeek] = useState(null)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Counts the requests, so that only the newest answer is used.
    let latest = 0
    function load() {
      const request = ++latest
      service.getYourWeek().then(
        (loaded) => request === latest && setWeek(loaded),
        // It stays as it was. The screens show their own errors.
        () => {},
      )
    }
    load()
    const unsubscribe = service.subscribe(load)
    return () => {
      unsubscribe()
      latest = null
    }
  }, [])

  // text: said once it is planned, with an Undo button
  async function plan(date, lookId, text) {
    try {
      const plans = await service.getPlans()
      await service.savePlans(changeDay(plans, date, { lookId }))
      setToast({
        text,
        onUndo: () => service.savePlans(plans).catch(() => setToast(FAILED)),
      })
    } catch {
      setToast(FAILED)
    }
  }

  // For a message that must stay while the screen changes.
  const say = useCallback((text) => setToast({ text }), [])

  return { week, toast, closeToast, plan, say }
}
