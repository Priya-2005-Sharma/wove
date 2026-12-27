import { useCallback, useEffect, useState } from 'react'
import * as service from '../../services/wardrobeService.js'

async function fetchWardrobe() {
  const [pieces, daysSinceWorn, timesWorn] = await Promise.all([
    service.getPieces(),
    service.getDaysSinceWornByPiece(),
    service.getTimesWornByPiece(),
  ])
  return { pieces, wear: { daysSinceWorn, timesWorn } }
}

function describeMove(piece, availability) {
  if (availability === 'laundry') return `In the laundry: ${piece.name}`
  if (availability === 'archived') return `${piece.name} archived`
  return piece.availability === 'archived'
    ? `${piece.name} is back`
    : `Ready to wear: ${piece.name}`
}

function describeRemoval(piece, savedLooks) {
  const count = savedLooks.length
  if (count === 0) return `${piece.name} deleted`
  const looks = count === 1 ? '1 saved look' : `${count} saved looks`
  return `${piece.name} deleted, and ${looks} that used it`
}

/*
  The wardrobe's memory and actions.
  wardrobe: null while loading, then { pieces, wear }
*/
export function useWardrobe() {
  const [wardrobe, setWardrobe] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    // Set when the person leaves before the answer arrives.
    let isIgnored = false
    fetchWardrobe().then(
      (loaded) => !isIgnored && setWardrobe(loaded),
      () => !isIgnored && setHasFailed(true),
    )
    return () => {
      isIgnored = true
    }
  }, [])

  // Makes a change, then shows the wardrobe as it is now. True if it worked.
  async function update(change) {
    try {
      await change()
      setWardrobe(await fetchWardrobe())
      return true
    } catch {
      return false
    }
  }

  // Reverses a change from the message at the bottom of the screen.
  async function undo(change) {
    if (!(await update(change))) {
      setToast({ text: 'That did not work. Please try again.' })
    }
  }

  function rename(piece, name) {
    return update(() => service.renamePiece(piece.id, name))
  }

  function setAvailability(piece, availability) {
    return update(async () => {
      await service.setAvailability(piece.id, availability)
      setToast({
        text: describeMove(piece, availability),
        onUndo: () =>
          undo(() => service.setAvailability(piece.id, piece.availability)),
      })
    })
  }

  function remove(piece) {
    return update(async () => {
      const deleted = await service.deletePiece(piece.id)
      setToast({
        text: describeRemoval(piece, deleted.savedLooks),
        onUndo: () => undo(() => service.restorePiece(deleted)),
      })
    })
  }

  return {
    wardrobe,
    hasFailed,
    toast,
    closeToast,
    actions: { rename, setAvailability, remove },
  }
}
