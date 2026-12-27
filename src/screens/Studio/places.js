import { EXTRA_PLACES, getPieceAt } from '../../domain/outfit/buildLook.js'
import { CATEGORIES } from '../../domain/catalog.js'

// The piece in any place, also for the bag and accessory, or null.
export function getOutfitPiece({ look, extras }, place) {
  return EXTRA_PLACES.includes(place) ? extras[place] : getPieceAt(look, place)
}

// "Dress" when a dress is in the top's place, otherwise the place itself.
export function getPlaceLabel(place, piece) {
  return CATEGORIES[piece?.category ?? place].label
}
