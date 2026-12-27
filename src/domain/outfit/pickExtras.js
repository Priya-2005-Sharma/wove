import { createLook, getLookPieces } from './look.js'
import {
  matchesOccasion,
  matchesPreferences,
  matchesWeather,
} from './matchPieces.js'
import { getAverageFormality } from './scoreLook.js'
import { findClashes } from './validateLook.js'

/*
  Finishes a look with one bag and one accessory. Both are optional, so either
  can be null. They are kept beside the look, not inside it: its id and score
  stay the same when the bag changes.
*/
export function pickExtras(look, pieces, context) {
  return {
    bag: pickOne('bag', look, pieces, context),
    accessory: pickOne('accessory', look, pieces, context),
  }
}

// The piece closest to the look's formality, out of those that suit the day and
// do not add a clash. A tie goes to the lower id.
function pickOne(category, look, pieces, context) {
  const formality = getAverageFormality(getLookPieces(look))
  const distance = (piece) => Math.abs(piece.formality - formality)

  const [best] = pieces
    .filter(
      (piece) =>
        piece.category === category &&
        piece.availability === 'available' &&
        matchesWeather(piece, context.weather) &&
        matchesOccasion(piece, context.occasion) &&
        matchesPreferences(piece, context.preferences) &&
        !addsClash(category, piece, look),
    )
    .sort((a, b) => distance(a) - distance(b) || (a.id < b.id ? -1 : 1))
  return best ?? null
}

function addsClash(category, piece, look) {
  const withPiece = createLook({ ...look.slots, [category]: piece })
  return findClashes(withPiece).length > findClashes(look).length
}
