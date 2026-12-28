import { useCallback, useEffect, useState } from 'react'
import { changeTaste } from '../../domain/wardrobe/colorTaste.js'
import * as service from '../../services/wardrobeService.js'
import { forgetPhoto } from '../AddClothes/readPhoto.js'

/*
  The memory and actions of Profile.
  profile: null while loading, then see getProfile in the service
*/
export function useProfile() {
  const [profile, setProfile] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Counts the requests, so that only the newest answer is used.
    let latest = 0
    function load() {
      const request = ++latest
      service.getProfile().then(
        (loaded) => {
          if (request !== latest) return
          setProfile(loaded)
          setHasFailed(false)
        },
        () => request === latest && setHasFailed(true),
      )
    }
    load()
    // Every change below announces itself, which loads the profile again.
    const unsubscribe = service.subscribe(load)
    return () => {
      unsubscribe()
      latest = null
    }
  }, [])

  async function attempt(change) {
    try {
      await change()
    } catch {
      setToast({ text: 'That did not work. Please try again.' })
    }
  }

  return {
    profile,
    hasFailed,
    toast,
    closeToast,
    actions: {
      chooseStyle: (style) =>
        attempt(() => service.updatePreferences({ style })),

      changeColor: (color) =>
        attempt(() =>
          service.updatePreferences(changeTaste(profile.preferences, color)),
        ),

      setLearning: (learnFromFeedback) =>
        attempt(() => service.updatePreferences({ learnFromFeedback })),

      forget: () =>
        attempt(async () => {
          const forgotten = await service.forgetAnswers()
          setToast({
            text: 'Forgotten',
            onUndo: () => attempt(() => service.restoreAnswers(forgotten)),
          })
        }),

      deleteAll: () =>
        attempt(async () => {
          const pieces = await service.getPieces()
          await service.deleteAllPieces()
          // There is no undo, so the photos can go for good.
          for (const { originalImage } of pieces) forgetPhoto(originalImage)
          setToast({ text: 'All your pieces are gone' })
        }),

      restoreSamples: () => attempt(service.restoreSamples),
    },
  }
}
