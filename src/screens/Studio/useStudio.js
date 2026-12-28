import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  bringBackForgotten,
  EXTRA_PLACES,
  getFirstLook,
  getNextLook,
  getPlace,
} from '../../domain/outfit/buildLook.js'
import { generateLooks } from '../../domain/outfit/generateLooks.js'
import { useHistory } from '../../hooks/useHistory.js'
import * as service from '../../services/wardrobeService.js'

// wishes: what the address asks for: { look, piece, occasion, weather }
async function fetchStudio({ occasion, weather }) {
  const [pieces, missing, savedLooks, context] = await Promise.all([
    service.getPieces(),
    service.getMissingPieces(),
    service.getSavedLooks(),
    service
      .getLookContext({ occasion, weather })
      // The address may name an occasion that does not exist.
      .catch(() => service.getLookContext()),
  ])
  return {
    pieces,
    missing,
    savedLooks,
    context,
    lookCount: generateLooks(pieces).length,
  }
}

/*
  Look Studio's memory and actions.
  studio: null while loading, then what does not change with each press
  outfit: what is on the canvas, and what undo goes back to:
    { look, extras: { bag, accessory }, offsets: { top: { x, y } } }
*/
export function useStudio() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [wishes] = useState(() => Object.fromEntries(searchParams))
  const [studio, setStudio] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [{ past, present: outfit, future }, dispatch] = useHistory()
  const [place, setPlace] = useState('top')
  const [pins, setPins] = useState([])
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Set when the person leaves before the answer arrives.
    let isIgnored = false

    function open(loaded) {
      const { pieces, context } = loaded
      const first = getFirstLook(
        { lookId: wishes.look, pieceId: wishes.piece },
        pieces,
        context,
      )
      if (first) {
        const { look, extras, isAsked } = first
        dispatch({ type: 'start', value: { look, extras, offsets: {} } })
        const piece = pieces.find(({ id }) => id === wishes.piece)
        if (piece && isAsked) {
          // Building around a piece: it stays while the rest changes.
          setPlace(getPlace(piece))
          setPins([getPlace(piece)])
        }
        if (!isAsked) {
          setToast({ text: 'That is not possible right now. Here’s another.' })
        }
      }
      setStudio(loaded)
    }

    fetchStudio(wishes).then(
      (loaded) => !isIgnored && open(loaded),
      () => !isIgnored && setHasFailed(true),
    )
    return () => {
      isIgnored = true
    }
  }, [wishes, dispatch])

  // Keeps the look in the address, so that leaving and coming back, or
  // reloading, opens the same one.
  const lookId = outfit?.look.id
  const context = studio?.context
  useEffect(() => {
    if (!lookId || !context || searchParams.get('look') === lookId) return
    setSearchParams(
      {
        look: lookId,
        occasion: context.occasion.id,
        weather: context.weather.id,
      },
      { replace: true, preventScrollReset: true },
    )
  }, [lookId, context, searchParams, setSearchParams])

  function change(changes) {
    dispatch({ type: 'change', value: { ...outfit, ...changes } })
  }

  // Shows a recommended look with its own bag and accessory, except pinned ones.
  function showLook(look) {
    const extras = { ...look.extras }
    for (const extra of EXTRA_PLACES) {
      if (pins.includes(extra)) extras[extra] = outfit.extras[extra]
    }
    change({ look, extras, offsets: {} })
  }

  function showAnother() {
    const next = getNextLook(outfit.look, pins, studio.pieces, context)
    if (next) showLook(next)
    else setToast({ text: 'Nothing else fits what you keep.' })
  }

  function showForgotten() {
    const found = bringBackForgotten(outfit.look, pins, studio.pieces, context)
    if (!found) {
      setToast({ text: 'Nothing left behind to bring back.' })
      return
    }
    setPlace(found.place)
    showLook(found.look)
  }

  function togglePin() {
    setPins(
      pins.includes(place)
        ? pins.filter((pin) => pin !== place)
        : [...pins, place],
    )
  }

  async function toggleSaved() {
    const isSaved = studio.savedLooks.some((saved) => saved.lookId === lookId)
    try {
      const savedLooks = isSaved
        ? await service.removeSavedLook(lookId)
        : await service.saveLook(lookId)
      setStudio((current) => ({ ...current, savedLooks }))
    } catch {
      setToast({ text: 'That did not work. Please try again.' })
    }
  }

  return {
    studio,
    hasFailed,
    outfit,
    place,
    pins,
    toast,
    closeToast,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    actions: {
      setPlace,
      togglePin,
      toggleSaved,
      showToast: setToast,
      showAnother,
      showForgotten,
      undo: () => dispatch({ type: 'undo' }),
      redo: () => dispatch({ type: 'redo' }),
      setLook: (look) => look.id !== lookId && change({ look }),
      setExtra: (extra, piece) =>
        outfit.extras[extra]?.id !== piece?.id &&
        change({ extras: { ...outfit.extras, [extra]: piece } }),
      move: (moved, offset) =>
        change({ offsets: { ...outfit.offsets, [moved]: offset } }),
      tidy: () => change({ offsets: {} }),
    },
  }
}
