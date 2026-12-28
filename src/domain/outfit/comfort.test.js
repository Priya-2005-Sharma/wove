import { describe, expect, it } from 'vitest'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import { findLook } from './look.js'
import { getWarmthShift, scoreLook } from './scoreLook.js'

const answers = (...comforts) =>
  comforts.map((comfort) => ({ comfort, pieceIds: ['shirt'], wornOn: '2026-12-01' }))
const shift = (wearHistory, preferences) =>
  getWarmthShift(makeContext({ wearHistory, preferences }))

describe('how a look felt', () => {
  it('shifts the warmth by one step per answer, at most two', () => {
    expect(shift(answers('cold'))).toBe(1)
    expect(shift(answers('warm'))).toBe(-1)
    expect(shift(answers('cold', 'right', null, 'warm'))).toBe(0)
    expect(shift(answers('cold', 'cold', 'cold'))).toBe(2)
    // After the limit, one other answer counts straight away.
    expect(shift(answers('cold', 'cold', 'cold', 'warm'))).toBe(1)
  })

  it('does nothing while learning is off', () => {
    expect(shift(answers('cold'), { learnFromFeedback: false })).toBe(0)
  })

  it('makes a warm look score better after "too cold"', () => {
    const look = findLook(
      'top:shirt|bottom:trousers|layer:blazer|shoes:loafers',
      makeWardrobe(),
    )
    const getWarmth = (wearHistory) =>
      scoreLook(look, makeContext({ wearHistory, weather: 'cold' })).reasons.find(
        ({ rule }) => rule === 'warmth',
      ).points
    expect(getWarmth(answers('warm'))).toBeGreaterThan(getWarmth(answers('cold')))
    expect(getWarmth(answers('cold'))).toBeLessThan(getWarmth([]))
  })

  it('counts "just right" as a liked look', () => {
    const look = findLook(
      'top:shirt|bottom:trousers|layer:-|shoes:loafers',
      makeWardrobe(),
    )
    const { reasons } = scoreLook(
      look,
      makeContext({ wearHistory: answers('right') }),
    )
    expect(reasons.map(({ rule }) => rule)).toContain('likes')
  })
})
