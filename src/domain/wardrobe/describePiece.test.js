import { describe, expect, it } from 'vitest'
import { makePiece } from '../../test/builders.js'
import { describePiece, describeWear } from './describePiece.js'

describe('describePiece', () => {
  it('puts the details into words', () => {
    const piece = makePiece({ warmth: 3, formality: 1.4 })
    expect(describePiece(piece)).toEqual({
      color: 'White',
      kind: 'Top, shirt',
      warmth: 'Warm',
      formality: 'Smart enough',
    })
  })

  it('names both colours', () => {
    const piece = makePiece({ primaryColor: 'navy', secondaryColor: 'white' })
    expect(describePiece(piece).color).toBe('Navy and white')
  })

  it.each([
    [0, 'Everyday'],
    [1.2, 'Smart enough'],
    [2.2, 'Dressy'],
  ])('describes formality %s as %s', (formality, words) => {
    expect(describePiece(makePiece({ formality })).formality).toBe(words)
  })
})

describe('describeWear', () => {
  it.each([
    [undefined, undefined, 'Not worn yet'],
    [1, 0, '1 wear, worn today'],
    [2, 1, '2 wears, last 1 day ago'],
    [3, 41, '3 wears, last 41 days ago'],
  ])('describes %s wears, %s days ago', (times, days, words) => {
    expect(describeWear(times, days)).toBe(words)
  })
})
