import { describe, expect, it } from 'vitest'
import { changeTaste, getTaste } from './colorTaste.js'

const start = { preferredColors: ['cream'], avoidedColors: ['black'] }

describe('colour taste', () => {
  it('reads how someone feels about a colour', () => {
    expect(getTaste(start, 'cream')).toBe('more')
    expect(getTaste(start, 'black')).toBe('never')
    expect(getTaste(start, 'navy')).toBe('fine')
  })

  it('goes from fine to more, never and back, and leaves the others', () => {
    const more = changeTaste(start, 'navy')
    expect(more).toEqual({
      preferredColors: ['cream', 'navy'],
      avoidedColors: ['black'],
    })
    const never = changeTaste(more, 'navy')
    expect(never).toEqual({
      preferredColors: ['cream'],
      avoidedColors: ['black', 'navy'],
    })
    expect(changeTaste(never, 'navy')).toEqual(start)
  })
})
