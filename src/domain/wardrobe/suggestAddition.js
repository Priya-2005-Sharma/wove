import { CATEGORIES } from '../catalog.js'
import { generateLooks } from '../outfit/generateLooks.js'
import { getLookPieces } from '../outfit/look.js'
import { matchesPreferences } from '../outfit/matchPieces.js'
import { scoreLook } from '../outfit/scoreLook.js'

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

// A look counts when none of these found a problem.
const RULES = ['occasion', 'warmth', 'season', 'colors']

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

  It really puts each idea in the wardrobe and counts the looks made with it
  that suit at least one of the situations. Colours the person avoids are left
  out, and so is anything they already own in that colour.

  situations: [{ occasion, weather }]
*/
export function suggestAddition(pieces, context, situations) {
  // Clothes in the laundry come back, so they count as wearable here.
  const wearable = pieces
    .filter((piece) => matchesPreferences(piece, context.preferences))
    .map((piece) =>
      piece.availability === 'laundry'
        ? { ...piece, availability: 'available' }
        : piece,
    )
  const isOwned = ({ category, primaryColor }) =>
    pieces.some(
      (piece) =>
        piece.category === category && piece.primaryColor === primaryColor,
    )
  const suits = (look) =>
    situations.some((situation) =>
      scoreLook(look, { ...context, ...situation }).reasons.every(
        ({ rule, ok }) => ok || !RULES.includes(rule),
      ),
    )

  let best = null
  for (const idea of IDEAS) {
    for (const color of IDEA_COLORS) {
      const piece = createPiece(idea, color)
      if (isOwned(piece) || !matchesPreferences(piece, context.preferences)) {
        continue
      }
      const others = wearable.filter(
        ({ category }) => category !== idea.category,
      )
      const lookCount = generateLooks([...others, piece]).filter(
        (look) => getLookPieces(look).includes(piece) && suits(look),
      ).length
      if (lookCount > (best?.lookCount ?? 0)) {
        best = { category: idea.category, name: idea.name, color, lookCount }
      }
    }
  }
  return best
}
