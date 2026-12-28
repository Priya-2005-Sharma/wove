import { COLORS, COMFORT, RAINPROOF, STYLES } from '../catalog.js'
import { daysBetween } from '../dates.js'
import { getLookPieces } from './look.js'
import {
  matchesOccasion,
  matchesPreferences,
  matchesWeather,
} from './matchPieces.js'
import { LIMITS, WEIGHTS } from './scoringWeights.js'
import { findClashes, getColors } from './validateLook.js'

/*
  Every look starts at 100. Each rule adds or removes points and says why, so
  the score is always 100 plus the points in "reasons".

  context: { occasion, weather, preferences, wearHistory, feedback, today }
*/
export function scoreLook(look, context) {
  if (!context.occasion) throw new Error('An occasion is needed to score')
  if (!context.weather) throw new Error('The weather is needed to score')
  const pieces = getLookPieces(look)

  const reasons = [
    scoreOccasion(pieces, context),
    scoreWarmth(pieces, context),
    scoreSeason(pieces, context),
    scoreColors(look, pieces),
    scoreMinimalStyle(pieces, context),
    scoreTaste(pieces, context),
    scoreWornLately(pieces, context),
    scoreRested(pieces, context),
    scoreLikes(pieces, context),
  ]
    .filter(Boolean)
    .map((reason) => ({ ...reason, points: round(reason.points) }))

  const total = reasons.reduce(
    (sum, reason) => sum + reason.points,
    WEIGHTS.start,
  )
  return { score: round(total), reasons }
}

// How close the average formality is to what the occasion and style ask for.
function scoreOccasion(pieces, { occasion, preferences }) {
  const ideal =
    occasion.formality + STYLES[preferences.style].formalityShift
  const average = getAverageFormality(pieces)
  const gap = Math.abs(average - ideal)

  const misfit = pieces.find((piece) => !matchesOccasion(piece, occasion))
  const ok = gap < LIMITS.formalityGap && !misfit

  let text = `Right for ${occasion.phrase}`
  if (misfit) {
    const isFormal = occasion.formality > LIMITS.formalOccasion
    const problem = isFormal ? 'too casual' : 'too dressy'
    text = `${misfit.name}: ${problem} for ${occasion.phrase}`
  } else if (!ok) {
    const problem = average > ideal ? 'dressy' : 'casual'
    text = `A little ${problem} for ${occasion.phrase}`
  }
  return {
    rule: 'occasion',
    ok,
    points:
      gap * WEIGHTS.formalityGap + (misfit ? WEIGHTS.wrongForOccasion : 0),
    text,
  }
}

// "Too cold" asks for warmer looks from then on, and "too warm" for lighter ones.
// Without learning, every answer is ignored.
export function getWarmthShift({ wearHistory, preferences }) {
  if (!preferences.learnFromFeedback) return 0
  return wearHistory.reduce((shift, { comfort }) => {
    const next = shift + (COMFORT[comfort]?.warmthShift ?? 0)
    return Math.max(-LIMITS.warmthShift, Math.min(LIMITS.warmthShift, next))
  }, 0)
}

// How close the total warmth is to what the temperature asks for, and to what
// this person finds comfortable.
function scoreWarmth(pieces, context) {
  const { weather } = context
  const ideal = weather.warmth + getWarmthShift(context)
  const total = pieces
    .filter((piece) => piece.category !== 'shoes')
    .reduce((sum, piece) => sum + piece.warmth, 0)
  const gap = Math.abs(total - ideal)

  const rightWarmth = gap <= LIMITS.warmthGap
  const getsWet =
    weather.isWet &&
    !pieces.some((piece) => RAINPROOF.includes(piece.subcategory))
  const ok = rightWarmth && !getsWet

  let text = `Enough for ${weather.temperature}°`
  if (!rightWarmth) {
    const problem = total < ideal ? 'Not warm enough' : 'Too warm'
    text = `${problem} for ${weather.temperature}°`
  } else if (getsWet) {
    text = 'Nothing here for rain'
  }
  return {
    rule: 'warmth',
    ok,
    points:
      gap * WEIGHTS.warmthGap +
      (rightWarmth ? 0 : WEIGHTS.wrongForWeather) +
      (getsWet ? WEIGHTS.noRainCover : 0),
    text,
  }
}

function scoreSeason(pieces, { weather }) {
  const wrong = pieces.filter((piece) => !matchesWeather(piece, weather))
  if (wrong.length === 0) return null
  return {
    rule: 'season',
    ok: false,
    points: wrong.length * WEIGHTS.outOfSeason,
    text: `Out of season: ${listNames(wrong)}`,
  }
}

