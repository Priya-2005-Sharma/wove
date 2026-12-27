import { describe, expect, it } from 'vitest'
import { makePiece, makeWardrobe } from '../../test/builders.js'
import {
  createLookId,
  createLook,
  findLook,
  getLookPieces,
} from './look.js'

const top = makePiece({ id: 'p1' })
const bottom = makePiece({ id: 'p4', category: 'bottom' })
const layer = makePiece({ id: 'p7', category: 'layer' })
const shoes = makePiece({ id: 'p9', category: 'shoes' })
const dress = makePiece({ id: 'p12', category: 'dress' })
const bag = makePiece({ id: 'p11', category: 'bag' })

describe('createLookId', () => {
  it('names every slot and marks an empty one with a dash', () => {
    expect(createLookId({ top, bottom, shoes })).toBe(
      'top:p1|bottom:p4|layer:-|shoes:p9',
    )
  })

  it('gives the same id whatever order the pieces were chosen in', () => {
    const first = createLookId({ top, bottom, layer, shoes })
    const second = createLookId({ shoes, layer, bottom, top })
    expect(second).toBe(first)
  })

  it('gives the same id for copies of the same pieces', () => {
    const copies = { top: { ...top }, bottom: { ...bottom }, shoes: null }
    expect(createLookId(copies)).toBe(createLookId({ top, bottom }))
  })

  it('does not change when a piece is renamed', () => {
    const renamed = { ...top, name: 'Something else' }
    expect(createLookId({ top: renamed, bottom })).toBe(
      createLookId({ top, bottom }),
    )
  })

  it('gives different ids when one piece differs', () => {
    expect(createLookId({ top, bottom, layer })).not.toBe(
      createLookId({ top, bottom }),
    )
  })

  it('tells apart the same piece in different slots', () => {
    const asLayer = createLookId({ top, bottom, layer: shoes })
    const asShoes = createLookId({ top, bottom, shoes })
    expect(asLayer).not.toBe(asShoes)
  })

  it('includes a dress, bag or accessory only when it is used', () => {
    expect(createLookId({ dress: dress, shoes })).toBe(
      'dress:p12|top:-|bottom:-|layer:-|shoes:p9',
    )
    expect(createLookId({ top, bottom, shoes, bag })).toBe(
      'top:p1|bottom:p4|layer:-|shoes:p9|bag:p11',
    )
  })

  it.each([undefined, '', 7, 'a|b', 'a:b'])('refuses %j as a piece id', (id) => {
    expect(() => createLookId({ top: { ...top, id }, bottom })).toThrow(
      'Not a usable piece id',
    )
  })
})

describe('createLook and getLookPieces', () => {
  it('fills the unused slots with null', () => {
    expect(createLook({ top, bottom }).slots).toEqual({
      dress: null,
      top,
      bottom,
      layer: null,
      shoes: null,
      bag: null,
      accessory: null,
    })
  })

  it('lists only the pieces that are worn', () => {
    const look = createLook({ top, bottom, shoes })
    expect(getLookPieces(look)).toEqual([top, bottom, shoes])
  })
})

describe('findLook', () => {
  const pieces = makeWardrobe()

  it('rebuilds an look from its id', () => {
    const id = 'top:shirt|bottom:jeans|layer:-|shoes:loafers'
    const look = findLook(id, pieces)
    expect(look.id).toBe(id)
    expect(look.slots.bottom.name).toBe('Jeans')
    expect(look.slots.layer).toBeNull()
  })

  it('gives null when a piece has been deleted', () => {
    const id = 'top:gone|bottom:jeans|layer:-|shoes:loafers'
    expect(findLook(id, pieces)).toBeNull()
  })

  it('gives null for text that is not an look id', () => {
    expect(findLook('', pieces)).toBeNull()
    expect(findLook('hello', pieces)).toBeNull()
    expect(findLook('hat:shirt|top:tee', pieces)).toBeNull()
  })
})
