import { generateLooks } from '../outfit/generateLooks.js'
import { getLookPieces, keepOnePerOutfit } from '../outfit/look.js'
import { matchesPreferences } from '../outfit/matchPieces.js'
import { scoreLook } from '../outfit/scoreLook.js'

// A look counts when none of these found a problem.
const RULES = ['occasion', 'warmth', 'season', 'colors']

/*
  The looks that one more piece would make possible. It really puts the piece
  in the wardrobe and keeps the looks made with it that suit at least one of the
  situations. Nothing is made with a colour the person avoids.

  situations: [{ occasion, weather }]
*/
export function findNewLooks(piece, pieces, context, situations) {
  if (!matchesPreferences(piece, context.preferences)) return []

  // Clothes in the laundry come back, so they count as wearable here.
  const others = pieces
    .filter(({ category }) => category !== piece.category)
    .filter((other) => matchesPreferences(other, context.preferences))
    .map((other) =>
      other.availability === 'laundry'
        ? { ...other, availability: 'available' }
        : other,
    )
  const suits = (look) =>
    situations.some((situation) =>
      scoreLook(look, { ...context, ...situation }).reasons.every(
        ({ rule, ok }) => ok || !RULES.includes(rule),
      ),
    )
  return generateLooks([...others, piece]).filter(
    (look) => getLookPieces(look).includes(piece) && suits(look),
  )
}

// The best few of some looks, each with a different main outfit.
export function pickExamples(looks, context, count) {
  const ranked = looks
    .map((look) => ({ look, score: scoreLook(look, context).score }))
    .toSorted((a, b) => b.score - a.score)
    .map(({ look }) => look)
  return keepOnePerOutfit(ranked).slice(0, count)
}
