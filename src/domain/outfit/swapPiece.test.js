import { describe, expect, it } from 'vitest'
import { makeContext, makePiece, makeWardrobe } from '../../test/builders.js'
import { findLook } from './look.js'
import { scoreLook } from './scoreLook.js'
import { swapPiece } from './swapPiece.js'

const pieces = makeWardrobe()
const context = makeContext()
const look = findLook('top:shirt|bottom:trousers|layer:-|shoes:loafers', pieces)

const swap = (slot, wardrobe = pieces, from = look) =>
  swapPiece(from, slot, wardrobe, context)

describe('swapPiece', () => {
  it('changes one piece and keeps the rest', () => {
    expect(swap('top').id).toBe(
      'top:tee|bottom:trousers|layer:-|shoes:loafers',
    )
  })

  it('comes back to the first look after every option', () => {
    expect(swap('top', pieces, swap('top')).id).toBe(look.id)
  })

  it('can add a layer and take it off again', () => {
    const withLayer = swap('layer')
    expect(withLayer.slots.layer.id).toBe('blazer')
    expect(swap('layer', pieces, withLayer).slots.layer).toBeNull()
  })

  it('scores the new look and picks its extras', () => {
    const swapped = swap('top')
    expect(swapped.score).toBe(scoreLook(swapped, context).score)
    expect(swapped.score).not.toBe(scoreLook(look, context).score)
    expect(swapped.extras.bag.id).toBe('tote')
  })

  it('gives null when nothing else can be worn in that place', () => {
    const others = (changes) => [
      ...pieces.filter((piece) => piece.id !== 'tee'),
      makePiece({ id: 'other', ...changes }),
    ]
    expect(swap('top', others({ availability: 'laundry' }))).toBeNull()
    expect(swap('top', others({})).slots.top.id).toBe('other')

    const avoids = makeContext({ preferences: { avoidedColors: ['pink'] } })
    const pink = others({ primaryColor: 'pink' })
    expect(swapPiece(look, 'top', pink, avoids)).toBeNull()
  })
})
