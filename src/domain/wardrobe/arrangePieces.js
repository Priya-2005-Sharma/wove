import { COLORS } from '../catalog.js'

export const ALL = 'all'
export const ARCHIVED = 'archived'

// show: "all", "archived" or a category. Archived pieces are put away, so they
// only appear under "archived". Pieces in the laundry stay with the others.
export function filterPieces(pieces, show) {
  if (show === ARCHIVED) {
    return pieces.filter((piece) => piece.availability === ARCHIVED)
  }
  return pieces.filter(
    (piece) =>
      piece.availability !== ARCHIVED &&
      (show === ALL || piece.category === show),
  )
}

const colorOrder = Object.keys(COLORS)

// Each rule gives a piece a number, and lower numbers come first.
// wear: { daysSinceWorn, timesWorn }, each with a number per piece id.
const rankings = {
  color: (piece) => colorOrder.indexOf(piece.primaryColor),
  // A piece that was never worn has waited longest of all.
  unworn: (piece, wear) => -(wear.daysSinceWorn[piece.id] ?? Infinity),
  worn: (piece, wear) => -(wear.timesWorn[piece.id] ?? 0),
}

// order: "added" keeps the order the pieces came in. Pieces with the same
// number also keep that order, because JavaScript's sort is stable.
export function sortPieces(pieces, order, wear) {
  const rank = rankings[order]
  if (!rank) return [...pieces]
  return pieces.toSorted((a, b) => {
    const [first, second] = [rank(a, wear), rank(b, wear)]
    // Not "first - second": Infinity - Infinity is not a number.
    if (first === second) return 0
    return first < second ? -1 : 1
  })
}
