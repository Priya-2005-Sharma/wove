import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, subtractDays } from './dates.js'

describe('dates', () => {
  it('counts whole days between two dates', () => {
    expect(daysBetween('2026-12-27', '2026-12-27')).toBe(0)
    expect(daysBetween('2026-12-20', '2026-12-27')).toBe(7)
  })

  it('counts across the end of a month and a year', () => {
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('goes forward a number of days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-12-31', 0)).toBe('2026-12-31')
  })

  it('goes back a number of days', () => {
    expect(subtractDays('2026-12-27', 0)).toBe('2026-12-27')
    expect(subtractDays('2027-01-01', 1)).toBe('2026-12-31')
    expect(subtractDays('2028-03-01', 1)).toBe('2028-02-29')
  })
})
