import { CATEGORIES } from '../catalog.js'
import { findNewLooks } from './findNewLooks.js'

/*
  The pieces to try out, from the Variant B design: something simple in each
  category, in a colour that goes with anything.
*/
const IDEAS = [
  { category: 'top', name: 'top', warmth: 1, formality: 1.6 },
  { category: 'bottom', name: 'trousers', warmth: 1, formality: 1.8 },
  { category: 'layer', name: 'layer', warmth: 2, formality: 1.8 },
  { category: 'shoes', name: 'shoes', warmth: 1, formality: 1.8 },
]
const IDEA_COLORS = ['navy', 'white', 'black']

function createPiece({ category, name, warmth, formality }, color) {
  return {
    id: 'idea',
    name,
    category,
    subcategory: CATEGORIES[category].subcategories[0],
    primaryColor: color,
    secondaryColor: null,
    pattern: 'solid',
    warmth,
    formality,
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    availability: 'available',
  }
}

/*
  The one new piece that would add the most looks:
  { category, name, color, lookCount }. Null when nothing would add any.

  Each idea is counted with findNewLooks, which leaves out colours the person
  avoids. Anything they already own in that colour is left out too.

  situations: [{ occasion, weather }]
*/
export function suggestAddition(pieces, context, situations) {
  const isOwned = ({ category, primaryColor }) =>
    pieces.some(
      (piece) =>
        piece.category === category && piece.primaryColor === primaryColor,
    )
  let best = null
  for (const idea of IDEAS) {
    for (const color of IDEA_COLORS) {
      const piece = createPiece(idea, color)
      if (isOwned(piece)) continue
      const lookCount = findNewLooks(piece, pieces, context, situations).length
      if (lookCount > (best?.lookCount ?? 0)) {
        best = { category: idea.category, name: idea.name, color, lookCount }
      }
    }
  }
  return best
}