function scoreColors(look, pieces) {
  const clashes = findClashes(look)
  if (clashes.length > 0) {
    return {
      rule: 'colors',
      ok: false,
      points: WEIGHTS.clash,
      text: clashes.join('. '),
    }
  }
  const lead = getColors(pieces).find((color) => !COLORS[color].isNeutral)
  return {
    rule: 'colors',
    ok: true,
    points: 0,
    text: lead
      ? `${COLORS[lead].label} leads, the rest stay quiet`
      : 'All quiet colours',
  }
}

// The minimal style prefers fewer colours.
function scoreMinimalStyle(pieces, { preferences }) {
  if (preferences.style !== 'minimal') return null
  const count = getColors(pieces).length
  return {
    rule: 'style',
    ok: count <= 3,
    points: count * WEIGHTS.minimalColor,
    text: `${count} ${count === 1 ? 'colour' : 'colours'} in one look`,
  }
}

function scoreTaste(pieces, { preferences }) {
  const preferred = pieces.filter((piece) =>
    preferences.preferredColors.includes(piece.primaryColor),
  )
  const avoided = pieces.filter(
    (piece) => !matchesPreferences(piece, preferences),
  )
  if (preferred.length === 0 && avoided.length === 0) return null
  return {
    rule: 'taste',
    ok: avoided.length === 0,
    points:
      preferred.length * WEIGHTS.preferredColor +
      avoided.length * WEIGHTS.avoidedColor,
    text:
      avoided.length > 0
        ? `A colour you avoid: ${listNames(avoided)}`
        : `A colour you love: ${listNames(preferred)}`,
  }
}

// Shoes are allowed to repeat.
function scoreWornLately(pieces, context) {
  const recent = pieces.find(
    (piece) =>
      piece.category !== 'shoes' &&
      getDaysSinceWorn(piece, context) < LIMITS.wornLatelyDays,
  )
  if (!recent) return null
  return {
    rule: 'wornLately',
    ok: false,
    points: WEIGHTS.wornLately,
    text: `${recent.name}: worn in the last day`,
  }
}

// A small bonus for bringing back the piece that has waited longest. Without
// any history yet, nothing has waited longer than anything else.
function scoreRested(pieces, context) {
  if (context.wearHistory.length === 0) return null

  let rested = null
  let longest = LIMITS.restedDays.from - 1
  for (const piece of pieces) {
    const days = getDaysSinceWorn(piece, context)
    if (days > longest) {
      rested = piece
      longest = days
    }
  }
  if (!rested) return null
  return {
    rule: 'rested',
    ok: true,
    points: Math.min(longest, LIMITS.restedDays.to) * WEIGHTS.restedDay,
    text:
      longest === Infinity
        ? `${rested.name}: not worn yet`
        : `${rested.name}: first time in ${longest} days`,
  }
}

// A look that felt "just right" counts as a liked one.
export function getLikedEntries({ feedback, wearHistory }) {
  return [
    ...feedback.filter((entry) => entry.reaction === 'liked'),
    ...wearHistory.filter((entry) => entry.comfort === 'right'),
  ]
}

function scoreLikes(pieces, context) {
  if (!context.preferences.learnFromFeedback) return null
  const liked = getLikedEntries(context)

  let count = 0
  for (const piece of pieces) {
    const times = liked.filter((entry) => entry.pieceIds.includes(piece.id))
    count += Math.min(times.length, LIMITS.likesPerPiece)
  }
  if (count === 0) return null
  return {
    rule: 'likes',
    ok: true,
    points: count * WEIGHTS.liked,
    text: 'Uses pieces from looks you liked',
  }
}

export function getAverageFormality(pieces) {
  const total = pieces.reduce((sum, piece) => sum + piece.formality, 0)
  return total / (pieces.length || 1)
}

// Infinity means the piece has never been worn.
export function getDaysSinceWorn(piece, { wearHistory, today }) {
  const days = wearHistory
    .filter((entry) => entry.pieceIds.includes(piece.id))
    .map((entry) => daysBetween(entry.wornOn, today))
  return Math.min(...days)
}

function listNames(pieces) {
  return pieces.map((piece) => piece.name).join(', ')
}

// One decimal place, so scores never show as 87.30000000000001.
// Adding 0 turns JavaScript's odd "-0" into a plain 0.
function round(number) {
  return Math.round(number * 10) / 10 + 0
}
