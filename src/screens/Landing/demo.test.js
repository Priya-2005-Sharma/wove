import { describe, expect, it } from 'vitest'
import {
  describe as describeState,
  describeShort,
  describeTrip,
  firstState,
  getLooks,
  LOOK_NAMES,
  moveBy,
  planDay,
  pressRail,
  swapDay,
  toggleBlazer,
  toggleCompare,
  toggleSaved,
  wear,
} from './demo.js'

describe('the example looks', () => {
  it('makes 8 looks, or 12 with the blazer, and each has a name', () => {
    expect(getLooks(false)).toHaveLength(8)
    expect(getLooks(true)).toHaveLength(12)
    for (const look of getLooks(true)) expect(LOOK_NAMES[look]).toBeTruthy()
  })

  it('goes round in both directions', () => {
    const looks = getLooks(false)
    const last = wear(firstState, looks.at(-1))
    expect(moveBy(last, 1).look).toBe(looks[0])
    expect(moveBy(wear(firstState, looks[0]), -1).look).toBe(looks.at(-1))
  })

  it('always keeps a top and a bottom when the rail is pressed', () => {
    expect(pressRail('shirt.skirt.-', 'shirt')).toBe('sweater.skirt.-')
    expect(pressRail('shirt.skirt.-', 'trousers')).toBe('shirt.trousers.-')
    expect(pressRail('shirt.skirt.-', 'trench')).toBe('shirt.skirt.trench')
    expect(pressRail('shirt.skirt.trench', 'trench')).toBe('shirt.skirt.-')
  })
})

describe('saving, comparing and planning', () => {
  it('saves and forgets a look', () => {
    const saved = toggleSaved(firstState)
    expect(saved.saved).toEqual([firstState.look])
    expect(describeState(saved)).toBe('Office is saved')
    expect(toggleSaved(saved).saved).toEqual([])
  })

  it('compares with another top, and says what changed', () => {
    const state = toggleCompare(firstState)
    expect(state.kept).toBe('shirt.trousers.trench')
    expect(state.look).toBe('sweater.trousers.trench')
    expect(describeState(state)).toBe('Changed: White shirt to burgundy knit')
    expect(describeState(wear(state, state.kept))).toContain('Same look')
    expect(toggleCompare(state).kept).toBeNull()
  })

  it('swaps a day for the next look that no other day has', () => {
    const { week } = swapDay(firstState, 0)
    expect(week[0]).toBe('sweater.trousers.trench')
    expect(new Set(week).size).toBe(5)
    expect(firstState.week[0]).toBe('sweater.trousers.-')
  })

  it('starts again with the saved looks', () => {
    const saved = ['sweater.skirt.-', 'shirt.skirt.trench']
    const { week } = swapDay({ ...firstState, saved }, 4)
    expect(week[4]).toBe('sweater.skirt.-')
  })

  it('keeps the trench on a rainy day', () => {
    let state = firstState
    for (let press = 0; press < 6; press++) {
      state = swapDay(state, 1)
      expect(state.week[1]).toMatch(/trench$/)
    }
  })

  it('takes the blazer out of everything again', () => {
    const look = 'shirt.skirt.blazer'
    let state = wear(toggleBlazer(firstState), look)
    state = planDay(toggleSaved({ ...state, kept: look }), 3, look)
    expect(toggleBlazer(state)).toMatchObject({
      hasBlazer: false,
      look: 'shirt.skirt.-',
      kept: null,
      saved: [],
    })
    expect(toggleBlazer(state).week[3]).toBe('shirt.skirt.-')
  })
})

describe('the words', () => {
  it('describes a look and a trip', () => {
    expect(describeShort('shirt.trousers.trench')).toBe(
      'Shirt, trousers, trench',
    )
    const pieces = Array(6).fill({})
    expect(describeTrip({ nights: 4, pieces })).toBe(
      'Four nights away, six pieces',
    )
  })
})
