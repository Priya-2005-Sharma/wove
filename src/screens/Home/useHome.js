import { useCallback, useEffect, useRef, useState } from 'react'
import { COMFORT } from '../../domain/catalog.js'
import { getExtraIds } from '../../domain/outfit/look.js'
import * as wardrobe from '../../services/wardrobeService.js'

// What Home shows for one occasion and weather.
async function fetchDay(choices) {
  const [looks, missing, savedLooks, wornToday, daysSinceWorn] =
    await Promise.all([
      wardrobe.getRecommendedLooks(choices),
      wardrobe.getMissingPieces(),
      wardrobe.getSavedLooks(),
      wardrobe.getWornToday(),
      wardrobe.getDaysSinceWornByPiece(),
    ])
  return { looks, missing, savedLooks, wornToday, daysSinceWorn }
}

// askedLookId: a look to show first, or null
async function fetchHome(askedLookId) {
  const [occasions, weatherOptions, preferences] = await Promise.all([
    wardrobe.getOccasions(),
    wardrobe.getWeatherOptions(),
    wardrobe.getPreferences(),
  ])
  const choices = {
    occasion: preferences.preferredOccasions[0] ?? occasions[0].id,
    weather: preferences.usualWeather,
    style: preferences.style,
  }
  const [day, asked] = await Promise.all([
    fetchDay(choices),
    askedLookId && wardrobe.getLook(askedLookId, choices),
  ])

  // Otherwise start with the look worn today, if it is still in the list.
  const worn = day.looks.find((look) => look.id === day.wornToday?.lookId)
  return {
    occasions,
    weatherOptions,
    learnsFromFeedback: preferences.learnFromFeedback,
    choices,
    ...day,
    look: asked || (worn ?? day.looks[0] ?? null),
  }
}

function describeRejection(hasAnother, learnsFromFeedback) {
  const answer = hasAnother ? 'Noted. Here’s another.' : 'Noted.'
  return learnsFromFeedback
    ? answer
    : `${answer} Learning is off, so this is only for today.`
}

/*
  Home's memory and actions, kept apart from how Home looks.
  home: null while loading, then everything the screen shows.
*/
export function useHome(askedLookId) {
  const [home, setHome] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [toast, setToast] = useState(null)
  const latestRequest = useRef(0)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Set when the person leaves before the answer arrives.
    let isIgnored = false
    fetchHome(askedLookId).then(
      (loaded) => !isIgnored && setHome(loaded),
      () => !isIgnored && setHasFailed(true),
    )
    return () => {
      isIgnored = true
    }
  }, [askedLookId])

  // Runs an action, then adds what it returns to what is on screen.
  async function update(action) {
    try {
      const changes = await action()
      setHome((current) => ({ ...current, ...changes }))
    } catch {
      setToast({ text: 'That did not work. Please try again.' })
    }
  }

  // The same, for actions that change the look. If a newer one has started, a
  // slow old answer is thrown away so it cannot replace the newer look.
  function updateLook(action) {
    const request = ++latestRequest.current
    return update(async () => {
      const changes = await action()
      return request === latestRequest.current ? changes : {}
    })
  }

  function showLook(look) {
    latestRequest.current++
    setHome((current) => ({ ...current, look }))
  }

  // step: 1 for the next look, -1 for the previous one. It goes round.
  function moveBy(step) {
    const { looks, look } = home
    const position = looks.findIndex((item) => item.id === look.id)
    const start = position === -1 && step === -1 ? 0 : position
    showLook(looks[(start + step + looks.length) % looks.length])
  }

  // changes: { occasion }, { weather } or { style }
  function choose(changes) {
    const previous = home.choices
    const choices = { ...previous, ...changes }
    setHome((current) => ({ ...current, choices }))
    return updateLook(async () => {
      try {
        if (changes.style) await wardrobe.updatePreferences(changes)
        const day = await fetchDay(choices)
        return { ...day, look: day.looks[0] ?? null }
      } catch (error) {
        setHome((current) => ({ ...current, choices: previous }))
        throw error
      }
    })
  }

  function swap(slot) {
    const { look, choices } = home
    return updateLook(async () => {
      const swapped = await wardrobe.swapPiece(look.id, slot, choices)
      if (swapped) return { look: swapped }
      setToast({ text: 'That is your only one. Add another to swap it.' })
      return {}
    })
  }

  function toggleSaved() {
    const { look, savedLooks } = home
    const isSaved = savedLooks.some((saved) => saved.lookId === look.id)
    return update(async () => ({
      savedLooks: isSaved
        ? await wardrobe.removeSavedLook(look.id)
        : await wardrobe.saveLook(look.id),
    }))
  }

  function toggleWorn() {
    const { look, choices } = home
    const extraIds = getExtraIds(look)
    return update(async () => ({
      wornToday: await wardrobe.toggleWornToday(
        look.id,
        choices.occasion,
        extraIds,
      ),
      daysSinceWorn: await wardrobe.getDaysSinceWornByPiece(),
    }))
  }

  // How today's look felt: a key of COMFORT, or null to take it back. It changes
  // what is suggested, but the look on screen stays.
  function rate(comfort) {
    const { choices, wornToday, learnsFromFeedback } = home
    const shift = comfort ? COMFORT[comfort].warmthShift : 0
    return updateLook(async () => {
      await wardrobe.setComfort(wornToday.id, comfort)
      if (shift !== 0 && learnsFromFeedback) {
        setToast({
          text: `${shift > 0 ? 'Warmer' : 'Lighter'} picks from now on`,
          onUndo: () => rate(null),
        })
      }
      return fetchDay(choices)
    })
  }

  // Says why a look is wrong and shows another. Undo brings it back.
  function reject(reason) {
    const { look, choices, learnsFromFeedback } = home
    const { occasion, weather } = choices
    return updateLook(async () => {
      const entry = await wardrobe.addFeedback({
        lookId: look.id,
        reaction: 'rejected',
        reason,
        occasion,
        weather,
      })
      const day = await fetchDay(choices)
      setToast({
        text: describeRejection(day.looks.length > 0, learnsFromFeedback),
        onUndo: () =>
          updateLook(async () => {
            await wardrobe.removeFeedback(entry.id)
            return { ...(await fetchDay(choices)), choices, look }
          }),
      })
      return { ...day, look: day.looks[0] ?? null }
    })
  }

  return {
    home,
    hasFailed,
    toast,
    closeToast,
    actions: {
      showLook,
      showToast: setToast,
      moveBy,
      choose,
      swap,
      toggleSaved,
      toggleWorn,
      rate,
      reject,
    },
  }
}
