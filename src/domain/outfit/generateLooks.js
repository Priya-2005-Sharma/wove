import { createLook } from './look.js'
import { validateLook } from './validateLook.js'

/*
  Every wearable combination of the available pieces:
    (each top with each bottom, plus each dress)
      x (no layer, plus each layer)
      x (each pair of shoes)

  Bags and accessories are left out on purpose. They go with almost anything, so
  including them would repeat each look many times. pickExtras.js adds them.
*/
export function generateLooks(pieces, rejectedLookIds = []) {
  if (!Array.isArray(pieces)) throw new TypeError('pieces must be a list')

  const inCategory = (category) =>
    pieces.filter((piece) => piece.category === category)

  const bases = inCategory('dress').map((dress) => ({ dress }))
  for (const top of inCategory('top')) {
    for (const bottom of inCategory('bottom')) {
      bases.push({ top, bottom })
    }
  }

  // A Map keeps one look per id, so a piece listed twice adds no duplicates.
  const looks = new Map()
  for (const base of bases) {
    for (const layer of [null, ...inCategory('layer')]) {
      for (const shoes of inCategory('shoes')) {
        const look = createLook({ ...base, layer, shoes })
        looks.set(look.id, look)
      }
    }
  }

  // validateLook removes anything with a piece that is not available.
  return [...looks.values()].filter(
    (look) => validateLook(look).isValid && !rejectedLookIds.includes(look.id),
  )
}

// What this wardrobe still needs before it can make a look, such as ['shoes'].
// An empty list means it can. Useful for telling someone what to add.
export function getMissingCategories(pieces) {
  const has = (category) =>
    pieces.some(
      (piece) =>
        piece.category === category && piece.availability === 'available',
    )
  const needed = has('dress') ? ['shoes'] : ['top', 'bottom', 'shoes']
  return needed.filter((category) => !has(category))
}
