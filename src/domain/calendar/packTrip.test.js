import { describe, expect, it } from 'vitest'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import { getOutfitKey } from '../outfit/look.js'
import { packTrip } from './packTrip.js'

const context = makeContext({ occasion: 'casual' })
const pack = (nights, pieces = makeWardrobe()) =>
  packTrip(nights, pieces, context)

describe('packTrip', () => {
  it('has another outfit for every day', () => {
    const { looks } = pack(3)
    expect(looks).toHaveLength(4)
    expect(new Set(looks.map(getOutfitKey)).size).toBe(4)
  })

  it('packs as little as possible', () => {
    // Two outfits need one extra top or bottom: 3 pieces and shoes.
    expect(pack(1).pieces).toHaveLength(4)
    // Four outfits: 2 tops, 2 bottoms and one pair of shoes.
    expect(pack(3).pieces).toHaveLength(5)
  })

  it('packs exactly what the looks need', () => {
    const { looks, pieces } = pack(2)
    const needed = looks.flatMap(({ slots }) =>
      Object.values(slots)
        .filter(Boolean)
        .map((piece) => piece.id),
    )
    expect(new Set(pieces.map((piece) => piece.id))).toEqual(new Set(needed))
  })

  it('stops when there are no more outfits', () => {
    expect(pack(6).looks).toHaveLength(4)
    expect(pack(2, [])).toEqual({ looks: [], pieces: [] })
  })
})
