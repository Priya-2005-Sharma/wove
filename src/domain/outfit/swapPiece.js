import { createLook } from './look.js'
import { matchesPreferences } from './matchPieces.js'
import { pickExtras } from './pickExtras.js'
import { scoreLook } from './scoreLook.js'

/*
  Changes one piece of a look and keeps the rest. It takes the next available
  piece in wardrobe order and starts again at the end, so swapping repeatedly
  shows every option once. A layer is optional, so "no layer" is an option too.
  Gives null when there is nothing to swap to.
*/
export function swapPiece(look, slot, pieces, context) {
  const current = look.slots[slot]
  const options = pieces.filter(
    (piece) =>
      piece.category === slot &&
      piece.availability === 'available' &&
      matchesPreferences(piece, context.preferences),
  )
  if (slot === 'layer') options.push(null)

  const position = options.findIndex((piece) => piece?.id === current?.id)
  const next = options[(position + 1) % options.length]
  if (next === undefined || next?.id === current?.id) return null

  const swapped = createLook({ ...look.slots, [slot]: next })
  return {
    ...swapped,
    ...scoreLook(swapped, context),
    extras: pickExtras(swapped, pieces, context),
  }
}
