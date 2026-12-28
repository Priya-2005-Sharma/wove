import { LONG_UNWORN, RARELY_WORN } from '../catalog.js'
import { getLookPieces, keepOnePerOutfit } from '../outfit/look.js'
import { recommendLooks } from '../outfit/recommendLooks.js'
import { getDaysSinceWorn } from '../outfit/scoreLook.js'
import { countWears } from './countWears.js'
import { suggestAddition } from './suggestAddition.js'

/*
  Everything the Insights screen shows, worked out from the pieces and the wear
  history. Archived pieces are left out.

  situations: the occasions and weather to count new looks for, as
              [{ occasion, weather }]
  Gives:
    hasPieces, hasWears
    wears      see listWears
    pairings   see listPairings
    untouched  see findUntouched
    addition   see suggestAddition
*/
export function readInsights(pieces, context, situations) {
  const inUse = pieces.filter(({ availability }) => availability !== 'archived')
  const ranked = recommendLooks(inUse, context, Infinity)
  const wears = listWears(inUse, context)
  return {
    hasPieces: inUse.length > 0,
    hasWears: wears.some(({ times }) => times > 0),
    wears,
    pairings: listPairings(ranked, context),
    untouched: findUntouched(inUse, ranked, context),
    // Archived pieces count here: they are owned, so not worth buying again.
    addition: suggestAddition(pieces, context, situations),
  }
}

// Every piece, most worn first: [{ piece, times, isRare }]
function listWears(pieces, { wearHistory }) {
  const counts = countWears(wearHistory)
  return pieces
    .map((piece) => {
      const times = counts[piece.id] ?? 0
      return { piece, times, isRare: times < RARELY_WORN }
    })
    .toSorted((a, b) => b.times - a.times)
}

/*
  A pairing is a top with a bottom, or a dress. Each comes once, in its best
  look: [{ look, isWorn }]. It counts as worn with any layer or shoes.
*/
function listPairings(ranked, { wearHistory }) {
  return keepOnePerOutfit(ranked).map((look) => {
    const { dress, top, bottom } = look.slots
    const ids = [dress, top, bottom].filter(Boolean).map(({ id }) => id)
    const isWorn = wearHistory.some(({ pieceIds }) =>
      ids.every((id) => pieceIds.includes(id)),
    )
    return { look, isWorn }
  })
}

/*
  The piece that has waited longest, with the best look for it:
  { piece, days, look }. Days is null for a piece that was never worn: those
  only come up when no worn piece has waited long. Shoes are left out, as in the
  design. Gives null when there is nothing, or no wear history to judge by.
*/
function findUntouched(pieces, ranked, context) {
  if (context.wearHistory.length === 0) return null

  const waiting = pieces
    .filter(({ category }) => category !== 'shoes')
    .map((piece) => ({ piece, days: getDaysSinceWorn(piece, context) }))
  const candidates = [
    ...waiting
      .filter(({ days }) => days >= LONG_UNWORN && days !== Infinity)
      .toSorted((a, b) => b.days - a.days),
    ...waiting
      .filter(({ days }) => days === Infinity)
      .map(({ piece }) => ({ piece, days: null })),
  ]
  for (const { piece, days } of candidates) {
    // Laundry, bags and accessories are in no look, so they are passed over.
    const look = ranked.find((item) => getLookPieces(item).includes(piece))
    if (look) return { piece, days, look }
  }
  return null
}
