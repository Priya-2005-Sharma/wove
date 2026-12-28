import { describe, expect, it } from 'vitest'
import { mockOccasions } from '../../data/mock/occasions.js'
import { makeContext, makeWardrobe, TODAY } from '../../test/builders.js'
import { subtractDays } from '../dates.js'
import { findLook, getLookPieces } from '../outfit/look.js'
import { findForgotten, readPastWeek, suggestTomorrow } from './yourWeek.js'

const SMART = 'top:shirt|bottom:trousers|layer:-|shoes:loafers'
const CASUAL = 'top:tee|bottom:jeans|layer:-|shoes:trainers'
const TOMORROW = '2026-12-28'

function wear(lookId, daysAgo) {
  return {
    lookId,
    pieceIds: getLookPieces(findLook(lookId, makeWardrobe())).map(
      ({ id }) => id,
    ),
    wornOn: subtractDays(TODAY, daysAgo),
  }
}

function makeCalendar({ wearHistory = [], ...changes } = {}) {
  return {
    plans: [],
    pieces: makeWardrobe(),
    occasions: mockOccasions,
    savedLooks: [],
    context: makeContext({ wearHistory }),
    ...changes,
  }
}

describe('readPastWeek', () => {
  it('has seven days with today last, and leaves out older ones', () => {
    const wearHistory = [wear(SMART, 7), wear(CASUAL, 6), wear(SMART, 0)]
    const days = readPastWeek(makeCalendar({ wearHistory }))
    expect(days).toHaveLength(7)
    expect(days[0]).toMatchObject({ date: '2026-12-21', look: { id: CASUAL } })
    expect(days[1].look).toBeNull()
    expect(days[6]).toMatchObject({ date: TODAY, look: { id: SMART } })
  })

  it('shows an empty day when a piece was deleted', () => {
    const pieces = makeWardrobe().filter(({ id }) => id !== 'shirt')
    const wearHistory = [wear(SMART, 1)]
    const days = readPastWeek(makeCalendar({ wearHistory, pieces }))
    expect(days[5].look).toBeNull()
  })
})

describe('findForgotten', () => {
  const wearHistory = [wear(SMART, 41), wear(CASUAL, 13)]

  it('finds the longest unworn piece, with a look for tomorrow', () => {
    const calendar = makeCalendar({ wearHistory })
    const forgotten = findForgotten(calendar)
    expect(forgotten).toMatchObject({ days: 41, date: TOMORROW })
    const look = findLook(forgotten.lookId, calendar.pieces)
    expect(getLookPieces(look)).toContain(forgotten.piece)
  })

  it('needs 14 days, and ignores pieces that were never worn', () => {
    const recent = [wear(SMART, 13)]
    expect(findForgotten(makeCalendar({ wearHistory: recent }))).toBeNull()
    expect(findForgotten(makeCalendar())).toBeNull()
  })

  it('skips planned days, planned pieces and pieces in the laundry', () => {
    const plans = [{ date: TOMORROW, lookId: SMART, occasion: null }]
    expect(findForgotten(makeCalendar({ wearHistory, plans }))).toBeNull()

    const other = [{ date: TOMORROW, lookId: CASUAL, occasion: null }]
    expect(
      findForgotten(makeCalendar({ wearHistory, plans: other })).date,
    ).toBe('2026-12-29')

    const pieces = makeWardrobe().map((piece) =>
      ['shirt', 'trousers', 'loafers'].includes(piece.id)
        ? { ...piece, availability: 'laundry' }
        : piece,
    )
    expect(findForgotten(makeCalendar({ wearHistory, pieces }))).toBeNull()
  })
})

describe('suggestTomorrow', () => {
  const worn = findLook(SMART, makeWardrobe())

  it('suggests a look without today’s top and bottom', () => {
    const { look, isPlanned, nextLookId } = suggestTomorrow(makeCalendar(), worn)
    expect(isPlanned).toBe(false)
    expect(look.slots.top.id).toBe('tee')
    expect(look.slots.bottom.id).toBe('jeans')
    expect(nextLookId).not.toBe(look.id)
  })

  it('shows what is planned already', () => {
    const plans = [{ date: TOMORROW, lookId: CASUAL, occasion: null }]
    const tomorrow = suggestTomorrow(makeCalendar({ plans }), worn)
    expect(tomorrow).toMatchObject({ isPlanned: true, look: { id: CASUAL } })
  })

  it('gives null when nothing else can be worn', () => {
    const pieces = makeWardrobe().filter(({ id }) => id !== 'tee')
    expect(suggestTomorrow(makeCalendar({ pieces }), worn)).toBeNull()
  })
})
