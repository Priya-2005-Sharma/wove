import { LONG_UNWORN } from '../catalog.js'
import { addDays } from '../dates.js'
import { findLook, getLookPieces } from '../outfit/look.js'
import { recommendLooks } from '../outfit/recommendLooks.js'
import { getDaysSinceWorn } from '../outfit/scoreLook.js'
import { createDayContext, readWeek } from './planWeek.js'

/*
  The rules behind "Your week": what was worn, what is forgotten, and an idea
  for tomorrow. "calendar" has the same shape as in planWeek.js.
*/
const DAYS = 7

// The last seven days, today last: [{ date, look }]. The look is null when
// nothing was worn, or when one of its pieces was deleted.
export function readPastWeek({ pieces, context }) {
  const { today, wearHistory } = context
  return Array.from({ length: DAYS }, (_, index) => {
    const date = addDays(today, index - DAYS + 1)
    const entry = wearHistory.findLast(({ wornOn }) => wornOn === date)
    return { date, look: entry ? findLook(entry.lookId, pieces) : null }
  })
}

/*
  The piece that has waited longest, with a look for it on the first free day:
  { piece, days, date, lookId }. Null if nothing is forgotten, if it is planned
  already, or if the week is full.
*/
export function findForgotten(calendar) {
  const { pieces, context } = calendar
  const week = readWeek(calendar)
  const freeDay = week.slice(1).find(({ look }) => !look)
  if (!freeDay) return null

  const planned = week.flatMap(({ look }) =>
    look ? getLookPieces(look).map(({ id }) => id) : [],
  )
  const forgotten = pieces
    .filter(({ id }) => !planned.includes(id))
    .map((piece) => ({ piece, days: getDaysSinceWorn(piece, context) }))
    // Infinity means never worn, so there is no number of days to show.
    .filter(({ days }) => days >= LONG_UNWORN && days !== Infinity)
    .toSorted((a, b) => b.days - a.days)
  if (forgotten.length === 0) return null

  const looks = recommendLooks(
    pieces,
    createDayContext(freeDay.date, calendar),
    Infinity,
  )
  for (const { piece, days } of forgotten) {
    // Pieces in the laundry are in no look, so they are passed over here.
    const look = looks.find((item) => getLookPieces(item).includes(piece))
    if (look) return { piece, days, date: freeDay.date, lookId: look.id }
  }
  return null
}

function getMainIds({ slots }) {
  return [slots.dress, slots.top, slots.bottom]
    .filter(Boolean)
    .map(({ id }) => id)
}

/*
  What to wear tomorrow, after today's look: the plan if there is one, or else
  the best looks without today's main pieces.
  Gives { date, isPlanned, look, nextLookId }. nextLookId is for "Another", and
  null if there is no other. Gives null when there is nothing to suggest.
*/
export function suggestTomorrow(calendar, wornLook) {
  const tomorrow = readWeek(calendar)[1]
  const worn = getMainIds(wornLook)
  const ideas = recommendLooks(
    calendar.pieces,
    createDayContext(tomorrow.date, calendar),
    Infinity,
  ).filter((look) => !getMainIds(look).some((id) => worn.includes(id)))

  const look = tomorrow.look ?? ideas[0]
  if (!look) return null
  // Not in the list gives -1, so "Another" then starts at the best one.
  const position = ideas.findIndex(({ id }) => id === look.id)
  const next = ideas[(position + 1) % ideas.length]
  return {
    date: tomorrow.date,
    isPlanned: Boolean(tomorrow.look),
    look,
    nextLookId: next && next.id !== look.id ? next.id : null,
  }
}
