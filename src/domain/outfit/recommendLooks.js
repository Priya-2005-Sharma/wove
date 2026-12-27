import { VARIETY } from '../catalog.js'
import { daysBetween } from '../dates.js'
import { generateLooks } from './generateLooks.js'
import { matchesPreferences } from './matchPieces.js'
import { pickExtras } from './pickExtras.js'
import { scoreLook } from './scoreLook.js'

/*
  The whole engine, step by step:
    1. leave out pieces in a colour the person avoids
    2. generate every valid look, without the ones they rejected
    3. score each look and put the best first
    4. choose a varied list from the top
    5. add a bag and an accessory to each
  Nothing here is random and "today" is passed in, so the same input always
  gives the same answer.
*/
export function recommendLooks(pieces, context, limit = 6) {
  const wearable = pieces.filter((piece) =>
    matchesPreferences(piece, context.preferences),
  )
  const ranked = generateLooks(wearable, getRejectedLookIds(context))
    .map((look) => ({ ...look, ...scoreLook(look, context) }))
    .sort(byScore)

  const { maxRepeats } = VARIETY[context.preferences.variety]
  return chooseVaried(ranked, limit, maxRepeats).map((look) => ({
    ...look,
    extras: pickExtras(look, pieces, context),
  }))
}

// Best first. Equal scores are ordered by id, so the order never changes.
function byScore(a, b) {
  return b.score - a.score || (a.id < b.id ? -1 : 1)
}

// Takes the best looks, but skips one if its top, bottom or dress has already
// been used too often. Skipped looks only return if the list is too short.
function chooseVaried(ranked, limit, maxRepeats) {
  const chosen = []
  const skipped = []
  const timesUsed = {}

  for (const look of ranked) {
    const { dress, top, bottom } = look.slots
    const ids = [dress, top, bottom].filter(Boolean).map((piece) => piece.id)

    if (ids.some((id) => (timesUsed[id] ?? 0) >= maxRepeats)) {
      skipped.push(look)
      continue
    }
    for (const id of ids) {
      timesUsed[id] = (timesUsed[id] ?? 0) + 1
    }
    chosen.push(look)
  }
  return [...chosen, ...skipped].slice(0, limit).sort(byScore)
}

/*
  A rejected look stays away for the rest of that day. After that it depends on
  the reason: "too warm" still matters in the same weather, for example.
*/
export function getRejectedLookIds(context) {
  return context.feedback
    .filter((entry) => isStillRejected(entry, context))
    .map((entry) => entry.lookId)
}

function isStillRejected(entry, { occasion, preferences, today, weather }) {
  if (entry.reaction !== 'rejected') return false
  if (entry.givenOn === today) return true
  if (!preferences.learnFromFeedback) return false

  switch (entry.reason) {
    case 'tooWarm':
      return entry.weather === weather.id
    case 'tooDressy':
      return entry.occasion === occasion.id
    case 'woreLately':
      return daysBetween(entry.givenOn, today) < 7
    default:
      return false
  }
}
