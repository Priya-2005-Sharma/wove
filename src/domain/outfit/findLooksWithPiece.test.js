import { describe, expect, it } from 'vitest'
import { makeContext, makeWardrobe } from '../../test/builders.js'
import { findLooksWithPiece } from './findLooksWithPiece.js'
import { recommendLooks } from './recommendLooks.js'

const context = makeContext()
const find = (id, limit) =>
  findLooksWithPiece(id, makeWardrobe(), context, limit)

describe('findLooksWithPiece', () => {
  it('only gives looks that use the piece', () => {
    const looks = find('shirt')
    expect(looks.length).toBeGreaterThan(0)
    expect(looks.every((look) => look.slots.top.id === 'shirt')).toBe(true)
  })

  it('gives each main outfit once, in its best version', () => {
    // The loafers go with 2 tops x 2 bottoms.
    const looks = find('loafers', 10)
    const outfits = looks.map(({ slots }) => slots.top.id + slots.bottom.id)
    expect(new Set(outfits).size).toBe(4)
    expect(outfits).toHaveLength(4)

    const best = recommendLooks(makeWardrobe(), context, Infinity).find(
      (look) => look.slots.shoes.id === 'loafers',
    )
    expect(looks[0].id).toBe(best.id)
  })

  it('finds a bag that comes beside a look', () => {
    const looks = find('tote')
    expect(looks).toHaveLength(3)
    expect(looks.every((look) => look.extras.bag.id === 'tote')).toBe(true)
  })

  it('gives nothing for a piece that cannot be worn now', () => {
    const pieces = makeWardrobe()
    pieces[0].availability = 'laundry'
    expect(findLooksWithPiece('shirt', pieces, context)).toEqual([])
    expect(find('nope')).toEqual([])
  })
})
