import { getLookPieces, keepOnePerOutfit } from '../outfit/look.js'
import { recommendLooks } from '../outfit/recommendLooks.js'

const STARTS_TO_TRY = 8

/*
  Packs as few pieces as possible, with another outfit for every day.
  A trip of 4 nights has 5 days.

  It starts with a good look, then keeps adding the look that needs the fewest
  extra pieces. Another start can end with a smaller bag, so it tries several.
  Gives { looks, pieces }. There are fewer looks than days in a small wardrobe.
*/
export function packTrip(nights, pieces, context) {
  const ranked = recommendLooks(pieces, context, Infinity)
  const bags = keepOnePerOutfit(ranked)
    .slice(0, STARTS_TO_TRY)
    .map((start) => packFrom(start, ranked, nights + 1))

  // toSorted keeps the order of equals, so the better start wins a tie.
  const [best] = bags.toSorted(
    (a, b) =>
      b.looks.length - a.looks.length || a.pieces.length - b.pieces.length,
  )
  return best ?? { looks: [], pieces: [] }
}

function packFrom(start, ranked, days) {
  const looks = [start]
  const packed = new Map(getLookPieces(start).map((piece) => [piece.id, piece]))
  const countNew = (look) =>
    getLookPieces(look).filter((piece) => !packed.has(piece.id)).length

  while (looks.length < days) {
    // Looks with an outfit that is already packed are left out.
    const options = ranked.filter(
      (look) => keepOnePerOutfit([...looks, look]).length > looks.length,
    )
    if (options.length === 0) break
    const next = options.reduce((best, look) =>
      countNew(look) < countNew(best) ? look : best,
    )
    looks.push(next)
    for (const piece of getLookPieces(next)) packed.set(piece.id, piece)
  }
  return { looks, pieces: [...packed.values()] }
}
