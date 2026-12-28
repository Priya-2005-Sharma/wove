import { addDays } from '../dates.js'
import { findLook, getOutfitKey, keepOnePerOutfit } from '../outfit/look.js'
import { pickExtras } from '../outfit/pickExtras.js'
import { recommendLooks } from '../outfit/recommendLooks.js'
import { validateLook } from '../outfit/validateLook.js'

/*
  The rules for planning the coming week.

  plans:    [{ date, lookId, occasion }], at most one for each day. Either of
            the last two can be null: nothing planned, or the usual occasion.
  calendar: { plans, pieces, occasions, savedLooks, context }
            context.occasion is what the person usually dresses for.
*/
const DAYS = 7
const WEEKEND_OCCASION = 'casual'
const SUGGESTIONS = 7
const SAVED_FIRST = 2

// The seven days that start today.
export function getWeekDates(today) {
  return Array.from({ length: DAYS }, (_, index) => addDays(today, index))
}

function isWeekend(date) {
  return [0, 6].includes(new Date(date).getUTCDay())
}

function getOccasionId(date, { plans, context }) {
  const planned = plans.find((plan) => plan.date === date)?.occasion
  return planned ?? (isWeekend(date) ? WEEKEND_OCCASION : context.occasion.id)
}

// The outfit rules for one day: the usual ones, with that day's occasion.
export function createDayContext(date, calendar) {
  const id = getOccasionId(date, calendar)
  const occasion = calendar.occasions.find((item) => item.id === id)
  return { ...calendar.context, occasion }
}

function findWearableLook(lookId, pieces) {
  const look = lookId && findLook(lookId, pieces)
  return look && validateLook(look).isValid ? look : null
}

/*
  The week as the screen shows it: [{ date, occasion, look, isBlocked }]
  isBlocked: a look is planned, but a piece is in the laundry or deleted.
*/
export function readWeek(calendar) {
  return getWeekDates(calendar.context.today).map((date) => {
    const context = createDayContext(date, calendar)
    const { pieces, plans } = calendar
    const lookId = plans.find((plan) => plan.date === date)?.lookId
    const look = findWearableLook(lookId, pieces)
    return {
      date,
      occasion: context.occasion.id,
      look: look && { ...look, extras: pickExtras(look, pieces, context) },
      isBlocked: Boolean(lookId) && !look,
    }
  })
}

// changes: { lookId }, { occasion } or both. The rest of the day stays.
export function changeDay(plans, date, changes) {
  const plan = plans.find((item) => item.date === date)
  return [
    ...plans.filter((item) => item !== plan),
    { date, lookId: null, occasion: null, ...plan, ...changes },
  ]
}

// Exchanges the looks of two days. Each day keeps its own occasion.
export function swapDays(plans, first, second) {
  const getLookId = (date) =>
    plans.find((plan) => plan.date === date)?.lookId ?? null
  return changeDay(
    changeDay(plans, first, { lookId: getLookId(second) }),
    second,
    { lookId: getLookId(first) },
  )
}

// Looks to choose from for one day: a few saved ones, then the best for its
// occasion. Each main outfit appears once.
export function suggestLooks(date, calendar) {
  const { pieces, savedLooks } = calendar
  const context = createDayContext(date, calendar)
  const saved = savedLooks
    .map(({ lookId }) => findWearableLook(lookId, pieces))
    .filter(Boolean)
    .slice(0, SAVED_FIRST)
    .map((look) => ({ ...look, extras: pickExtras(look, pieces, context) }))

  return keepOnePerOutfit([
    ...saved,
    ...recommendLooks(pieces, context, Infinity),
  ]).slice(0, SUGGESTIONS)
}

// A dress counts as a top here, because it is what people notice most.
function getMainPiece({ slots }) {
  return slots.dress ?? slots.top
}

/*
  Plans a look for each day that has none. The best look for the day wins,
  unless its top is worn the day before or after, or the outfit is already used.
*/
export function fillWeek(calendar) {
  const week = readWeek(calendar)
  let { plans } = calendar

  week.forEach((day, index) => {
    if (day.look) return

    const neighbors = [week[index - 1]?.look, week[index + 1]?.look]
      .filter(Boolean)
      .map((look) => getMainPiece(look).id)
    const countUses = (look) =>
      week.filter(
        (other) => other.look && getOutfitKey(other.look) === getOutfitKey(look),
      ).length
    // Lower is better. The position in the list only decides between equals.
    const getPenalty = (look, position) =>
      (neighbors.includes(getMainPiece(look).id) ? 1000 : 0) +
      countUses(look) * 100 +
      position / 1000

    const [best] = keepOnePerOutfit(
      recommendLooks(
        calendar.pieces,
        createDayContext(day.date, calendar),
        Infinity,
      ),
    )
      .map((look, position) => ({ look, penalty: getPenalty(look, position) }))
      .toSorted((a, b) => a.penalty - b.penalty)
    if (!best) return

    day.look = best.look
    plans = changeDay(plans, day.date, { lookId: best.look.id })
  })
  return plans
}

// The top or dress that is planned most often, if more than once:
// { piece, dates }. Otherwise null.
export function findRepeat(week) {
  const uses = new Map()
  for (const { date, look } of week) {
    if (!look) continue
    const piece = getMainPiece(look)
    const use = uses.get(piece.id) ?? { piece, dates: [] }
    use.dates.push(date)
    uses.set(piece.id, use)
  }
  const [most] = [...uses.values()].toSorted(
    (a, b) => b.dates.length - a.dates.length,
  )
  return most?.dates.length > 1 ? most : null
}
