import { getLikedEntries, getWarmthShift } from '../outfit/scoreLook.js'

/*
  What Wove has learned from someone's answers, in the way the outfit rules use
  them:
    favorite     the piece in most looks they liked, or null
    warmthShift  above 0 when they want warmer looks, below 0 for lighter ones
    canForget    whether there are any answers to forget
*/
export function readLearning(pieces, context) {
  const { feedback, wearHistory } = context
  const liked = getLikedEntries(context)

  let favorite = null
  let most = 0
  for (const piece of pieces) {
    const times = liked.filter(({ pieceIds }) => pieceIds.includes(piece.id))
    if (times.length > most) {
      favorite = piece
      most = times.length
    }
  }
  return {
    favorite,
    warmthShift: getWarmthShift(context),
    canForget:
      feedback.length > 0 || wearHistory.some(({ comfort }) => comfort),
  }
}
