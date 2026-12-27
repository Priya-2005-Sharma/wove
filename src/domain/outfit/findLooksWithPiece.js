import { keepOnePerOutfit } from './look.js'
import { recommendLooks } from './recommendLooks.js'

/*
  The best looks that use one piece, as part of the outfit or as the bag or
  accessory beside it. Each has a different main outfit (a dress, or a top and
  bottom), so the answer is not the same clothes with other shoes.
*/
export function findLooksWithPiece(pieceId, pieces, context, limit = 3) {
  const found = recommendLooks(pieces, context, Infinity).filter((look) =>
    [...Object.values(look.slots), ...Object.values(look.extras)].some(
      (piece) => piece?.id === pieceId,
    ),
  )
  return keepOnePerOutfit(found).slice(0, limit)
}
