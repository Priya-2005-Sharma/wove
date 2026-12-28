import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe } from '../../test/builders.js'
import { findNewLooks, pickExamples } from './findNewLooks.js'

const skirt = makePiece({
  id: 'new',
  category: 'bottom',
  primaryColor: 'cream',
  warmth: 2,
  formality: 2.4,
})

function find(piece, pieces = makeWardrobe(), preferences) {
  const context = makeContext({ preferences })
  return findNewLooks(piece, pieces, context, [
    { occasion: context.occasion, weather: context.weather },
  ])
}

describe('findNewLooks', () => {
  it('gives only looks with the new piece that suit a situation', () => {
    const looks = find(skirt)
    expect(looks.length).toBeGreaterThan(0)
    // At most 2 tops x 2 layer choices x 2 pairs of shoes
    expect(looks.length).toBeLessThanOrEqual(8)
    expect(looks.every(({ slots }) => slots.bottom.id === 'new')).toBe(true)
  })

  it('counts clothes in the laundry, but not archived ones', () => {
    const move = (availability) =>
      makeWardrobe().map((piece) =>
        piece.category === 'shoes' ? { ...piece, availability } : piece,
      )
    expect(find(skirt, move('laundry'))).toHaveLength(find(skirt).length)
    expect(find(skirt, move('archived'))).toEqual([])
  })

  it('makes nothing with an avoided colour', () => {
    const preferences = { avoidedColors: ['cream'] }
    expect(find(skirt, makeWardrobe(), preferences)).toEqual([])
  })
})

describe('pickExamples', () => {
  it('gives the best looks, each with another main outfit', () => {
    const examples = pickExamples(find(skirt), makeContext(), 2)
    const tops = examples.map(({ slots }) => slots.top.id)
    expect(new Set(tops).size).toBe(examples.length)
    expect(tops[0]).toBe('shirt')
  })
})
