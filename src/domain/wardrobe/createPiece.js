import { CATEGORIES, COLORS, PATTERNS, SCALE } from '../catalog.js'

const ALL_YEAR = ['spring', 'summer', 'autumn', 'winter']

// The Add clothes form does not ask how dressy a piece is, so it starts in the
// middle, as in the design.
const MIDDLE_FORMALITY = 1.5

// A first guess, which the person can change. From the design.
export function guessWarmth(category) {
  return category === 'layer' ? 3 : 1
}

// Very light clothes are for warm months, and very warm ones for cold months.
function guessSeasons(warmth) {
  if (warmth === SCALE.min) return ['spring', 'summer']
  return warmth === SCALE.max ? ['autumn', 'winter'] : ALL_YEAR
}

// "Navy trousers"
export function suggestName({ color, subcategory }) {
  return `${COLORS[color].label} ${subcategory}`
}

/*
  Turns the answers from Add clothes into a piece, still without an id. Anything
  that is not in the catalog is refused, because the outfit rules rely on it.

  draft: { category, subcategory, color, pattern, warmth, name, photo }
         warmth may be null for a guess, name may be empty, photo may be null
*/
export function createPiece(draft) {
  const { category, subcategory, color, pattern, name, photo } = draft
  const warmth = draft.warmth ?? guessWarmth(category)

  if (!CATEGORIES[category]?.subcategories.includes(subcategory)) {
    throw new Error(`Unknown kind: ${category}, ${subcategory}`)
  }
  if (!Object.hasOwn(COLORS, color)) throw new Error(`Unknown colour: ${color}`)
  if (!PATTERNS.includes(pattern)) {
    throw new Error(`Unknown pattern: ${pattern}`)
  }
  if (!(warmth >= SCALE.min && warmth <= SCALE.max)) {
    throw new Error(`Unknown warmth: ${warmth}`)
  }
  return {
    name: name.trim() || suggestName(draft),
    category,
    subcategory,
    primaryColor: color,
    secondaryColor: null,
    pattern,
    warmth,
    formality: MIDDLE_FORMALITY,
    seasons: guessSeasons(warmth),
    availability: 'available',
    originalImage: photo,
    processedImage: null,
  }
}

// A piece of the same category and colour that is not put away, or null.
export function findDuplicate(piece, pieces) {
  return (
    pieces.find(
      ({ category, primaryColor, availability }) =>
        availability !== 'archived' &&
        category === piece.category &&
        primaryColor === piece.primaryColor,
    ) ?? null
  )
}
