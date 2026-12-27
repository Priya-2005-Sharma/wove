import { useEffect, useState } from 'react'
import * as service from '../../services/wardrobeService.js'

async function fetchWardrobe() {
  const [pieces, daysSinceWorn, timesWorn] = await Promise.all([
    service.getPieces(),
    service.getDaysSinceWornByPiece(),
    service.getTimesWornByPiece(),
  ])
  return { pieces, wear: { daysSinceWorn, timesWorn } }
}

// wardrobe: null while loading, then { pieces, wear }
export function useWardrobe() {
  const [wardrobe, setWardrobe] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)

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

  return { wardrobe, hasFailed }
}
