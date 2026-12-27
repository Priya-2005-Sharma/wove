import { placeholderShapes } from './placeholderShapes.js'

// The picture to show for a piece: the cleaned-up photo if there is one,
// otherwise the photo as it was added, otherwise null.
export function getPhoto(piece) {
  return piece.processedImage ?? piece.originalImage ?? null
}

export function usesPlaceholder(piece) {
  return !getPhoto(piece) && Object.hasOwn(placeholderShapes, piece.subcategory)
}
