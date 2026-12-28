import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getMissingCategories } from '../../domain/outfit/generateLooks.js'
import * as service from '../../services/wardrobeService.js'
import { forgetPhoto } from '../AddClothes/readPhoto.js'

export const STEPS = ['Places', 'Feel', 'Colours', 'Weather', 'Clothes']
const LAST = STEPS.length - 1

const firstAnswers = {
  occasions: ['office'], // the first one is what Home opens with
  style: 'relaxed',
  avoidedColors: [],
  weather: 'cool',
  pieceIds: [],
}

// Adds an id to a list, or takes it out.
export function toggle(ids, id) {
  return ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
}

// What is still needed before leaving a step, or null when it is ready.
export function getNeed(step, answers, pieces) {
  if (step === 0 && answers.occasions.length === 0) return 'Pick at least one.'
  if (step === LAST) {
    const chosen = pieces.filter(({ id }) => answers.pieceIds.includes(id))
    if (getMissingCategories(chosen).length > 0) {
      return 'Pick a top, a bottom and shoes first.'
    }
  }
  return null
}

// Whether the colours someone never wears leave no look in the first pieces.
export function rulesOutAll(pieces, avoidedColors) {
  const allowed = pieces.filter(
    ({ primaryColor }) => !avoidedColors.includes(primaryColor),
  )
  return getMissingCategories(allowed).length > 0
}

// What Home says when Setup is done.
export function describeStart(pieceCount, lookCount, occasion) {
  const looks = lookCount === 1 ? '1 look' : `${lookCount} looks`
  const start = `${pieceCount} pieces, ${looks}.`
  return lookCount === 0
    ? `${start} Your colours rule them all out.`
    : `${start} This is the best one for ${occasion.phrase}.`
}

/*
  Setup's memory and actions. Nothing is saved until the last step.
  setup: null while loading, then see getSetup in the service
*/
export function useSetup() {
  const navigate = useNavigate()
  const [setup, setSetup] = useState(null)
  const [answers, setAnswers] = useState(firstAnswers)
  const [step, setStep] = useState(0)
  const [showNeed, setShowNeed] = useState(false)
  const [error, setError] = useState(null)
  const isFinishing = useRef(false)

  useEffect(() => {
    service.getSetup().then(setSetup, () =>
      setError('Setup could not load. Please reload the page.'),
    )
  }, [])

  const need = setup && getNeed(step, answers, setup.pieces)

  function goTo(next) {
    // Going back is always possible.
    if (next > step && need) return setShowNeed(true)
    setShowNeed(false)
    setStep(next)
  }

  async function finish(pieceIds, openNext) {
    if (isFinishing.current) return
    isFinishing.current = true
    try {
      const oldPieces = await service.getPieces()
      const lookCount = await service.finishSetup({ ...answers, pieceIds })
      // The old clothes are gone, so their photos can go too.
      for (const { originalImage } of oldPieces) forgetPhoto(originalImage)
      openNext(lookCount)
    } catch {
      isFinishing.current = false
      setError('That did not work. Please try again.')
    }
  }

  return {
    setup,
    answers,
    step,
    need,
    showNeed,
    error,
    actions: {
      // changes: such as { weather: 'hot' }
      answer: (changes) => setAnswers({ ...answers, ...changes }),
      goTo,
      next() {
        if (step < LAST || need) return goTo(step + 1)
        const { occasions, pieceIds } = answers
        const occasion = setup.occasions.find(({ id }) => id === occasions[0])
        return finish(pieceIds, (lookCount) =>
          navigate('/home', {
            state: {
              message: describeStart(pieceIds.length, lookCount, occasion),
            },
          }),
        )
      },
      // Starts with an empty wardrobe, to fill with photos.
      useOwnPhotos: () => finish([], () => navigate('/wardrobe/add')),
    },
  }
}
