import { describe, expect, it } from 'vitest'
import { describePastDay, getDayInSentence, getDayName } from './describeDay.js'

const today = '2027-01-01' // a Friday

describe('describeDay', () => {
  it('names the coming days', () => {
    expect(getDayName(today, today)).toBe('Today')
    expect(getDayName('2027-01-02', today)).toBe('Saturday')
    expect(getDayInSentence(today, today)).toBe('today')
    expect(getDayInSentence('2027-01-02', today)).toBe('Saturday')
  })

  it('describes past days', () => {
    expect(describePastDay(today, today)).toBe('Today')
    expect(describePastDay('2026-12-31', today)).toBe('Yesterday')
    expect(describePastDay('2026-12-22', today)).toBe('Tue 22 Dec')
  })
})
