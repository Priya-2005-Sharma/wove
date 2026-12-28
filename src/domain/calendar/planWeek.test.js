import { describe, expect, it } from 'vitest'
import { mockOccasions } from '../../data/mock/occasions.js'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import {
  changeDay,
  fillWeek,
  findRepeat,
  getWeekDates,
  readWeek,
  suggestLooks,
  swapDays,
} from './planWeek.js'

const SMART = 'top:shirt|bottom:trousers|layer:-|shoes:loafers'
const CASUAL = 'top:tee|bottom:jeans|layer:-|shoes:trainers'

// Today is Sunday 27 December, so Monday is the 28th.
const makeCalendar = (changes) => ({
  plans: [],
  pieces: makeWardrobe(),
  occasions: mockOccasions,
  savedLooks: [],
  context: makeContext(),
  ...changes,
})
const planFor = (date, lookId, occasion = null) => ({ date, lookId, occasion })
const putInLaundry = (id) =>
  makeWardrobe().map((piece) =>
    piece.id === id ? { ...piece, availability: 'laundry' } : piece,
  )

describe('readWeek', () => {
  it('shows seven days from today, with the usual occasions', () => {
    const week = readWeek(makeCalendar())
    expect(week.map((day) => day.date)).toEqual(getWeekDates('2026-12-27'))
    expect(week.at(-1).date).toBe('2027-01-02')
    expect(week.map((day) => day.occasion)).toEqual([
      'casual', // Sunday
      ...Array(5).fill('office'),
      'casual', // Saturday
    ])
    expect(week.every((day) => !day.look && !day.isBlocked)).toBe(true)
  })

  it('shows a planned look with its bag, and the chosen occasion', () => {
    const plans = [planFor('2026-12-28', SMART, 'interview')]
    const [, monday] = readWeek(makeCalendar({ plans }))
    expect(monday).toMatchObject({
      occasion: 'interview',
      look: { id: SMART, extras: { bag: { id: 'tote' } } },
    })
  })

  it('marks a day whose look has a piece in the laundry', () => {
    const plans = [planFor('2026-12-28', SMART)]
    const pieces = putInLaundry('shirt')
    const [, monday] = readWeek(makeCalendar({ plans, pieces }))
    expect(monday).toMatchObject({ look: null, isBlocked: true })
  })
})

describe('changeDay and swapDays', () => {
  const plans = [planFor('2026-12-28', SMART, 'date')]

  it('changes one part of a day and keeps the other', () => {
    expect(changeDay(plans, '2026-12-28', { lookId: null })).toEqual([
      planFor('2026-12-28', null, 'date'),
    ])
    expect(changeDay(plans, '2026-12-29', { lookId: CASUAL })).toEqual([
      ...plans,
      planFor('2026-12-29', CASUAL),
    ])
    expect(plans).toEqual([planFor('2026-12-28', SMART, 'date')])
  })

  it('swaps looks but not occasions, also with an empty day', () => {
    const swapped = swapDays(plans, '2026-12-28', '2026-12-29')
    expect(swapped).toHaveLength(2)
    expect(swapped).toContainEqual(planFor('2026-12-28', null, 'date'))
    expect(swapped).toContainEqual(planFor('2026-12-29', SMART))
  })
})

describe('suggestLooks', () => {
  it('starts with saved looks and shows each outfit once', () => {
    const savedLooks = [{ lookId: CASUAL }, { lookId: 'top:gone|bottom:-' }]
    const looks = suggestLooks('2026-12-28', makeCalendar({ savedLooks }))
    expect(looks[0].id).toBe(CASUAL)
    expect(looks).toHaveLength(4)
  })

  it('depends on the occasion of the day', () => {
    const suggestFor = (occasion) =>
      suggestLooks(
        '2026-12-28',
        makeCalendar({ plans: [planFor('2026-12-28', null, occasion)] }),
      )[0].slots.shoes.id
    expect(suggestFor('interview')).toBe('loafers')
    expect(suggestFor('weekend')).toBe('trainers')
  })
})

describe('fillWeek', () => {
  it('fills every free day and keeps what was planned', () => {
    const plans = [planFor('2026-12-29', CASUAL)]
    const calendar = makeCalendar({ plans })
    const week = readWeek({ ...calendar, plans: fillWeek(calendar) })
    expect(week.every((day) => day.look)).toBe(true)
    expect(week[2].look.id).toBe(CASUAL)
  })

  it('does not repeat a top two days in a row', () => {
    const calendar = makeCalendar()
    const tops = readWeek({ ...calendar, plans: fillWeek(calendar) }).map(
      (day) => day.look.slots.top.id,
    )
    tops.slice(1).forEach((top, index) => expect(top).not.toBe(tops[index]))
  })

  it('leaves the week alone when no look is possible', () => {
    expect(fillWeek(makeCalendar({ pieces: [] }))).toEqual([])
  })
})

describe('findRepeat', () => {
  it('finds the top that is planned most often', () => {
    const read = (...plans) => findRepeat(readWeek(makeCalendar({ plans })))
    expect(read(planFor('2026-12-28', SMART))).toBeNull()
    expect(
      read(
        planFor('2026-12-28', SMART),
        planFor('2026-12-29', CASUAL),
        planFor('2026-12-31', SMART),
      ),
    ).toMatchObject({
      piece: { id: 'shirt' },
      dates: ['2026-12-28', '2026-12-31'],
    })
  })
})
