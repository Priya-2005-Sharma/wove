import { describe, expect, it } from 'vitest'
import { daysBetween, subtractDays } from './dates.js'

describe('dates', () => {
  it('counts whole days between two dates', () => {
    expect(daysBetween('2026-12-27', '2026-12-27')).toBe(0)
    expect(daysBetween('2026-12-20', '2026-12-27')).toBe(7)
  })

  it('counts across the end of a month and a year', () => {
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('goes back a number of days', () => {
    expect(subtractDays('2026-12-27', 0)).toBe('2026-12-27')
    expect(subtractDays('2027-01-01', 1)).toBe('2026-12-31')
    expect(subtractDays('2028-03-01', 1)).toBe('2028-02-29')
  })
})
