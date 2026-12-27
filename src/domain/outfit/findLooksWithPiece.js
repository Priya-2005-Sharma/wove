import { recommendLooks } from './recommendLooks.js'

/*
  The best looks that use one piece, as part of the outfit or as the bag or
  accessory beside it. Each has a different main outfit (a dress, or a top and
  bottom), so the answer is not the same clothes with other shoes.
*/
export function findLooksWithPiece(pieceId, pieces, context, limit = 3) {
  const found = []
  const outfitsUsed = new Set()

  for (const look of recommendLooks(pieces, context, Infinity)) {
    const { slots, extras } = look
    const parts = [...Object.values(slots), ...Object.values(extras)]
    const outfit = [slots.dress, slots.top, slots.bottom]
      .map((piece) => piece?.id)
      .join()

    if (!parts.some((piece) => piece?.id === pieceId)) continue
    if (outfitsUsed.has(outfit)) continue
    outfitsUsed.add(outfit)
    found.push(look)
  }
  return found.slice(0, limit)
}
